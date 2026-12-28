const mongoose = require('mongoose');
const { UNITED_STATES, US_STATE_CODES, isUnitedStates } = require('../utils/propertyLocation');

const propertySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Property title is required'],
      trim: true,
      maxlength: 150,
    },
    description: {
      type: String,
      required: [true, 'Property description is required'],
      maxlength: 5000,
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: 0,
    },
    currency: {
      type: String,
      required: true,
      uppercase: true,
      match: [/^[A-Z]{3}$/, 'Currency must be a three-letter ISO code'],
      validate: {
        validator(value) {
          return !isUnitedStates(this.country) || value === 'USD';
        },
        message: 'US listings must use USD',
      },
    },
    propertyType: {
      type: String,
      required: true,
      enum: ['house', 'apartment', 'duplex', 'villa', 'office', 'commercial', 'land', 'shop'],
    },
    listingType: {
      type: String,
      required: true,
      enum: ['sale', 'rent'],
    },
    address: { type: String, required: [true, 'Address is required'], trim: true },
    city: { type: String, required: [true, 'City is required'], trim: true },
    state: {
      type: String,
      required: [true, 'State or region is required'],
      trim: true,
      validate: {
        validator(value) {
          return !isUnitedStates(this.country) || US_STATE_CODES.has(String(value).toUpperCase());
        },
        message: 'Select a valid US state or District of Columbia',
      },
    },
    country: { type: String, required: true, default: UNITED_STATES, trim: true },
    postalCode: {
      type: String,
      trim: true,
      default: '',
      validate: {
        validator(value) {
          return !value || !isUnitedStates(this.country) || /^\d{5}(?:-\d{4})?$/.test(value);
        },
        message: 'Enter a valid US ZIP code (12345 or 12345-6789)',
      },
    },
    bedrooms: { type: Number, default: 0, min: 0 },
    bathrooms: { type: Number, default: 0, min: 0 },
    parkingSpaces: { type: Number, default: 0, min: 0 },
    area: { type: Number, required: [true, 'Area is required'], min: 0 },
    areaUnit: { type: String, required: true, enum: ['sq ft', 'sqm'] },
    rentPeriod: {
      type: String,
      required: true,
      enum: ['monthly', 'yearly'],
      validate: {
        validator(value) {
          return !isUnitedStates(this.country) || this.listingType !== 'rent' || value === 'monthly';
        },
        message: 'US rental prices must be listed per month',
      },
    },
    yearBuilt: { type: Number },
    images: [
      {
        url: { type: String, required: true },
        publicId: { type: String, default: '' },
      },
    ],
    amenities: [{ type: String, trim: true }],
    features: [{ type: String, trim: true }],
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'sold', 'rented'],
      default: 'pending',
    },
    rejectionReason: { type: String, default: '' },
    isFeatured: { type: Boolean, default: false },
    isDemo: { type: Boolean, default: false },
    views: { type: Number, default: 0 },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    isReported: { type: Boolean, default: false },
    reportReason: { type: String, default: '' },
  },
  { timestamps: true }
);

propertySchema.index({ title: 'text', description: 'text', city: 'text', state: 'text', address: 'text' });
propertySchema.index({ propertyType: 1 });
propertySchema.index({ listingType: 1 });
propertySchema.index({ status: 1 });
propertySchema.index({ price: 1 });
propertySchema.index({ city: 1, state: 1 });
propertySchema.index({ country: 1, currency: 1, state: 1, city: 1, postalCode: 1 });
propertySchema.index({ createdAt: -1 });

module.exports = mongoose.model('Property', propertySchema);
