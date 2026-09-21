const axios = require('axios');

const LOCAL_MODEL_API_URL = 'http://127.0.0.1:8000/chat';

async function getLocalModelResponse(
  message,
  model,
  previousMessages = []
) {
  try {
    const response = await axios.post(
      LOCAL_MODEL_API_URL,
      {
        message,
        model,
        previousMessages,
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
        timeout: 120000,
      }
    );

    return response.data.response;
  } catch (error) {
    console.error(
      'Local model API error:',
      error.response?.data || error.message
    );

    throw error;
  }
}

module.exports = {
  getLocalModelResponse,
};