const express = require('express');
const { processChat } = require('../controllers/helper.controller');

const router = express.Router();

router.post('/chat', processChat);

module.exports = router;
