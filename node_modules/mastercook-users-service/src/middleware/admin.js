const adminMiddleware = (req, res, next) => {
  try {
    // Check if user is authenticated
    if (!req.user) {
      return res.status(401).json({
        error: 'Access denied',
        message: 'Authentication required',
        code: 'AUTH_REQUIRED'
      });
    }

    // Check if user has admin role
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        error: 'Access denied',
        message: 'Admin privileges required',
        code: 'ADMIN_REQUIRED'
      });
    }

    next();
  } catch (error) {
    console.error('Admin middleware error:', error);
    
    return res.status(500).json({
      error: 'Internal server error',
      message: 'Authorization error',
      code: 'ADMIN_ERROR'
    });
  }
};

module.exports = adminMiddleware;