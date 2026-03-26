/**
 * فئة خطأ التوقع (Expectation Error)
 * فئة أساسية للأخطاء المخصصة مع رمز الحالة
 * Base custom error class with status code
 */
export class ExpcationError extends Error {
    constructor(message, statusCode, cause) {
        super(message, { cause });
        this.message = message;
        this.statusCode = statusCode;
        this.cause = cause;
        this.name = this.constructor.name;
        this.statusCode = statusCode;
    }
}

/**
 * خطأ الطلب الخاطئ (Bad Request)
 * يُستخدم عندما تكون بيانات الطلب غير صالحة
 * Error for invalid request data
 */
export class BedReqExpation extends ExpcationError {
    constructor(message, cause) {
        super(message, 400, cause);
    }
}

/**
 * خطأ عدم العثور على المورد (Not Found)
 * يُستخدم عندما لا يتم العثور على المورد المطلوب
 * Error for resource not found
 */
export class NotFountExpcation extends ExpcationError {
    constructor(message, cause) { super(message, 404, cause); }
}

/**
 * خطأ التعارض (Conflict)
 * يُستخدم عند وجود تعارض في البيانات
 * Error for data conflict
 */
export class confictExpcaption extends ExpcationError {
    constructor(message, cause) { super(message, 409, cause); }
}

/**
 * برمجية وسيطة لمعالجة الأخطاء العامة
 * تُعالج جميع أنواع الأخطاء وتُعيد استجابة مناسبة
 * Global error handling middleware
 */
export const globalErrorHandeling = ((error, req, res, next) => {
    // === معالجة أخطاء صيغة JSON ===
    // Handle invalid JSON format errors
    if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
        return res.status(400).json({
            err_message: "Invalid JSON format. Please check that your request body is valid JSON (e.g., uses double quotes for strings and keys).",
            message: "Invalid JSON format. Please check that your request body is valid JSON (e.g., uses double quotes for strings and keys).", // Adding alias for frontend compatibility
            error: error.message
        });
    }
    
    // === معالجة أخطاء التحقق من Mongoose ===
    // Handle Mongoose Validation Errors
    if (error.name === 'ValidationError') {
        // استخراج رسائل الأخطاء من كائن الخطأ
        const issues = Object.values(error.errors).map(err => err.message);
        return res.status(400).json({
            err_message: "Validation Error",
            message: "Validation Error", // Adding alias for frontend compatibility
            issues
        });
    }

    // === معالجة أخطاء المفتاح المكرر في Mongoose ===
    // Handle Mongoose Duplicate Key Errors
    if (error.code === 11000) {
        // استخراج اسم الحقل الذي حدث فيه التكرار
        const field = Object.keys(error.keyPattern || {})[0] || 'field';
        return res.status(409).json({
            err_message: `Already exists: ${field}`,
            message: `Already exists: ${field}`, // Adding alias for frontend compatibility
            field
        });
    }

    // === الاستجابة العامة للأخطاء ===
    // General error response
    return res.status(error.statusCode || 500).json({
        err_message: error.message || "server Error",
        message: error.message || "server Error", // Adding alias for frontend compatibility
        // إظهار تتبع المكدس في وضع التطوير فقط
        stack: process.env.MOOD === "development" ? error.stack : undefined
    });
});
