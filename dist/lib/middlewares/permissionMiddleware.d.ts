import type { NextFunction, Request, Response } from 'express';
type AllowedRole = 'USER' | 'ADMIN' | 'CEO' | 'SUPERUSER';
export declare const permissionMiddleware: (allowedRoles: AllowedRole[]) => (req: Request, res: Response, next: NextFunction) => Response | void;
export {};
//# sourceMappingURL=permissionMiddleware.d.ts.map