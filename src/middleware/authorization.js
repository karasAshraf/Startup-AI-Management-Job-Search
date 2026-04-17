/**
 * برمجية وسيطة للتفويض (Authorization Middleware)
 * تتحقق من أن المستخدم لديه الصلاحية للوصول إلى المورد بناءً على دوره
 * Authorization middleware to check user roles
 */
export const authorization = (roles) => {
    return (req, res, next) => {
        try {
            console.log('[AUTH DEBUG] Authorization check - User role:', req.user?.role);
            console.log('[AUTH DEBUG] Authorization check - Allowed roles:', roles);
            
            // ✅ FIX: Admin and Owner bypass specific role checks for full access
            if (req.user.role === 'admin' || req.user.role === 'owner' || roles.includes(req.user.role)) {
                console.log('[AUTH DEBUG] Authorization SUCCESS');
                return next();
            }

            console.log('[AUTH DEBUG] Authorization FAILED - Role not authorized');
            return res.status(403).json({ message: "Not authorized" });
        } catch (error) {
            console.log('[AUTH DEBUG] Authorization error:', error);
            next(error);
        }
    };
};
