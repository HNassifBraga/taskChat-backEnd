import jwt from 'jsonwebtoken';
import { AUTH_COOKIE_NAME } from '../services.js';
export const authMiddleware = (req, res, next) => {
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
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = {
            id: decoded.id,
            role: decoded.role,
            companyId: decoded.companyId,
        };
        return next();
    }
    catch {
        return res.status(401).json({
            success: false,
            error: {
                message: 'Token inválido ou expirado',
                code: 'INVALID_TOKEN',
            },
        });
    }
};
//# sourceMappingURL=authMiddleware.js.map