const express = require('express');

const {
  getMemories,
  deleteMemory,
} = require('../controllers/memoryController');

const router = express.Router();

router.get('/', getMemories);
router.delete('/:id', deleteMemory);

module.exports = router;