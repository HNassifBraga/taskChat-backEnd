import type { NextFunction, Request, Response } from 'express';

type AllowedRole = 'USER' | 'ADMIN' | 'CEO' | 'SUPERUSER';

export const permissionMiddleware = (allowedRoles: AllowedRole[]) => {
  return (req: Request, res: Response, next: NextFunction): Response | void => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: {
          message: 'Autenticação necessária',
          code: 'UNAUTHORIZED',
        },
      });
    }

    if (!allowedRoles.includes(req.user.role as AllowedRole)) {
      return res.status(403).json({
        success: false,
        error: {
          message: 'Permissões insuficientes',
          code: 'FORBIDDEN',
        },
      });
    }

    return next();
  };
};
