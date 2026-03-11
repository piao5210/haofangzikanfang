import jwt from 'jsonwebtoken'

export function signAdminToken({ adminId, username }, jwtSecret) {
  return jwt.sign({ sub: adminId, username, role: 'admin' }, jwtSecret, { expiresIn: '7d' })
}

export function requireAdmin(jwtSecret) {
  return (req, res, next) => {
    const header = req.headers.authorization || ''
    const token = header.startsWith('Bearer ') ? header.slice(7) : ''
    if (!token) return res.status(401).json({ error: 'UNAUTHORIZED' })
    try {
      const payload = jwt.verify(token, jwtSecret)
      if (payload.role !== 'admin') return res.status(403).json({ error: 'FORBIDDEN' })
      req.admin = payload
      next()
    } catch {
      return res.status(401).json({ error: 'UNAUTHORIZED' })
    }
  }
}

