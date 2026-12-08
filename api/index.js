const { app, ensureDbInitialized } = require('../backend/server');

module.exports = async (req, res) => {
  await ensureDbInitialized();
  const parsed = new URL(req.url || '/api', 'http://localhost');
  const rewrittenPath = parsed.searchParams.get('__path');
  if (rewrittenPath !== null) {
    parsed.searchParams.delete('__path');
    const qs = parsed.searchParams.toString();
    req.url = `/api/${rewrittenPath.replace(/^\/+/, '')}${qs ? `?${qs}` : ''}`;
  }
  return app(req, res);
};
