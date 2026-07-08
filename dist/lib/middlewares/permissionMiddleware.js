export const permissionMiddleware = (allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                error: {
                    message: 'Autenticação necessária',
                    code: 'UNAUTHORIZED',
                },
            });
        }
        if (!allowedRoles.includes(req.user.role)) {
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
//# sourceMappingURL=permissionMiddleware.js.map