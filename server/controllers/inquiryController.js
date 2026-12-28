const asyncHandler = require('../middleware/asyncHandler');
const ApiError = require('../utils/apiError');
const Inquiry = require('../models/Inquiry');
const Property = require('../models/Property');
const sendEmail = require('../services/emailService');
const { isUnitedStates } = require('../utils/propertyLocation');

// @desc    Create a property inquiry
// @route   POST /api/inquiries
// @access  Private
const createInquiry = asyncHandler(async (req, res) => {
  const {
    propertyId,
    name,
    email,
    phone,
    message,
    requestType = 'general',
    moveInDate,
    lengthOfStay,
    occupantCount,
  } = req.body;

  if (!propertyId || !message || !['general', 'rental_request'].includes(requestType)) {
    throw new ApiError(400, 'All fields are required');
  }

  if (requestType === 'general' && (!name || !email || !phone)) {
    throw new ApiError(400, 'All contact fields are required');
  }

  const property = await Property.findById(propertyId);
  if (!property) {
    throw new ApiError(404, 'Property not found');
  }

  let rentalDetails = {};
  let inquiryName = name;
  let inquiryEmail = email;
  let inquiryPhone = phone;
  if (requestType === 'rental_request') {
    if (
      property.status !== 'approved' ||
      property.listingType !== 'rent' ||
      !isUnitedStates(property.country)
    ) {
      throw new ApiError(400, 'Rental requests are available only for approved US rental listings');
    }
    if (String(property.owner) === String(req.user._id)) {
      throw new ApiError(400, 'You cannot request to rent your own listing');
    }

    const dateOnly = String(moveInDate || '');
    const parsedMoveInDate = new Date(`${dateOnly}T00:00:00.000Z`);
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(dateOnly) ||
      Number.isNaN(parsedMoveInDate.getTime()) ||
      parsedMoveInDate.toISOString().slice(0, 10) !== dateOnly ||
      dateOnly < new Date().toISOString().slice(0, 10)
    ) {
      throw new ApiError(400, 'Choose a valid move-in date that is today or later');
    }

    const normalizedLength = String(lengthOfStay || '').trim();
    const normalizedOccupantCount = Number(occupantCount);
    if (!normalizedLength || normalizedLength.length > 100) {
      throw new ApiError(400, 'Enter a valid length of stay');
    }
    if (!Number.isInteger(normalizedOccupantCount) || normalizedOccupantCount < 1) {
      throw new ApiError(400, 'Enter a valid number of occupants');
    }
    if (!String(message).trim()) {
      throw new ApiError(400, 'Message is required');
    }

    inquiryName = req.user.fullName;
    inquiryEmail = req.user.email;
    inquiryPhone = req.user.phone;
    rentalDetails = {
      moveInDate: parsedMoveInDate,
      lengthOfStay: normalizedLength,
      occupantCount: normalizedOccupantCount,
    };
  }

  const inquiry = await Inquiry.create({
    user: req.user._id,
    property: property._id,
    owner: property.owner,
    name: inquiryName,
    email: inquiryEmail,
    phone: inquiryPhone,
    message: String(message).trim(),
    requestType,
    ...rentalDetails,
  });

  const populated = await inquiry.populate('property', 'title');

  sendEmail({
    to: inquiryEmail,
    subject: `${requestType === 'rental_request' ? 'Rental request' : 'Inquiry'} received for ${property.title}`,
    html:
      requestType === 'rental_request'
        ? `<p>Hi ${inquiryName},</p><p>Your rental request for <strong>${property.title}</strong> was sent to the listing owner. This is not a confirmed booking and no payment was processed.</p>`
        : `<p>Hi ${inquiryName},</p><p>Thanks for your interest in <strong>${property.title}</strong>. The property owner will contact you shortly.</p>`,
  });

  res.status(201).json({
    success: true,
    message: requestType === 'rental_request' ? 'Rental request sent successfully' : 'Inquiry sent successfully',
    data: populated,
  });
});

// @desc    Get inquiries for the current user (sent by them or received as owner)
// @route   GET /api/inquiries
// @access  Private
const getInquiries = asyncHandler(async (req, res) => {
  const scope = req.query.scope === 'received' ? 'received' : 'sent';
  const filter = scope === 'received' ? { owner: req.user._id } : { user: req.user._id };

  const inquiries = await Inquiry.find(filter)
    .sort({ createdAt: -1 })
    .populate('property', 'title images price city state listingType rentPeriod')
    .populate('user', 'fullName email avatar')
    .populate('owner', 'fullName email avatar');

  res.status(200).json({ success: true, data: inquiries });
});

// @desc    Get a single inquiry
// @route   GET /api/inquiries/:id
// @access  Private
const getInquiryById = asyncHandler(async (req, res) => {
  const inquiry = await Inquiry.findById(req.params.id)
    .populate('property', 'title images price city state listingType rentPeriod')
    .populate('user', 'fullName email avatar')
    .populate('owner', 'fullName email avatar');

  if (!inquiry) {
    throw new ApiError(404, 'Inquiry not found');
  }

  const isParticipant =
    String(inquiry.user._id) === String(req.user._id) || String(inquiry.owner._id) === String(req.user._id);
  if (!isParticipant && req.user.role !== 'admin') {
    throw new ApiError(403, 'You are not authorized to view this inquiry');
  }

  res.status(200).json({ success: true, data: inquiry });
});

// @desc    Update inquiry status (owner only)
// @route   PUT /api/inquiries/:id
// @access  Private
const updateInquiry = asyncHandler(async (req, res) => {
  const inquiry = await Inquiry.findById(req.params.id);
  if (!inquiry) {
    throw new ApiError(404, 'Inquiry not found');
  }

  const isOwner = String(inquiry.owner) === String(req.user._id);
  if (!isOwner && req.user.role !== 'admin') {
    throw new ApiError(403, 'You are not authorized to update this inquiry');
  }

  const { status } = req.body;
  const allowedStatuses =
    inquiry.requestType === 'rental_request'
      ? ['pending', 'contacted', 'accepted', 'declined', 'closed']
      : ['pending', 'contacted', 'closed'];
  if (!allowedStatuses.includes(status)) {
    throw new ApiError(400, 'Invalid inquiry status');
  }

  inquiry.status = status;
  await inquiry.save();

  res.status(200).json({ success: true, message: 'Inquiry updated', data: inquiry });
});

module.exports = { createInquiry, getInquiries, getInquiryById, updateInquiry };
