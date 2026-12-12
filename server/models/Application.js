const mongoose = require('mongoose');

const STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected'];

const applicationSchema = new mongoose.Schema(
  {
    company: { type: String, required: [true, 'Company is required'], trim: true },
    role: { type: String, required: [true, 'Role is required'], trim: true },
    status: { type: String, enum: { values: STATUSES, message: '{VALUE} is not a valid status' }, default: 'Applied' },
    location: { type: String, trim: true },
    jobLink: {
      type: String,
      trim: true,
      match: [/^https?:\/\/.+/, 'Job link must be a valid URL']
    },
    salary: { type: Number, min: [0, 'Salary cannot be negative'] },
    appliedDate: { type: Date, required: true, default: Date.now },
    followUpDate: {
  type: Date,
  validate: {
    validator: function (value) {
      return !value || !this.appliedDate || value >= this.appliedDate;
    },
    message: 'Follow-up date cannot be before the applied date'
  }
},
    notes: { type: String, maxlength: [500, 'Notes cannot exceed 500 characters'] }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Application', applicationSchema);
module.exports.STATUSES = STATUSES;