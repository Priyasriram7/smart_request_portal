const Category = require('../models/Category');
const Request = require('../models/Request');
const Notification = require('../models/Notification');
const User = require('../models/User');
const AcademicDepartment = require('../models/AcademicDepartment');

// @desc    Get all categories for students
// @route   GET /api/student/categories
// @access  Private/Student
const getStudentCategories = async (req, res, next) => {
  try {
    const categories = await Category.find({}).select('-approvalChain');
    res.json(categories);
  } catch (error) {
    console.error('STUDENT GET CATEGORY ERROR:', error.message);
    next(error);
  }
};

// @desc    Submit a new request
// @route   POST /api/student/requests
// @access  Private/Student
const submitRequest = async (req, res, next) => {
  try {
    const { categoryId, formData } = req.body;

    const category = await Category.findById(categoryId);
    if (!category) {
      res.status(404);
      throw new Error('Category not found');
    }

    if (!category.approvalChain || category.approvalChain.length === 0) {
      res.status(400);
      throw new Error('This category has no approval workflow configured.');
    }

    const hydratedApprovalChain = [];

    for (const step of category.approvalChain) {
      let stepApprover = null;

      if (step.approverType === 'mentor') {
        if (!req.user.assignedMentorId) {
          res.status(400);
          throw new Error('You cannot submit this request because no mentor is assigned to you.');
        }
        stepApprover = req.user.assignedMentorId;
      } else if (step.approverType === 'staff') {
        stepApprover = step.approverId;
      } else if (step.approverType === 'team') {
        const teamMember = await User.findOne({ teamIds: step.teamId, role: 'staff' });
        if (!teamMember) {
          res.status(400);
          throw new Error('Target team has no staff members.');
        }
        stepApprover = teamMember._id;
      } else if (step.approverType === 'hod') {
        if (!req.user.academicDepartmentId) {
          res.status(400);
          throw new Error('You cannot submit this request because you are not assigned to an academic department.');
        }
        const dept = await AcademicDepartment.findById(req.user.academicDepartmentId);
        if (!dept || !dept.hodId) {
          res.status(400);
          throw new Error('No HOD assigned for your department.');
        }
        stepApprover = dept.hodId;
      } else if (['principal', 'warden'].includes(step.approverType)) {
        const designatedUser = await User.findOne({ designations: step.approverType, role: 'staff' });
        if (!designatedUser) {
          res.status(400);
          throw new Error(`No user with designation ${step.approverType.toUpperCase()} found.`);
        }
        stepApprover = designatedUser._id;
      }

      hydratedApprovalChain.push({
        level: step.level,
        approverId: stepApprover,
        role: step.approverType,
        status: 'pending'
      });
    }

    const trackingId = 'REQ-' + Math.random().toString(36).substring(2, 8).toUpperCase();

    const newRequest = await Request.create({
      studentId: req.user._id,
      categoryId,
      trackingId,
      formData,
      status: 'submitted',
      currentLevel: 1,
      approvalChain: hydratedApprovalChain
    });

    await Notification.create({
      userId: req.user._id,
      message: `Your request for ${category.name} has been successfully submitted and is under review.`,
      requestId: newRequest._id
    });

    if (hydratedApprovalChain.length > 0 && hydratedApprovalChain[0].approverId) {
      await Notification.create({
        userId: hydratedApprovalChain[0].approverId,
        message: `You have a new request pending review from ${req.user.name}.`,
        requestId: newRequest._id
      });
    }

    res.status(201).json(newRequest);
  } catch (error) {
    next(error);
  }
};

// @desc    Get student's own requests
// @route   GET /api/student/requests
// @access  Private/Student
const getMyRequests = async (req, res, next) => {
  try {
    const requests = await Request.find({ studentId: req.user._id })
      .populate('categoryId', 'name')
      .populate('approvalChain.approverId', 'name')
      .sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single request detail
// @route   GET /api/student/requests/:id
// @access  Private/Student
const getMyRequestById = async (req, res, next) => {
  try {
    const request = await Request.findOne({ _id: req.params.id, studentId: req.user._id })
      .populate('categoryId', 'name fields')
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

// NOTIFICATIONS

// @desc    Get user notifications
// @route   GET /api/notifications
// @access  Private
const getNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find({ userId: req.user._id })
      .sort({ createdAt: -1 });
    res.json(notifications);
  } catch (error) {
    next(error);
  }
};

// @desc    Mark notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private
const markNotificationRead = async (req, res, next) => {
  try {
    const notification = await Notification.findOne({ _id: req.params.id, userId: req.user._id });
    if (!notification) {
      res.status(404);
      throw new Error('Notification not found');
    }

    notification.isRead = true;
    await notification.save();

    res.json(notification);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStudentCategories,
  submitRequest,
  getMyRequests,
  getMyRequestById,
  getNotifications,
  markNotificationRead
};
