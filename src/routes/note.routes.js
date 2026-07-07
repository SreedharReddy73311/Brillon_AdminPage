const express = require('express');
const { getNotes, addNote, deleteNote } = require('../controllers/note.controller');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(protect); // All note routes require user to be logged in

router.get('/course/:courseId', getNotes);
router.post('/', addNote);
router.delete('/:id', deleteNote);

module.exports = router;
