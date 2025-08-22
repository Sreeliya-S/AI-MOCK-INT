const { GoogleGenerativeAI } = require("@google/generative-ai");
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function parseRetryDelayMs(errorDetails) {
  try {
    const retryInfo = (errorDetails || []).find(d => d["@type"] && String(d["@type"]).toLowerCase().includes("retryinfo"));
    if (!retryInfo || !retryInfo.retryDelay) return null;
    const match = String(retryInfo.retryDelay).match(/^(\d+)(s|ms)$/i);
    if (!match) return null;
    const value = Number(match[1]);
    return match[2].toLowerCase() === "s" ? value * 1000 : value;
  } catch (_) {
    return null;
  }
}

function classifyQuota(error) {
  const details = error && error.errorDetails;
  const quotaFailure = (details || []).find(d => d["@type"] && String(d["@type"]).toLowerCase().includes("quotafailure"));
  const retryAfterMs = parseRetryDelayMs(details);

  if (quotaFailure && Array.isArray(quotaFailure.violations)) {
    const ids = quotaFailure.violations.map(v => v.quotaId || "").join("|");
    if (ids.includes("PerDay")) {
      return { type: "daily", retryAfterMs };
    }
    if (ids.includes("PerMinute") || ids.toLowerCase().includes("tokenspermodelperminute")) {
      return { type: "rate", retryAfterMs };
    }
  }
  return { type: null, retryAfterMs };
}

/**
 * Generate content from Gemini using a caller-provided prompt.
 * Implements robust retry with exponential backoff and daily-quota detection.
 *
 * @param {string} prompt A fully-formed prompt string
 * @param {number} maxRetries Maximum number of retries for rate-limit (429) conditions
 * @returns {Promise<string>} The raw text returned by Gemini
 */
async function generateGeminiQuestions(prompt, maxRetries = 3) {
  let modelName = "models/gemini-1.5-pro-latest";

  let attempt = 0;
  while (true) {
    try {
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      return text;
    } catch (error) {
      console.error("Gemini API Error:", error);

      if (error && error.status === 429) {
        const { type, retryAfterMs } = classifyQuota(error);

        if (type === "daily") {
          // If pro hits daily quota, automatically fallback to flash once
          if (modelName === "models/gemini-1.5-pro-latest") {
            console.log("⚠️ Pro daily quota exceeded. Falling back to gemini-1.5-flash-latest.");
            modelName = "models/gemini-1.5-flash-latest";
            // small delay before retrying with flash
            await sleep(retryAfterMs || 500);
            continue;
          }
          const quotaError = new Error("Gemini API daily quota exceeded");
          quotaError.code = "GEMINI_QUOTA_DAILY";
          quotaError.retryAfterMs = retryAfterMs || null;
          throw quotaError;
        }

        if (attempt < maxRetries) {
          const baseDelayMs = retryAfterMs || 1500 * Math.pow(2, attempt);
          const jitterMs = Math.floor(Math.random() * 400);
          const delayMs = baseDelayMs + jitterMs;
          console.log(`⚠️ Rate limit hit (attempt ${attempt + 1}/${maxRetries}). Retrying in ${Math.ceil(delayMs / 1000)}s...`);
          attempt += 1;
          await sleep(delayMs);
          continue;
        }

        const rateLimitError = new Error("Gemini API rate limit exceeded. Please retry later.");
        rateLimitError.code = "GEMINI_QUOTA_RATE";
        rateLimitError.retryAfterMs = retryAfterMs || null;
        throw rateLimitError;
      }

      const genericError = new Error("Failed to generate content using Gemini.");
      genericError.cause = error;
      throw genericError;
    }
  }
}

module.exports = { generateGeminiQuestions };
