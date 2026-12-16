export const cachePublic = ({
  maxAge = 60,
  sMaxAge = 300,
  staleWhileRevalidate = 60
} = {}) => (req, res, next) => {
  if (req.method !== 'GET') {
    return next()
  }

  if (req.headers.authorization || req.query?.isAdmin === 'true' || req.query?._t) {
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate')
    res.set('Pragma', 'no-cache')
    res.set('Vary', 'Authorization')
    return next()
  }

  res.set('Vary', 'Authorization')
  res.set('Cache-Control', `public, max-age=${maxAge}, s-maxage=${sMaxAge}, stale-while-revalidate=${staleWhileRevalidate}`)
  next()
}
