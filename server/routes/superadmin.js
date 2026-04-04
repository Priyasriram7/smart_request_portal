const express = require('express');
const { body } = require('express-validator');
const {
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
  assignMentor,
  createAcademicDepartment,
  getAcademicDepartments,
  assignHod
} = require('../controllers/superadmin');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');
const validateRequest = require('../middleware/validate');

const router = express.Router();

const saAuth = [protect, authorize('superadmin')];

// Academic Departments routing
router.post('/academic-departments', saAuth, [
  body('name').notEmpty().withMessage('Name is required'),
  body('code').notEmpty().withMessage('Code is required'),
  validateRequest
], createAcademicDepartment);
router.get('/academic-departments', saAuth, getAcademicDepartments);
router.put('/academic-departments/:id/hod', saAuth, assignHod);

// Teams routing (mounted at /api/teams in server.js ideally, or here under /api/superadmin)
// The prompt indicated /api/teams, /api/categories, etc directly but protected.
// We will mount this entirely to /api in server.js, but let's structure it clearly.

router.post('/teams', saAuth, [body('name').notEmpty().withMessage('Team name is required'), validateRequest], createTeam);
router.get('/teams', saAuth, getTeams); // Actually some others might need this, we'll see
router.post('/teams/:id/members', saAuth, [body('userId').notEmpty().withMessage('User ID is required'), validateRequest], addTeamMember);
router.delete('/teams/:id/members/:uid', saAuth, removeTeamMember);

// Categories routing
router.post('/categories', saAuth, [body('name').notEmpty().withMessage('Category name is required'), validateRequest], createCategory);
router.get('/categories', saAuth, getCategories);
router.put('/categories/:id', saAuth, updateCategory);
router.delete('/categories/:id', saAuth, deleteCategory);

// Users routing
router.get('/users', saAuth, getUsers);
router.post('/users', saAuth, [
  body('name').notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role').isIn(['staff', 'student']).withMessage('Role must be staff or student'),
  validateRequest
], createUser);
router.put('/users/:id/mentor', saAuth, [body('mentorId').notEmpty().withMessage('Mentor ID is required'), validateRequest], assignMentor);

// Analytics routing
router.get('/analytics', saAuth, getAnalytics);

module.exports = router;
