const mongoose = require('mongoose');

const inquirySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', required: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, required: true, trim: true },
    message: { type: String, required: true, maxlength: 2000 },
    requestType: {
      type: String,
      enum: ['general', 'rental_request'],
      default: 'general',
    },
    moveInDate: { type: Date },
    lengthOfStay: { type: String, trim: true, maxlength: 100 },
    occupantCount: { type: Number, min: 1, validate: Number.isInteger },
    status: {
      type: String,
      enum: ['pending', 'contacted', 'accepted', 'declined', 'closed'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

inquirySchema.index({ owner: 1, createdAt: -1 });
inquirySchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('Inquiry', inquirySchema);
