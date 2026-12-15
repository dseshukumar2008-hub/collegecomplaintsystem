const express = require('express');
const authenticateToken = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');
const {
  createComplaint,
  getComplaints,
  getComplaintById,
  updateComplaintStatus,
  deleteComplaint
} = require('../controllers/complaintController');

const router = express.Router();

router.post('/', authenticateToken, authorizeRoles('student'), createComplaint);
router.get('/', authenticateToken, getComplaints);
router.get('/:id', authenticateToken, getComplaintById);
router.patch('/:id/status', authenticateToken, authorizeRoles('admin'), updateComplaintStatus);
router.delete('/:id', authenticateToken, deleteComplaint);

module.exports = router;
