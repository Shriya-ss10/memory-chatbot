const mongoose = require('mongoose');

const Conversation = require('../models/conversationModel');
const Message = require('../models/messageModel');

async function addMessage(req, res) {
  try {
    const { id } = req.params;
    const { role, content } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        error: 'Invalid conversation ID',
      });
    }

    if (!role || !['user', 'assistant'].includes(role)) {
      return res.status(400).json({
        error: 'Role must be either user or assistant',
      });
    }

    if (!content || typeof content !== 'string' || !content.trim()) {
      return res.status(400).json({
        error: 'Content is required',
      });
    }

    const conversation = await Conversation.findById(id);

    if (!conversation) {
      return res.status(404).json({
        error: 'Conversation not found',
      });
    }

    const message = await Message.create({
      conversationId: id,
      role,
      content: content.trim(),
    });

    conversation.updatedAt = new Date();
    await conversation.save();

    res.status(201).json(message);
  } catch (error) {
    console.error('Add message error:', error.message);

    res.status(500).json({
      error: 'Failed to save message',
    });
  }
}

async function getMessages(req, res) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        error: 'Invalid conversation ID',
      });
    }

    const conversation = await Conversation.findById(id);

    if (!conversation) {
      return res.status(404).json({
        error: 'Conversation not found',
      });
    }

    const messages = await Message.find({
      conversationId: id,
    }).sort({ createdAt: 1 });

    res.status(200).json(messages);
  } catch (error) {
    console.error('Get messages error:', error.message);

    res.status(500).json({
      error: 'Failed to retrieve messages',
    });
  }
}

module.exports = {
  addMessage,
  getMessages,
};