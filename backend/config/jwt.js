import jwt from 'jsonwebtoken'

export const JWT_SECRET = process.env.JWT_SECRET || 'kohisekai_secret_jwt_key_2026'

export const signToken = (payload, options = { expiresIn: '1d' }) => {
  return jwt.sign(payload, JWT_SECRET, options)
}

export const verifyToken = (token) => {
  return jwt.verify(token, JWT_SECRET)
}

export default {
  JWT_SECRET,
  signToken,
  verifyToken
}

