module.exports = async (req, res) => {
  const fail = (code, message) => res.status(code).json({ error: { message } });
  if (req.method !== 'POST') return fail(405, 'Use POST.');
  const key = process.env.GROQ_API_KEY;
  if (!key) return fail(500, 'GROQ_API_KEY is missing in Vercel. Add it, then redeploy.');
  const { model, messages, response_format } = req.body || {};
  if (!Array.isArray(messages) || JSON.stringify(messages).length > 20000) return fail(400, 'Request is empty or too long.');
  try {
    const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key.trim() },
      body: JSON.stringify({ model: process.env.GROQ_MODEL || model, messages, response_format,
        reasoning_effort: 'low', include_reasoning: false, max_completion_tokens: 2500 })
    });
    res.status(r.status).json(await r.json());
  } catch {
    fail(502, 'Could not reach Groq. Try again.');
  }
};
