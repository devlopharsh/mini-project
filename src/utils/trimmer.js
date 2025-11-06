// src/utils/sanitizeResponse.js

function sanitizeResponse(response) {
  if (!response || typeof response !== "string") return "";

  // Basic sanitation logic – strip any unsafe or irrelevant content
  return response
    .replace(/<\/?[^>]+(>|$)/g, "") // remove HTML tags
    .replace(/\s+/g, " ") // remove excessive spaces/newlines
    .trim();
}

module.exports = sanitizeResponse;
