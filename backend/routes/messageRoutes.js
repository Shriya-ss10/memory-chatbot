const express = require('express');

const {
  addMessage,
  getMessages,
} = require('../controllers/messageController');

const router = express.Router();

router.post('/:id/messages', addMessage);
router.get('/:id/messages', getMessages);

module.exports = router;