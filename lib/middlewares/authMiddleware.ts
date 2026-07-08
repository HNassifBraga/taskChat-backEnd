import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import type { JwtPayload } from '../interfaces/interfacesUser.js';
import { AUTH_COOKIE_NAME } from '../services.js';

export const authMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
): Response | void => {
  const token = req.cookies[AUTH_COOKIE_NAME];

  if (!token) {
    return res.status(401).json({
      success: false,
      error: {
        message: 'Autenticação necessária',
        code: 'UNAUTHORIZED',
      },
    });
  }

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET as string
    ) as JwtPayload;

    req.user = {
      id: decoded.id,
      role: decoded.role,
      companyId: decoded.companyId,
    };

    return next();
  } catch {
    return res.status(401).json({
      success: false,
      error: {
        message: 'Token inválido ou expirado',
        code: 'INVALID_TOKEN',
      },
    });
  }
};
