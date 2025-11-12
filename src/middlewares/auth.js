const { AppError, asyncHandler } = require('./errorHandler');
const { supabaseAdmin } = require('../config/supabase');

// User roles hierarchy
const ROLES = {
  USER: 'user',
  MANAGER: 'manager',
  ADMIN: 'admin',
};

const ROLE_HIERARCHY = {
  user: 1,
  manager: 2,
  admin: 3,
};

// Verify Supabase JWT token and attach user to request
const protect = asyncHandler(async (req, res, next) => {
  let token;

  // Check for token in Authorization header
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return next(new AppError('You are not logged in. Please log in to access this resource.', 401));
  }

  try {
    // Verify token with Supabase
    const { data: { user }, error } = await supabaseAdmin.auth.getUser(token);

    if (error || !user) {
      return next(new AppError('Invalid token. Please log in again.', 401));
    }

    // Get user profile with role information
    const { data: profile, error: profileError } = await supabaseAdmin
      .from('profiles')
      .select('id, first_name, last_name, role, is_active, avatar_url')
      .eq('id', user.id)
      .single();

    if (profileError || !profile) {
      return next(new AppError('User profile not found.', 401));
    }

    if (!profile.is_active) {
      return next(new AppError('Your account has been deactivated.', 401));
    }

    // Attach user data to request
    req.user = {
      id: user.id,
      email: user.email,
      firstName: profile.first_name,
      lastName: profile.last_name,
      role: profile.role,
      avatarUrl: profile.avatar_url,
    };

    next();
  } catch (error) {
    return next(new AppError('Authentication failed. Please log in again.', 401));
  }
});

// Restrict access based on specific roles
const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new AppError('You do not have permission to perform this action.', 403)
      );
    }
    next();
  };
};

// Check if user has minimum required role level
const requireRole = (minimumRole) => {
  return (req, res, next) => {
    const userRoleLevel = ROLE_HIERARCHY[req.user.role] || 0;
    const requiredRoleLevel = ROLE_HIERARCHY[minimumRole] || 0;

    if (userRoleLevel < requiredRoleLevel) {
      return next(
        new AppError('You do not have sufficient permissions.', 403)
      );
    }
    next();
  };
};

// Optional authentication - doesn't fail if no token
const optionalAuth = asyncHandler(async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return next();
  }

  try {
    const { data: { user }, error } = await supabaseAdmin.auth.getUser(token);

    if (!error && user) {
      const { data: profile } = await supabaseAdmin
        .from('profiles')
        .select('id, first_name, last_name, role, is_active, avatar_url')
        .eq('id', user.id)
        .single();

      if (profile && profile.is_active) {
        req.user = {
          id: user.id,
          email: user.email,
          firstName: profile.first_name,
          lastName: profile.last_name,
          role: profile.role,
          avatarUrl: profile.avatar_url,
        };
      }
    }
  } catch (error) {
    // Silently fail for optional auth
  }

  next();
});

module.exports = {
  protect,
  restrictTo,
  requireRole,
  optionalAuth,
  ROLES,
};

