export function requireAdmin(req, res, next) {
  if (req.session?.user) return next();
  return res.redirect('/admin/login');
}
