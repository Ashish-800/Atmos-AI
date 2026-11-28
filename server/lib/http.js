const axios = require('axios');

const RETRYABLE_STATUS = new Set([408, 425, 429, 500, 502, 503, 504]);

function shouldRetry(error) {
  return !error.response || RETRYABLE_STATUS.has(error.response.status);
}

async function get(url, config = {}) {
  const request = { timeout: 8000, ...config };
  try {
    return await axios.get(url, request);
  } catch (error) {
    if (!shouldRetry(error)) throw error;
    await new Promise((resolve) => setTimeout(resolve, 250));
    return axios.get(url, request);
  }
}

module.exports = { get };
