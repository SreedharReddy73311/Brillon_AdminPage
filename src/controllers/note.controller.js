const Note = require('../models/Note');

// @desc    Get all notes for a course for the logged-in user
// @route   GET /api/v1/notes/course/:courseId
// @access  Private
exports.getNotes = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const notes = await Note.find({ courseId, userId: req.user.id })
      .populate('videoId', 'title')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: notes.length, data: notes });
  } catch (err) {
    next(err);
  }
};

// @desc    Add a note
// @route   POST /api/v1/notes
// @access  Private
exports.addNote = async (req, res, next) => {
  try {
    const { courseId, videoId, text } = req.body;
    
    if (!courseId || !text) {
      return res.status(400).json({ success: false, error: 'Please provide courseId and text' });
    }

    const note = await Note.create({
      userId: req.user.id,
      courseId,
      videoId: videoId || null,
      text
    });

    const populatedNote = await Note.findById(note._id).populate('videoId', 'title');

    res.status(201).json({ success: true, data: populatedNote });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete a note
// @route   DELETE /api/v1/notes/:id
// @access  Private
exports.deleteNote = async (req, res, next) => {
  try {
    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({ success: false, error: 'Note not found' });
    }

    // Make sure user owns note
    if (note.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({ success: false, error: 'Not authorized to delete this note' });
    }

    await note.deleteOne();

    res.status(200).json({ success: true, data: {} });
  } catch (err) {
    next(err);
  }
};
