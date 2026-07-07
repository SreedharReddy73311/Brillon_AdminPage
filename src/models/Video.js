const mongoose = require('mongoose');

const VideoSchema = new mongoose.Schema({
  subModuleId: {
    type: mongoose.Schema.ObjectId,
    ref: 'SubModule',
    required: true
  },
  title: {
    type: String,
    required: [true, 'Please add a video title'],
    trim: true,
    maxlength: [100, 'Title can not be more than 100 characters']
  },
  videoUrl: {
    type: String,
    required: [true, 'Please add a video URL']
  },
  duration: {
    type: String,
    required: [true, 'Please add a duration (e.g., 10:30)']
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Video', VideoSchema);
