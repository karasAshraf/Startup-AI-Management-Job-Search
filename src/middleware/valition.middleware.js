// استيراد مكتبة Zod للتحقق من صحة البيانات
// Import Zod library for data validation
import z from "zod";

// استيراد فئة خطأ الطلب الخاطئ
// Import bad request error class
import { BedReqExpation } from "../error.respons.ts/error.respons.js";

/**
 * برمجية وسيطة للتحقق من صحة البيانات
 * Validate incoming request data using Zod schemas
 */
export const validitionMiddlware = (schema) => {
    return (req, res, next) => {
        if (!schema || !schema.body) return next();
        const validationResult = schema.body.safeParse(req.body);
        if (!validationResult.success) {
            return res.status(400).json({
                message: "Validation Error",
                validationError: validationResult.error.issues
            });
        }
        next();
    };
};

/**
 * مخطط عام للفشل (General Validation Schema)
 * يُستخدم للتقق من الحقول المشتركة
 */
export const generalFaild = {
    // اسم المستخدم
    username: z.string().min(2, "Username is too short").optional(),
    // البريد الإلكتروني
    email: z.string().email("Invalid email format").optional(),
    // كلمة المرور
    password: z.string().regex(/^(?=.*[A-Z])(?=.*[a-z])(?=.*\d).{8,}$/, "Password must contain at least 8 characters, one uppercase, one lowercase and one number").optional(),
    // دور المستخدم
    role: z.enum(["user", "hr", "owner", "admin"]).optional(),
    // تأكيد كلمة المرور
    confirmPassword: z.string().optional(),
    // المعرف: نص اختياري
    id: z.string().optional(),
    // رمز التحقق (OTP): نص اختياري
    otp: z.string().optional()
};
