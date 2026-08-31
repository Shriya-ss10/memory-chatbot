const axios = require('axios');

async function getAIResponse(messages) {
  try {
    const response = await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        model: 'openai/gpt-4o-mini',
        messages,
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    return response.data.choices[0].message.content;
  } catch (error) {
    console.error(
      'OpenRouter error:',
      error.response?.data || error.message
    );

    throw error;
  }
}

module.exports = {
  getAIResponse,
};