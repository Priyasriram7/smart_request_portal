const express = require('express');
const {
  getStaffRequests,
  getStaffRequestById,
  actOnRequest,
  getStaffSummary,
  getStaffAnalytics
} = require('../controllers/staff');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');
const { body } = require('express-validator');
const validateRequest = require('../middleware/validate');

const router = express.Router();

// Analytics - must be BEFORE any /:id wildcards
router.get('/analytics', protect, authorize('staff', 'superadmin'), getStaffAnalytics);

// Summary
router.get('/requests/summary', protect, authorize('staff', 'superadmin'), getStaffSummary);

// List all requests assigned to staff
router.get('/requests', protect, authorize('staff', 'superadmin'), getStaffRequests);

// Single request by ID
router.get('/requests/:id', protect, authorize('staff', 'superadmin'), getStaffRequestById);

// Approve or reject a request
router.put(
  '/requests/:id/act',
  protect,
  authorize('staff', 'superadmin'),
  [
    body('action').isIn(['approve', 'reject']).withMessage('Action must be approve or reject'),
    validateRequest
  ],
  actOnRequest
);

module.exports = router;
