
function requireRole(...allowedRoles) {
  return async (req, res, next) => {
    try {
      const role = await getOrCreateRole(req.user);

      if (!allowedRoles.includes(role)) {
        return res.status(403).json({
          success: false,
          message: 'Vous ne disposez pas des autorisations nécessaires.'
        });
      }

      req.userRole = role;
      return next();
    } catch (error) {
      return sendError(res, error);
    }
  };
}
