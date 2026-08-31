const Memory = require('../models/memoryModel');
const { generateEmbedding } = require('./embeddingService');

async function searchMemories(query, limit = 5, threshold = 0.65) {
  const queryEmbedding = await generateEmbedding(query);

  const results = await Memory.aggregate([
    {
      $vectorSearch: {
        index: 'memory_vector_index',
        path: 'embedding',
        queryVector: queryEmbedding,
        numCandidates: 50,
        limit,
      },
    },
    {
      $project: {
        _id: 1,
        type: 1,
        key: 1,
        value: 1,
        score: {
          $meta: 'vectorSearchScore',
        },
      },
    },
  ]);

  return results.filter(
    (memory) => memory.score >= threshold
  );
}

module.exports = {
  searchMemories,
};