const Memory = require('../models/memoryModel');

async function getMemorySummary() {
  const memories = await Memory.find()
    .sort({ updatedAt: -1 });

  if (memories.length === 0) {
    return 'I currently do not have any saved memories about you.';
  }

  return memories
    .map((memory) => `- ${memory.key}: ${memory.value}`)
    .join('\n');
}

module.exports = {
  getMemorySummary,
};