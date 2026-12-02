/**
 * Gemini Service — Configures the Google GenAI SDK.
 */

const { GoogleGenAI } = require('@google/genai');

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Primary fast model + fallbacks in case of transient 503/429 demand spikes
const MODEL_NAME = 'gemini-3.5-flash-lite';
const FALLBACK_MODELS = ['gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-3.6-flash'];

module.exports = { ai, MODEL_NAME, FALLBACK_MODELS };
