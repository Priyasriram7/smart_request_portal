const Request = require('../models/Request');
const Category = require('../models/Category');
const Notification = require('../models/Notification');
const User = require('../models/User');

// @desc    Get summary counts for staff
// @route   GET /api/staff/requests/summary
// @access  Private/Staff
const getStaffSummary = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // 1. Pending: active requests where this user is the current step approver
    const activeRequests = await Request.find({ status: { $in: ['submitted', 'in_progress'] } });
    
    // We only count requests where user is the specific approver for the CURRENT level
    const pendingRequests = activeRequests.filter(reqDoc => {
      const currentStep = reqDoc.approvalChain.find(step => step.level === reqDoc.currentLevel);
      if (!currentStep) return false;
      return currentStep.approverId && currentStep.approverId.toString() === userId.toString();
    });
    
    const pendingCount = pendingRequests.length;

    // 2. Approved: Any request where the user's specific approvalChain step has status 'approved'
    // AND the overall request status is finalized as 'approved'
    const approvedCount = await Request.countDocuments({
      status: 'approved',
      approvalChain: {
        $elemMatch: {
          approverId: userId,
          status: 'approved'
        }
      }
    });

    // 3. Rejected: Any request where the user's specific approvalChain step has status 'rejected'
    const rejectedCount = await Request.countDocuments({
      approvalChain: {
        $elemMatch: {
          approverId: userId,
          status: 'rejected'
        }
      }
    });

    // 4. In Progress: Any request acted upon by user but currently still 'in_progress' status
    const inProgressCount = await Request.countDocuments({
      status: 'in_progress',
      approvalChain: {
        $elemMatch: {
          approverId: userId,
          status: { $in: ['approved', 'rejected'] }
        }
      }
    });

    res.json({
      pending: pendingCount,
      approved: approvedCount,
      rejected: rejectedCount,
      inProgress: inProgressCount
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get assigned requests for staff
// @route   GET /api/staff/requests
// @access  Private/Staff
const getStaffRequests = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // Fetch all requests where this staff member is involved in the approval chain anywhere
    // Using $elemMatch to be safe and explicit
    const myRequests = await Request.find({
      'approvalChain': {
        $elemMatch: {
          approverId: userId
        }
      }
    })
    .populate('categoryId', 'name approvalChain')
    .populate('studentId', 'name email')
    .populate('approvalChain.approverId', 'name email designations')
    .sort({ createdAt: -1 });

    res.json(myRequests);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single request
// @route   GET /api/staff/requests/:id
// @access  Private/Staff
const getStaffRequestById = async (req, res, next) => {
  try {
    const request = await Request.findById(req.params.id)
      .populate('categoryId', 'name fields staffIds approvalChain')
      .populate('studentId', 'name email')
      .populate('approvalChain.approverId', 'name email designations');

    if (!request) {
      res.status(404);
      throw new Error('Request not found');
    }

    res.json(request);
  } catch (error) {
    next(error);
  }
};

// @desc    Approve or reject a request
// @route   PUT /api/staff/requests/:id/act
// @access  Private/Staff
const actOnRequest = async (req, res, next) => {
  try {
    const { action, remarks } = req.body; // action: 'approve' | 'reject'
    const request = await Request.findById(req.params.id).populate('categoryId');

    if (!request) {
      res.status(404);
      throw new Error('Request not found');
    }

    if (request.status === 'approved' || request.status === 'rejected') {
      res.status(400);
      throw new Error('Request is already finalized');
    }

    const category = request.categoryId;
    const currentStep = request.approvalChain.find(step => step.level === request.currentLevel);

    if (!currentStep) {
      res.status(400);
      throw new Error('Current approval step not found in chain.');
    }

    // Authorization Guard
    if (!currentStep.approverId || currentStep.approverId.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('You are not authorized to approve this request at its current level.');
    }

    // Apply action
    currentStep.status = action === 'approve' ? 'approved' : 'rejected';
    currentStep.remarks = remarks || '';
    currentStep.approverId = req.user._id; // Ensure we log who exactly approved it
    currentStep.timestamp = new Date();

    const maxLevel = Math.max(...request.approvalChain.map(ac => ac.level));
    let notifyMessage = '';

    if (action === 'reject') {
      request.status = 'rejected';
      notifyMessage = `Your request for ${category.name} was REJECTED safely by ${req.user.name}.`;
      
      // Mark all subsequent pending levels as skipped
      request.approvalChain.forEach(step => {
        if (step.level > request.currentLevel && step.status === 'pending') {
          step.status = 'skipped';
        }
      });
      
    } else {
      if (request.currentLevel < maxLevel) {
        request.currentLevel += 1;
        request.status = 'in_progress';
        notifyMessage = `Your request for ${category.name} has moved to LEVEL ${request.currentLevel}.`;
      } else {
        request.status = 'approved';
        notifyMessage = `Your request for ${category.name} was fully APPROVED!`;
      }
    }

    request.markModified('approvalChain');
    await request.save();

    await Notification.create({
      userId: request.studentId,
      message: notifyMessage,
      requestId: request._id
    });

    if (action !== 'reject' && request.currentLevel < maxLevel) {
      const updatedRequest = await Request.findById(request._id);
      const nextStep = updatedRequest.approvalChain.find(
        step => Number(step.level) === Number(updatedRequest.currentLevel)
      );
      console.log('nextStep found:', nextStep);
      console.log('approverId:', nextStep?.approverId);
      if (nextStep && nextStep.approverId) {
        await Notification.create({
          userId: nextStep.approverId,
          message: `A new request requires your approval.`,
          requestId: request._id,
          isRead: false
        });
      }
    }

    res.json(request);
  } catch (error) {
    next(error);
  }
};

// @desc    Get analytics for staff member (only their requests)
// @route   GET /api/staff/analytics
// @access  Private/Staff
const getStaffAnalytics = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { filter } = req.query;

    let startDate = new Date(0); // default = all time
    const now = new Date();
    if (filter === 'daily') {
      startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    } else if (filter === 'weekly') {
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    } else if (filter === 'monthly') {
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }

    // All requests where this staff member is in the approval chain
    const allAssigned = await Request.find({
      createdAt: { $gte: startDate },
      'approvalChain.approverId': userId
    }).populate('categoryId', 'name');

    let totalAssigned = allAssigned.length;
    let totalApproved = 0;
    let totalRejected = 0;
    let totalInProgress = 0;
    let totalPending = 0;
    let totalUpcoming = 0;
    const categoryMap = {};

    allAssigned.forEach(reqDoc => {
      // Find the specific steps assigned to this staff member
      const mySteps = reqDoc.approvalChain.filter(
        step => step.approverId && step.approverId.toString() === userId.toString()
      );

      // We only count the request once for analytics to match the dashboard lists
      // 1. Check if the user has rejected it at any level (highest priority)
      if (mySteps.some(s => s.status === 'rejected')) {
        totalRejected++;
      } 
      // 2. Otherwise, check if they approved ANY level and the request is fully approved
      else if (mySteps.some(s => s.status === 'approved')) {
        if (reqDoc.status === 'approved') {
          totalApproved++;
        } else if (reqDoc.status === 'in_progress') {
          totalInProgress++;
        }
      } 
      // 3. Otherwise, check if any of their steps is currently pending action
      else if (mySteps.some(s => Number(s.level) === Number(reqDoc.currentLevel) && s.status === 'pending' && reqDoc.status !== 'approved' && reqDoc.status !== 'rejected')) {
        totalPending++;
      }
      // 4. Otherwise, if it's assigned to them in the future
      else if (mySteps.some(s => Number(s.level) > Number(reqDoc.currentLevel) && s.status === 'pending')) {
        totalUpcoming++;
      }

      const catName = reqDoc.categoryId?.name || 'Unknown';
      categoryMap[catName] = (categoryMap[catName] || 0) + 1;
    });

    const categoryStats = Object.entries(categoryMap).map(([categoryName, total]) => ({
      categoryName,
      total
    }));

    res.json({
      totalAssigned, // Number of unique requests
      totalApproved, // Sum of steps approved and finalized
      totalRejected, // Sum of steps rejected
      totalInProgress, // Sum of steps approved/rejected but still moving in other levels
      totalPending,  // Number of steps waiting for action right now
      totalUpcoming, // Number of steps assigned to me but waiting for previous levels
      categoryStats,
      approvalStats: {
        approved: totalApproved,
        rejected: totalRejected
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStaffRequests,
  getStaffRequestById,
  actOnRequest,
  getStaffSummary,
  getStaffAnalytics
};
