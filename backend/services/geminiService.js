const { GoogleGenerativeAI } = require('@google/generative-ai');

const isGeminiConfigured = () => {
  const key = process.env.GEMINI_API_KEY;
  return Boolean(key && key.trim() && !key.includes('your_google_gemini_api_key'));
};

/**
 * Call Google Gemini with live campus context and graceful fallback.
 */
const askCampusBot = async ({ message, history = [], contextSummary }) => {
  if (!isGeminiConfigured()) {
    return {
      reply: buildFallbackChatReply(message, contextSummary),
      source: 'fallback',
      model: 'local-campus-assistant',
    };
  }

  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY.trim());
    const modelName = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
    const model = genAI.getGenerativeModel({ model: modelName });

    const systemInstruction = [
      'You are CampusBot by CollabX, the intelligent AI assistant for CollabX — AI-Powered Smart Campus Ecosystem ("One Campus. Connected.").',
      'Answer concisely, helpfully, and accurately using ONLY the live campus database context provided below.',
      'Never invent product quantities, prices, or department statistics that are not in the context.',
      'Help users find campus resources, check availability, navigate the 8 departments (Gym, Library, Sports, Computer Lab, Electronic Lab, Hostel, Canteen, Stationery Store), understand borrowing rules, and vote on community requests.',
      '',
      'LIVE CAMPUS SNAPSHOT:',
      contextSummary,
    ].join('\n');

    const recentHistory = Array.isArray(history)
      ? history.slice(-6).map((m) => `${m.role === 'user' ? 'User' : 'CampusBot'}: ${m.content}`).join('\n')
      : '';

    const prompt = `${systemInstruction}\n\n${recentHistory ? `Recent Conversation:\n${recentHistory}\n\n` : ''}User: ${message}\nCampusBot:`;

    const result = await model.generateContent(prompt);
    const text = result?.response?.text?.();

    if (!text) {
      throw new Error('Empty response from Gemini');
    }

    return {
      reply: text.trim(),
      source: 'gemini',
      model: modelName,
    };
  } catch (error) {
    console.warn('Gemini CampusBot fallback triggered:', error.message);
    return {
      reply: buildFallbackChatReply(message, contextSummary),
      source: 'fallback',
      model: 'local-campus-assistant',
      warning: 'AI service temporarily unavailable; answered from live campus database.',
    };
  }
};

/**
 * Generate natural-language analytics insights from actual DB metrics.
 */
const generateAnalyticsInsights = async (metrics) => {
  const fallbackInsights = buildFallbackInsights(metrics);

  if (!isGeminiConfigured()) {
    return {
      insights: fallbackInsights,
      source: 'database',
    };
  }

  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY.trim());
    const modelName = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
    const model = genAI.getGenerativeModel({ model: modelName });

    const prompt = [
      'You are the CollabX Campus Analytics Engine. Analyze these exact database statistics and write 4 concise, actionable bullet insights for campus administrators.',
      'Rules: Reference ONLY the exact numbers provided below. Do not invent or extrapolate any figures.',
      JSON.stringify(metrics, null, 2),
    ].join('\n\n');

    const result = await model.generateContent(prompt);
    const text = result?.response?.text?.();
    if (!text) throw new Error('Empty insight response');

    return {
      insights: text.trim(),
      source: 'gemini',
    };
  } catch (error) {
    console.warn('Gemini Analytics fallback triggered:', error.message);
    return {
      insights: fallbackInsights,
      source: 'database',
    };
  }
};

const buildFallbackChatReply = (message, contextSummary) => {
  const lower = (message || '').toLowerCase();

  // Extract matching lines from contextSummary for quick live lookup
  const lines = (contextSummary || '').split('\n').filter(Boolean);
  const keywords = lower
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !['the', 'and', 'for', 'are', 'how', 'what', 'can', 'find', 'check', 'available', 'campus', 'where', 'have'].includes(w));

  const matches = lines.filter((line) => keywords.some((k) => line.toLowerCase().includes(k))).slice(0, 6);

  if (lower.includes('borrow')) {
    return [
      'Here is how borrowing works on **CollabX**:',
      '1. Browse any department or open a reusable product detail page.',
      '2. Click **Borrow Resource**, choose quantity and expected return date, and submit your purpose.',
      '3. Your Section Manager or Super Admin reviews and approves the request, automatically updating available stock.',
      matches.length ? `\n**Matching live records:**\n${matches.map((m) => `- ${m}`).join('\n')}` : '',
    ].join('\n');
  }

  if (lower.includes('vote') || lower.includes('request')) {
    return [
      'On **CollabX Community Demand**:',
      '- Students can submit requests for missing campus items and upvote existing requests (one vote per student per request).',
      '- High-demand requests surface at the top for Section Managers and Super Admins to approve.',
      matches.length ? `\n**Live matches:**\n${matches.map((m) => `- ${m}`).join('\n')}` : '',
    ].join('\n');
  }

  if (matches.length > 0) {
    return `Here is what I found in the live **CollabX** campus database:\n\n${matches.map((m) => `- ${m}`).join('\n')}\n\nYou can open **Inventory** or **Departments** from the sidebar to filter, view QR codes, or submit a borrow request.`;
  }

  return `I'm **CampusBot by CollabX**! All 8 departments (**Gym, Library, Sports, Computer Lab, Electronic Lab, Hostel, Canteen, Stationery Store**) are online.\n\nTry asking me:\n- *"Is Arduino Board or Digital Multimeter available?"*\n- *"Show low stock items in Computer Lab"*\n- *"How do I borrow equipment from Sports?"*\n- *"What are the most requested items?"*`;
};

const buildFallbackInsights = (metrics) => {
  const { totals = {}, lowStockItems = [], topRequests = [], departmentStats = [] } = metrics;
  const topDept = [...departmentStats].sort((a, b) => (b.totalQuantity || 0) - (a.totalQuantity || 0))[0];
  const topReq = topRequests[0];

  const bullets = [
    `• **Campus Inventory Health:** ${totals.availableUnits || 0} of ${totals.totalUnits || 0} total units across ${totals.departments || 8} departments are currently available (${totals.utilizationRate || 0}% utilization).`,
    lowStockItems.length > 0
      ? `• **Immediate Restock Watch:** ${lowStockItems.length} product(s) are flagged Low Stock or Out of Stock, including ${lowStockItems.slice(0, 3).map((i) => `${i.name} (${i.availableQuantity} left)`).join(', ')}.`
      : `• **Stock Stability:** All tracked campus products currently maintain healthy availability levels.`,
    topReq
      ? `• **Highest Student Demand:** "${topReq.title}" leads community voting with ${topReq.votesCount} vote(s) in ${topReq.departmentName || 'its department'}.`
      : `• **Community Demand:** No open product requests are currently pending review.`,
    topDept
      ? `• **Largest Resource Hub:** ${topDept.name} holds the largest share of tracked units (${topDept.totalQuantity} total units across ${topDept.itemCount} items).`
      : `• **Department Coverage:** All 8 campus departments are actively indexed.`,
  ];

  return bullets.join('\n');
};

module.exports = {
  askCampusBot,
  generateAnalyticsInsights,
  isGeminiConfigured,
};
