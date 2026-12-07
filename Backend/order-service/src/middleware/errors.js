export function notFound(req, res) { res.status(404).json({ detail: 'Not found' }); }
export function errors(err, req, res, next) {
  console.error(JSON.stringify({ level: 'error', message: err.message, path: req.path }));
  if (res.headersSent) return next(err);
  if (err.name === 'ZodError') return res.status(422).json({ detail: err.issues.map(issue => ({ loc: ['body', ...issue.path], msg: issue.message, type: issue.code })) });
  res.status(err.status || 500).json({ detail: err.status ? err.message : 'Internal server error' });
}
