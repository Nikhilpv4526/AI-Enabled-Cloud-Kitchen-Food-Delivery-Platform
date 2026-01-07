import { Request, Response, NextFunction } from 'express';
import * as jwt from 'jsonwebtoken';

export interface AuthRequest extends Request {
  user?: {
    userId: string;
    role: string;
  };
}

const JWT_SECRET = process.env.JWT_SECRET || 'changeme';

/**
 * Middleware to authenticate JWT token
 * Extracts user info from token and attaches to req.user
 */
export function authenticateJWT(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;

  console.log('🔐 Auth middleware called for:', req.method, req.path);
  console.log('📋 Authorization header:', authHeader ? 'Present' : 'Missing');

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    console.log('❌ No valid authorization header');
    return res.status(401).json({ message: 'No token provided' });
  }

  const token = authHeader.split(' ')[1];
  console.log('🎫 Token extracted, length:', token.length);

  try {
    const payload = jwt.verify(token, JWT_SECRET as jwt.Secret) as any;
    console.log('✅ Token verified successfully, userId:', payload.userId, 'role:', payload.role);

    req.user = {
      userId: payload.userId,
      role: payload.role
    };
    next();
  } catch (err: any) {
    console.log('❌ Token verification failed:', err.message);
    return res.status(403).json({ message: 'Invalid or expired token' });
  }
}

/**
 * Middleware factory to require specific roles
 * Usage: requireRole(['ADMIN', 'KITCHEN'])
 */
export function requireRole(allowedRoles: string[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const userRole = req.user.role?.toUpperCase();
    const allowed = allowedRoles.map(r => r.toUpperCase());

    if (!allowed.includes(userRole)) {
      return res.status(403).json({
        message: `Access denied. Required role: ${allowedRoles.join(' or ')}`
      });
    }

    next();
  };
}

/**
 * Middleware to require ADMIN role
 * Use this on admin-only routes
 */
export function requireAdmin(req: AuthRequest, res: Response, next: NextFunction) {
  return requireRole(['ADMIN'])(req, res, next);
}

/**
 * Middleware to require KITCHEN role
 * Use this on kitchen partner routes
 */
export function requireKitchen(req: AuthRequest, res: Response, next: NextFunction) {
  return requireRole(['KITCHEN'])(req, res, next);
}
