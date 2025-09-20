// src/api.js

export const getPageSummary = async (text) => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 1500));
  
  if (!text || text.trim().length === 0) {
    return "No text content found on this page.";
  }

  // A simple summarization logic
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 20);
  
  if (sentences.length === 0) {
    return "This page contains content that couldn't be processed for summarization (e.g., images, short phrases).";
  }

  const summary = sentences
    .slice(0, Math.min(3, sentences.length))
    .join('. ')
    .trim();

  return summary + (sentences.length > 3 ? '...' : '.');
};