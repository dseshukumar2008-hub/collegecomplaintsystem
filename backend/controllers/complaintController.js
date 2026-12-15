const mongoose = require('mongoose');
const Complaint = require('../models/Complaint');
const Counter = require('../models/Counter');

const ALLOWED_STATUSES = ['Pending', 'In Progress', 'Resolved'];
const ALLOWED_CATEGORIES = [
  'General',
  'Academic',
  'Infrastructure',
  'Library',
  'Hostel',
  'Transport',
  'WiFi',
  'Examination'
];

const createComplaint = async (request, response) => {
  try {
    const { title, category, description } = request.body;

    if (!title || !category || !description || !title.trim() || !category.trim() || !description.trim()) {
      return response.status(400).json({
        success: false,
        message: 'Please provide title, category, and description'
      });
    }

    if (!ALLOWED_CATEGORIES.includes(category.trim())) {
      return response.status(400).json({
        success: false,
        message: 'Invalid complaint category'
      });
    }

    if (description.trim().length > 1000) {
      return response.status(400).json({
        success: false,
        message: 'Description cannot exceed 1000 characters'
      });
    }

    const currentYear = new Date().getFullYear();
    const counterKey = `complaint_${currentYear}`;

    const counter = await Counter.findOneAndUpdate(
      { _id: counterKey },
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    );

    const formattedSeq = String(counter.seq).padStart(4, '0');
    const complaintId = `CMP-${currentYear}-${formattedSeq}`;

    const newComplaint = await Complaint.create({
      complaintId,
      title: title.trim(),
      category: category.trim(),
      description: description.trim(),
      status: 'Pending',
      student: request.user.userId
    });

    const io = request.app.get('io');
    if (io) {
      const populatedComplaint = await Complaint.findById(newComplaint._id).populate('student', 'name email');
      io.to('admins').emit('complaint:created', populatedComplaint);
    }

    return response.status(201).json({
      success: true,
      message: 'Complaint created successfully',
      data: newComplaint
    });
  } catch (error) {
    console.error('Create complaint error:', error.message);
    return response.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const getComplaints = async (request, response) => {
  try {
    let complaints;

    if (request.user.role === 'admin') {
      complaints = await Complaint.find()
        .populate('student', 'name email')
        .sort({ createdAt: -1 });
    } else {
      complaints = await Complaint.find({ student: request.user.userId })
        .sort({ createdAt: -1 });
    }

    return response.status(200).json({
      success: true,
      count: complaints.length,
      data: complaints
    });
  } catch (error) {
    console.error('Get complaints error:', error.message);
    return response.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const getComplaintById = async (request, response) => {
  try {
    const { id } = request.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return response.status(400).json({
        success: false,
        message: 'Invalid complaint ID'
      });
    }

    const complaint = await Complaint.findById(id).populate('student', 'name email');

    if (!complaint) {
      return response.status(404).json({
        success: false,
        message: 'Complaint not found'
      });
    }

    if (request.user.role !== 'admin' && complaint.student._id.toString() !== request.user.userId) {
      return response.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    return response.status(200).json({
      success: true,
      data: complaint
    });
  } catch (error) {
    console.error('Get complaint by ID error:', error.message);
    return response.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const updateComplaintStatus = async (request, response) => {
  try {
    const { id } = request.params;
    const { status, resolutionMessage } = request.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return response.status(400).json({
        success: false,
        message: 'Invalid complaint ID'
      });
    }

    if (!status || !ALLOWED_STATUSES.includes(status)) {
      return response.status(400).json({
        success: false,
        message: 'Invalid status. Allowed values: Pending, In Progress, Resolved'
      });
    }

    const existingComplaint = await Complaint.findById(id);

    if (!existingComplaint) {
      return response.status(404).json({
        success: false,
        message: 'Complaint not found'
      });
    }

    if (existingComplaint.status === 'Resolved') {
      return response.status(400).json({
        success: false,
        message: 'Resolved complaints are permanently locked and cannot be modified'
      });
    }

    if (status === 'Resolved' && (!resolutionMessage || !resolutionMessage.trim())) {
      return response.status(400).json({
        success: false,
        message: 'Resolution message is required when marking a complaint as Resolved'
      });
    }

    const updateFields = { status };
    if (status === 'Resolved') {
      updateFields.resolutionMessage = resolutionMessage.trim();
    }

    const updatedComplaint = await Complaint.findByIdAndUpdate(
      id,
      updateFields,
      { new: true }
    ).populate('student', 'name email');

    if (!updatedComplaint) {
      return response.status(404).json({
        success: false,
        message: 'Complaint not found'
      });
    }

    const io = request.app.get('io');
    if (io && updatedComplaint.student) {
      const studentId = updatedComplaint.student._id ? updatedComplaint.student._id.toString() : updatedComplaint.student.toString();
      io.to(`student_${studentId}`).emit('complaint:updated', updatedComplaint);
      io.to('admins').emit('complaint:updated', updatedComplaint);
    }

    return response.status(200).json({
      success: true,
      message: 'Complaint status updated successfully',
      data: updatedComplaint
    });
  } catch (error) {
    console.error('Update complaint status error:', error.message);
    return response.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

const deleteComplaint = async (request, response) => {
  try {
    const { id } = request.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return response.status(400).json({
        success: false,
        message: 'Invalid complaint ID'
      });
    }

    const complaint = await Complaint.findById(id);

    if (!complaint) {
      return response.status(404).json({
        success: false,
        message: 'Complaint not found'
      });
    }

    if (request.user.role !== 'admin' && complaint.student.toString() !== request.user.userId) {
      return response.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    await Complaint.findByIdAndDelete(id);

    return response.status(200).json({
      success: true,
      message: 'Complaint deleted successfully'
    });
  } catch (error) {
    console.error('Delete complaint error:', error.message);
    return response.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

module.exports = {
  createComplaint,
  getComplaints,
  getComplaintById,
  updateComplaintStatus,
  deleteComplaint
};
