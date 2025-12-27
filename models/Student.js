const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  rollNumber: {
    type: String,
    required: true,
    unique: true
  },
  math: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  science: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  english: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  history: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  totalMarks: {
    type: Number
  },
  status: {
    type: String,
    enum: ['Pass', 'Fail']
  }
}, {
  timestamps: true
});

studentSchema.pre('save', function(next) {
  this.totalMarks = this.math + this.science + this.english + this.history;
  this.status = this.totalMarks >= 200 ? 'Pass' : 'Fail';
  next();
});

module.exports = mongoose.model('Student', studentSchema);