const Team = require('../models/Team');
const Category = require('../models/Category');
const User = require('../models/User');
const Request = require('../models/Request');
const AcademicDepartment = require('../models/AcademicDepartment');

// ACADEMIC DEPARTMENTS

// @desc    Create academic department
// @route   POST /api/academic-departments
// @access  Private/Superadmin
const createAcademicDepartment = async (req, res, next) => {
  try {
    const { name, code, hodId } = req.body;
    const existing = await AcademicDepartment.findOne({ $or: [{ name }, { code }] });
    if (existing) {
      res.status(400);
      throw new Error('Department with this name or code already exists');
    }
    const department = await AcademicDepartment.create({ name, code, hodId: hodId || null });
    res.status(201).json(department);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all academic departments
// @route   GET /api/academic-departments
// @access  Private/Superadmin
const getAcademicDepartments = async (req, res, next) => {
  try {
    const departments = await AcademicDepartment.find({}).populate('hodId', 'name email');
    res.json(departments);
  } catch (error) {
    next(error);
  }
};

// @desc    Assign HOD to department
// @route   PUT /api/academic-departments/:id/hod
// @access  Private/Superadmin
const assignHod = async (req, res, next) => {
  try {
    const { hodId } = req.body;
    const department = await AcademicDepartment.findById(req.params.id);
    if (!department) {
      res.status(404);
      throw new Error('Department not found');
    }

    if (hodId) {
      const hod = await User.findById(hodId);
      if (!hod || !hod.designations.includes('hod')) {
        res.status(400);
        throw new Error('User is not designated as HOD');
      }
    }

    department.hodId = hodId || null;
    await department.save();

    res.json(department);
  } catch (error) {
    next(error);
  }
};

// TEAMS

// @desc    Create team
// @route   POST /api/teams
// @access  Private/Superadmin
const createTeam = async (req, res, next) => {
  try {
    const { name } = req.body;
    const existing = await Team.findOne({ name });
    if (existing) {
      res.status(400);
      throw new Error('Team already exists');
    }
    const team = await Team.create({ name });
    res.status(201).json(team);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all teams
// @route   GET /api/teams
// @access  Private/Superadmin (and possibly staff/students to select)
const getTeams = async (req, res, next) => {
  try {
    const teams = await Team.find({}).populate('members', 'name email role');
    res.json(teams);
  } catch (error) {
    next(error);
  }
};

// @desc    Add member to team
// @route   POST /api/teams/:id/members
// @access  Private/Superadmin
const addTeamMember = async (req, res, next) => {
  try {
    const { userId } = req.body;
    const team = await Team.findById(req.params.id);
    if (!team) {
      res.status(404);
      throw new Error('Team not found');
    }

    const user = await User.findById(userId);
    if (!user || user.role !== 'staff') {
      res.status(400);
      throw new Error('User not found or not a staff member');
    }

    if (team.members.includes(userId)) {
      res.status(400);
      throw new Error('User is already a member of this team');
    }

    team.members.push(userId);
    await team.save();

    if (!user.teamIds.includes(team._id)) {
      user.teamIds.push(team._id);
      await user.save();
    }

    res.json(team);
  } catch (error) {
    next(error);
  }
};

// @desc    Remove member from team
// @route   DELETE /api/teams/:id/members/:uid
// @access  Private/Superadmin
const removeTeamMember = async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id);
    if (!team) {
      res.status(404);
      throw new Error('Team not found');
    }

    team.members = team.members.filter(m => m.toString() !== req.params.uid);
    await team.save();

    const user = await User.findById(req.params.uid);
    if (user) {
      user.teamIds = user.teamIds.filter(d => d.toString() !== req.params.id);
      await user.save();
    }

    res.json(team);
  } catch (error) {
    next(error);
  }
};


// CATEGORIES

// @desc    Create category
// @route   POST /api/categories
// @access  Private/Superadmin
const createCategory = async (req, res, next) => {
  try {
    const category = await Category.create(req.body);
    res.status(201).json(category);
  } catch (error) {
    console.error('CREATE CATEGORY ERROR:', error.message);
    next(error);
  }
};

// @desc    Get all categories
// @route   GET /api/categories
// @access  Private
const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find({})
      .populate('approvalChain.approverId', 'name email role');
    res.json(categories);
  } catch (error) {
    console.error('GET CATEGORY ERROR:', error.message);
    next(error);
  }
};

// @desc    Update category
// @route   PUT /api/categories/:id
// @access  Private/Superadmin
const updateCategory = async (req, res, next) => {
  try {
    const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!category) {
      res.status(404);
      throw new Error('Category not found');
    }
    res.json(category);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete category
// @route   DELETE /api/categories/:id
// @access  Private/Superadmin
const deleteCategory = async (req, res, next) => {
  try {
    const activeRequestsCount = await Request.countDocuments({ categoryId: req.params.id });
    if (activeRequestsCount > 0) {
      res.status(400);
      throw new Error('Cannot delete category because it has existing requests tied to it.');
    }

    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) {
      res.status(404);
      throw new Error('Category not found');
    }
    res.json({ message: 'Category removed' });
  } catch (error) {
    next(error);
  }
};


// USERS

// @desc    Get users by role
// @route   GET /api/users?role=staff
// @access  Private/Superadmin
const getUsers = async (req, res, next) => {
  try {
    const query = req.query.role ? { role: req.query.role } : {};
    const users = await User.find(query)
      .select('-password')
      .populate('teamIds', 'name')
      .populate('assignedMentorId', 'name email')
      .populate('academicDepartmentId', 'name code');
    res.json(users);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a user (Staff or Student)
// @route   POST /api/users
// @access  Private/Superadmin
const createUser = async (req, res, next) => {
  try {
    const { name, email, password, role, designations, academicDepartmentId } = req.body;
    
    if (!['staff', 'student'].includes(role)) {
      res.status(400);
      throw new Error('Role must be either staff or student');
    }

    if (role === 'staff' && designations) {
      if (!Array.isArray(designations) || !designations.every(d => ['staff', 'hod', 'principal', 'warden', 'mentor'].includes(d))) {
        res.status(400);
        throw new Error('Invalid designations array');
      }
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      res.status(400);
      throw new Error('User already exists');
    }

    const user = await User.create({
      name,
      email,
      password,
      role,
      designations: role === 'staff' && designations && designations.length > 0 ? designations : (role === 'staff' ? ['staff'] : undefined),
      academicDepartmentId: academicDepartmentId || null
    });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      designations: user.designations
    });
  } catch (error) {
    next(error);
  }
};


// @desc    Assign mentor to student
// @route   PUT /api/users/:id/mentor
// @access  Private/Superadmin
const assignMentor = async (req, res, next) => {
  try {
    const { mentorId } = req.body;
    const student = await User.findById(req.params.id);
    if (!student || student.role !== 'student') {
      res.status(404);
      throw new Error('Student not found');
    }

    const mentor = await User.findById(mentorId);
    if (!mentor || !mentor.designations.includes('mentor')) {
      res.status(400);
      throw new Error('Invalid mentor. Must be a staff member designated as mentor.');
    }

    student.assignedMentorId = mentor._id;
    await student.save();

    const populatedStudent = await User.findById(student._id).select('-password').populate('assignedMentorId', 'name email');
    res.json(populatedStudent);
  } catch (error) {
    next(error);
  }
};

// ANALYTICS

// @desc    Get analytics dashboard data
// @route   GET /api/analytics
// @access  Private/Superadmin
const getAnalytics = async (req, res, next) => {
  try {
    const { filter } = req.query; // daily, weekly, monthly
    
    let startDate = new Date(0);
    const now = new Date();
    if (filter === 'daily') {
      startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    } else if (filter === 'weekly') {
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    } else if (filter === 'monthly' || !filter) {
      // Default to monthly if not specified or monthly
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }

    const matchStage = { $match: { createdAt: { $gte: startDate } } };

    // Request volume per category
    const categoryAgg = await Request.aggregate([
      matchStage,
      {
        $group: {
          _id: '$categoryId',
          total: { $sum: 1 }
        }
      },
      {
        $lookup: {
          from: 'categories',
          localField: '_id',
          foreignField: '_id',
          as: 'category'
        }
      },
      {
        $unwind: { path: '$category', preserveNullAndEmptyArrays: true }
      },
      {
        $project: {
          _id: 0,
          categoryName: { $ifNull: ['$category.name', 'Unknown'] },
          total: 1
        }
      }
    ]);

    // Status counts
    const statusAgg = await Request.aggregate([
      matchStage,
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    let totalRequests = 0;
    let totalApproved = 0;
    let totalRejected = 0;
    let totalPending = 0;

    statusAgg.forEach(s => {
      totalRequests += s.count;
      if (s._id === 'approved') totalApproved += s.count;
      else if (s._id === 'rejected') totalRejected += s.count;
      else totalPending += s.count; // includes 'submitted', 'in_progress', 'pending'
    });

    res.json({
      totalRequests,
      totalApproved,
      totalRejected,
      totalPending,
      categoryStats: categoryAgg,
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
  createAcademicDepartment,
  getAcademicDepartments,
  assignHod,
  createTeam,
  getTeams,
  addTeamMember,
  removeTeamMember,
  createCategory,
  getCategories,
  updateCategory,
  deleteCategory,
  getUsers,
  createUser,
  getAnalytics,
  assignMentor
};
