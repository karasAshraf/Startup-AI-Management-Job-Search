// استيراد المخطط العام للفشل من برمجية التحقق
// Import general validation schema
import { generalFaild } from "../../middleware/valition.middleware.js";

// استيراد مكتبة Zod للتحقق من صحة البيانات
// Import Zod library for data validation
import { z } from "zod";

/**
 * مخطط التحقق من تسجيل الدخول
// Login validation schema
 */
export const login = {
    body: z.object({
        email: generalFaild.email,
        password: generalFaild.password
    }).optional()
};

/**
 * مخطط التحقق من التسجيل
// Signup validation schema
 */
export const signup = {
    body: z.object({
        email: generalFaild.email,
        password: generalFaild.password,
        username: generalFaild.username,
        role: generalFaild.role
    }).optional()
};

/**
 * مخطط التحقق من تأكيد البريد الإلكتروني
// Email confirmation validation schema
 */
export const confirmEmail = {
    body: z.object({
        email: generalFaild.email,
        otp: generalFaild.otp
    }).optional()
};

/**
 * مخطط التحقق من التسجيل عبر Google
// Google signup validation schema
 */
export const signupWithgmail = {
    body: z.object({
        idToken: z.string()
    }).optional()
};

/**
 * مخطط التحقق من نسيان كلمة المرور
// Forgot password validation schema
 */
export const forgotPassword = {
    body: z.object({
        email: generalFaild.email
    }).optional()
};

/**
 * مخطط التحقق من إعادة تعيين كلمة المرور
// Reset password validation schema
 */
export const resetPassword = {
    body: z.object({
        email: generalFaild.email,
        otp: generalFaild.otp,
        password: generalFaild.password
    }).optional()
};

/**
 * مخطط التحقق من إعادة إرسال رمز التأكيد
// Resend confirmation OTP validation schema
 */
export const resendConfirmOtp = {
    body: z.object({
        email: generalFaild.email
    }).optional()
};
