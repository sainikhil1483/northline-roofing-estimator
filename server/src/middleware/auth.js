import jwt from 'jsonwebtoken';

export function issueToken(username) {
  return jwt.sign({ username, role: 'owner' }, process.env.JWT_SECRET, { expiresIn: '8h' });
}

export function requireOwner(req, res, next) {
  const token = req.cookies?.northline_owner || req.headers.authorization?.replace('Bearer ', '');
  try { req.owner = jwt.verify(token, process.env.JWT_SECRET); next(); }
  catch { res.status(401).json({ error: 'Authentication required.' }); }
}
