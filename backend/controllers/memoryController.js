const Memory = require('../models/memoryModel');

async function getMemories(req, res) {
  try {
    const memories = await Memory.find()
      .sort({ updatedAt: -1 });

    res.status(200).json(memories);
  } catch (error) {
    console.error('Get memories error:', error.message);

    res.status(500).json({
      error: 'Failed to retrieve memories',
    });
  }
}

async function deleteMemory(req, res) {
  try {
    const memory = await Memory.findByIdAndDelete(req.params.id);

    if (!memory) {
      return res.status(404).json({
        error: 'Memory not found',
      });
    }

    res.status(200).json({
      message: 'Memory deleted successfully',
    });
  } catch (error) {
    console.error('Delete memory error:', error.message);

    res.status(500).json({
      error: 'Failed to delete memory',
    });
  }
}

module.exports = {
  getMemories,
  deleteMemory,
};