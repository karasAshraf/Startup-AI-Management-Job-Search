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
            
            // التحقق من وجود دور المستخدم في قائمة الأدوار المسموحة
            if (!roles.includes(req.user.role)) {
                console.log('[AUTH DEBUG] Authorization FAILED - Role not in allowed list');
                return res.status(403).json({ message: "Not authorized" }); // غير مصرح له
            }
            console.log('[AUTH DEBUG] Authorization SUCCESS');
            next(); // الانتقال للخطوة التالية
        } catch (error) {
            console.log('[AUTH DEBUG] Authorization error:', error);
            next(error); // تمرير الخطأ لمعالجته
        }
    };
};
