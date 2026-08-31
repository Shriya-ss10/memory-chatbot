const Conversation = require('../models/conversationModel');
const Message = require('../models/messageModel');

async function createConversation(req, res) {
  try {
    const conversation = await Conversation.create({
      title: req.body.title?.trim() || 'New Conversation',
    });

    res.status(201).json(conversation);
  } catch (error) {
    console.error('Create conversation error:', error.message);

    res.status(500).json({
      error: 'Failed to create conversation',
    });
  }
}

async function getConversations(req, res) {
  try {
    const conversations = await Conversation.find()
      .sort({ lastMessageAt: -1 });

    res.status(200).json(conversations);
  } catch (error) {
    console.error('Get conversations error:', error.message);

    res.status(500).json({
      error: 'Failed to retrieve conversations',
    });
  }
}

async function getConversation(req, res) {
  try {
    const conversation = await Conversation.findById(req.params.id);

    if (!conversation) {
      return res.status(404).json({
        error: 'Conversation not found',
      });
    }

    res.status(200).json(conversation);
  } catch (error) {
    console.error('Get conversation error:', error.message);

    res.status(500).json({
      error: 'Failed to retrieve conversation',
    });
  }
}

async function deleteConversation(req, res) {
  try {
    const conversation = await Conversation.findByIdAndDelete(
      req.params.id
    );

    if (!conversation) {
      return res.status(404).json({
        error: 'Conversation not found',
      });
    }

    await Message.deleteMany({
      conversationId: req.params.id,
    });

    res.status(200).json({
      message: 'Conversation deleted successfully',
    });
  } catch (error) {
    console.error('Delete conversation error:', error.message);

    res.status(500).json({
      error: 'Failed to delete conversation',
    });
  }
}

async function renameConversation(req, res) {
  try {
    const { title } = req.body;

    if (!title || typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({
        error: 'Title is required',
      });
    }

    const conversation = await Conversation.findByIdAndUpdate(
      req.params.id,
      {
        title: title.trim(),
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!conversation) {
      return res.status(404).json({
        error: 'Conversation not found',
      });
    }

    res.status(200).json(conversation);
  } catch (error) {
    console.error('Rename conversation error:', error.message);

    res.status(500).json({
      error: 'Failed to rename conversation',
    });
  }
}

module.exports = {
  createConversation,
  getConversations,
  getConversation,
  deleteConversation,
  renameConversation,
};