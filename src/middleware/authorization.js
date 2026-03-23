/**
 * برمجية وسيطة للتفويض (Authorization Middleware)
 * تتحقق من أن المستخدم لديه الصلاحية للوصول إلى المورد بناءً على دوره
 * Authorization middleware to check user roles
 */
export const authorization = (roles) => {
    return (req, res, next) => {
        try {
            // التحقق من وجود دور المستخدم في قائمة الأدوار المسموحة
            if (!roles.includes(req.user.role)) {
                return res.status(403).json({ message: "Not authorized" }); // غير مصرح له
            }
            next(); // الانتقال للخطوة التالية
        } catch (error) {
            next(error); // تمرير الخطأ لمعالجته
        }
    };
};
