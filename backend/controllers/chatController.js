const { extractMemory } = require('../services/memoryService');
const { getAIResponse } = require('../services/openRouterService');
const { generateEmbedding } = require('../services/embeddingService');
const { searchMemories } = require('../services/memorySearchService');
const { getLocalModelResponse } = require('../services/localModelService');

const Message = require('../models/messageModel');
const Conversation = require('../models/conversationModel');
const Memory = require('../models/memoryModel');

function generateConversationTitle(message) {
  const cleanedMessage = message
    .trim()
    .replace(/\s+/g, ' ');

  if (cleanedMessage.length <= 40) {
    return cleanedMessage;
  }

  return `${cleanedMessage.substring(0, 40)}...`;
}

async function chat(req, res) {
  try {
    const {
      message,
      conversationId,
      model = 'memory',
    } = req.body;

    if (
      typeof message !== 'string' ||
      !message.trim()
    ) {
      return res.status(400).json({
        error: 'Message is required',
      });
    }

    if (
      typeof conversationId !== 'string' ||
      !conversationId.trim()
    ) {
      return res.status(400).json({
        error: 'Conversation ID is required',
      });
    }

    if (!['memory', 'qwen', 'jarvis'].includes(model)) {
      return res.status(400).json({
        error: 'Invalid model. Use memory, qwen, or jarvis.',
      });
    }

    // Limit user message size
    const MAX_MESSAGE_LENGTH = 5000;

    if (message.trim().length > MAX_MESSAGE_LENGTH) {
      return res.status(400).json({
        error: 'Message is too long. Maximum length is 5000 characters.',
      });
    }

    const conversation = await Conversation.findById(conversationId);

    if (!conversation) {
      return res.status(404).json({
        error: 'Conversation not found',
      });
    }

    conversation.model = model;

    // Check whether this is the first message
    const previousMessageCount = await Message.countDocuments({
      conversationId,
    });

    const previousMessages = await Message.find({
      conversationId,
    })
      .sort({ createdAt: -1 })
      .limit(20);

    previousMessages.reverse();

    // Save user's message
    const userMessage = await Message.create({
      conversationId,
      role: 'user',
      content: message.trim(),
    });

    // Generate automatic title from the first message
    if (previousMessageCount === 0) {
      conversation.title = generateConversationTitle(message);
    }

    if (model === 'qwen' || model === 'jarvis') {
      const localPreviousMessages = previousMessages.map((msg) => ({
        role: msg.role,
        content: msg.content,
      }));

      const aiResponse = await getLocalModelResponse(
        message.trim(),
        model,
        localPreviousMessages
      );

      const assistantMessage = await Message.create({
        conversationId,
        role: 'assistant',
        content: aiResponse,
      });

      conversation.lastMessageAt = new Date();

      await conversation.save();

      return res.status(200).json({
        response: aiResponse,
        title: conversation.title,
        userMessage,
        assistantMessage,
      });
    }

    const relevantMemories = await searchMemories(
      message,
      10,
      0.55
    );

    let existingMemories = await Memory.find({
      _id: {
        $in: relevantMemories.map((memory) => memory._id),
      },
    });

    if (existingMemories.length < 10) {
      existingMemories = await Memory.find()
        .sort({ updatedAt: -1 })
        .limit(50);
    }

    const memoryContext = relevantMemories.length > 0
      ? `
    Relevant long-term memories about the user:

    ${relevantMemories
      .map(
        (memory) =>
          `- ${memory.key}: ${memory.value}`
      )
      .join('\n')}
    `
      : '';
  
    const aiMessages = [
      {
        role: 'system',
        content: `
    You are a helpful AI assistant.

    Use the provided long-term memories when they are relevant to the user's question.

    Do not mention or reveal the memory system itself unless the user asks about it.

    If a memory is irrelevant to the current question, ignore it.

    ${memoryContext}
    `,
      },
      ...previousMessages.map((msg) => ({
        role: msg.role,
        content: msg.content,
      })),
      {
        role: 'user',
        content: message.trim(),
      },
    ];

    const aiResponse = await getAIResponse(aiMessages);

    const assistantMessage = await Message.create({
      conversationId,
      role: 'assistant',
      content: aiResponse,
    });

    const extractedMemories = await extractMemory(
      message,
      existingMemories
    );

    console.log(
      '\n===== MEMORY DECISION ====='
    );

    console.log(
      'User message:',
      message
    );

    console.log(
      'Existing memories:',
      existingMemories.map((memory) => ({
        id: memory._id.toString(),
        key: memory.key,
        value: memory.value,
      }))
    );

    console.log(
      'AI memory decisions:',
      extractedMemories
    );

    console.log(
      '===========================\n'
    );

    for (const memory of extractedMemories) {

      // IGNORE
      if (memory.action === 'ignore') {
        console.log(
          `Memory ignored: ${memory.key} → ${memory.value}`
        );

        continue;
      }

      // ADD
      if (memory.action === 'add') {
        const embeddingText =
          `${memory.type}: ${memory.key} - ${memory.value}`;

        const embedding =
          await generateEmbedding(embeddingText);

        await Memory.create({
          type: memory.type,
          key: memory.key,
          value: memory.value,
          embedding,
        });

        console.log(
          `Memory added: ${memory.key} → ${memory.value}`
        );

        continue;
      }

      // UPDATE
      if (memory.action === 'update') {

        const existingMemory =
          await Memory.findById(memory.existingMemoryId);

        if (!existingMemory) {
          console.error(
            `Memory update target not found: ${memory.existingMemoryId}`
          );

          continue;
        }

        const embeddingText =
          `${memory.type}: ${memory.key} - ${memory.value}`;

        const embedding =
          await generateEmbedding(embeddingText);

        existingMemory.type = memory.type;
        existingMemory.key = memory.key;
        existingMemory.value = memory.value;
        existingMemory.embedding = embedding;

        await existingMemory.save();

        console.log(
          `Memory updated: ${memory.key} → ${memory.value}`
        );

        continue;
      }

      // DELETE
      if (memory.action === 'delete') {

        const existingMemory =
          await Memory.findById(memory.existingMemoryId);

        if (!existingMemory) {
          console.error(
            `Memory delete target not found: ${memory.existingMemoryId}`
          );

          continue;
        }

        console.log(
          `Deleting memory: ${existingMemory.key} → ${existingMemory.value}`
        );

        await existingMemory.deleteOne();

        console.log(
          `Memory deleted: ${existingMemory.key} → ${existingMemory.value}`
        );

        continue;
      }
    }

    conversation.lastMessageAt = new Date();

await conversation.save();

    res.status(200).json({
      response: aiResponse,
      title: conversation.title,
      userMessage,
      assistantMessage,
    });

  } catch (error) {
    console.error('Chat error:', error);

    res.status(500).json({
      error: 'Failed to process chat',
    });
  }
}

module.exports = {
  chat,
};