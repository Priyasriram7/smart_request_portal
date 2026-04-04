const express = require('express');
const {
  getStudentCategories,
  submitRequest,
  getMyRequests,
  getMyRequestById,
  getNotifications,
  markNotificationRead
} = require('../controllers/student');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');
const { body } = require('express-validator');
const validateRequest = require('../middleware/validate');

const router = express.Router();

router.use(protect);

// Notifications are accessed here by any logged-in user in practice, but usually student and staff
router.get('/', getNotifications); // maps to /api/notifications if mounted there
router.put('/:id/read', markNotificationRead);

// Student Request routes
router.get('/categories', authorize('student'), getStudentCategories); // maps to /api/student/categories
router.post(
  '/requests',
  authorize('student'),
  [
    body('categoryId').notEmpty().withMessage('Category ID is required'),
    body('formData').isObject().withMessage('Form data must be an object'),
    validateRequest
  ],
  submitRequest
);
router.get('/requests', authorize('student'), getMyRequests);
router.get('/requests/:id', authorize('student'), getMyRequestById);

module.exports = router;
