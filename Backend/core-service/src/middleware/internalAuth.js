export function internalAuth(req, res, next) {
  if (!process.env.INTERNAL_API_KEY || req.get('x-internal-api-key') !== process.env.INTERNAL_API_KEY) {
    return res.status(401).json({ detail: 'Unauthorized internal request' });
  }
  next();
}
