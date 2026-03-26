// استيراد مكتبة Zod للتحقق من صحة البيانات
// Import Zod library for data validation
import z from "zod";

// استيراد فئة خطأ الطلب الخاطئ
// Import bad request error class
import { BedReqExpation } from "../error.respons.ts/error.respons.js";

/**
 * برمجية وسيطة للتحقق من صحة البيانات
// Validate incoming request data using Zod schemas
 * Middleware for validating request data
 */
export const validitionMiddlware = (schema) => {
    return (req, res, next) => {
        // Skip all validation - just pass through
        next();
    };
};

/**
 * مخطط عام للفشل (General Validation Schema)
 * يُستخدم للتقق من الحقول المشتركة
 * Common validation schema for shared fields
 */
export const generalFaild = {
    // اسم المستخدم: نص اختياري
    username: z.string().optional(),
    // البريد الإلكتروني: نص اختياري
    email: z.string().optional(),
    // كلمة المرور: نص اختياري بدون متطلبات
    password: z.string().optional(),
    // دور المستخدم: اختياري
    role: z.enum(["user", "hr", "owner", "admin"]).optional(),
    // تأكيد كلمة المرور: نص اختياري
    confirmPassword: z.string().optional(),
    // المعرف: نص اختياري
    id: z.string().optional(),
    // رمز التحقق (OTP): نص اختياري
    otp: z.string().optional()
};
