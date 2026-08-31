const express = require('express');

const {
  createConversation,
  getConversations,
  getConversation,
  deleteConversation,
  renameConversation,
} = require('../controllers/conversationController');

const router = express.Router();

router.post('/', createConversation);
router.get('/', getConversations);
router.get('/:id', getConversation);
router.delete('/:id', deleteConversation);
router.patch('/:id', renameConversation);

module.exports = router;