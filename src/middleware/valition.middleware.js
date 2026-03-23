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
        try {
            const validationError = []; // مصفوفة لتخزين أخطاء التحقق

            // التحقق من كل حقل في المخطط
            for (const key of Object.keys(schema)) {
                if (!schema[key])
                    continue;

                // تنفيذ التحقق على البيانات
                const validationResult = schema[key]?.safeParse(req[key]);

                // إذا فشل التحقق، إضافة الخطأ إلى المصفوفة
                if (!validationResult?.success) {
                    const error = validationResult?.error;
                    validationError.push({
                        key,
                        issue: error.issues.map(issue => ({
                            message: issue.message,
                            path: issue.path.join(".")
                        }))
                    });
                }
            }

            // إذا كانت هناك أخطاء، إرجاع استجابة 400
            if (validationError.length) {
                console.log('[VALIDATION ERROR]', JSON.stringify(validationError, null, 2));
                return res.status(400).json({ message: "Validation Error", validationError });
            }

            next(); // الانتقال للخطوة التالية
        } catch (error) {
            next(error); // تمرير الخطأ لمعالجته
        }
    };
};

/**
 * مخطط عام للفشل (General Validation Schema)
 * يُستخدم للتقق من الحقول المشتركة
 * Common validation schema for shared fields
 */
export const generalFaild = {
    // اسم المستخدم: نص بطول 2 إلى 20 حرفًا
    username: z.string().min(2).max(50),
    // البريد الإلكتروني: يجب أن يكون بريدًا إلكترونيًا صالحًا
    email: z.string().email(),
    // كلمة المرور: يجب أن تكون 8 أحرف على الأقل وتحتوي على حرف كبير وصغير ورقم
    password: z.string().regex(/^(?=.*[A-Z])(?=.*[a-z])(?=.*\d).{8,}$/, "Password must be at least 8 characters, contain an uppercase, a lowercase, and a number"),
    // دور المستخدم
    role: z.enum(["user", "hr", "owner", "admin"]),
    // تأكيد كلمة المرور: نص
    confirmPassword: z.string(),
    // المعرف: نص
    id: z.string(),
    // رمز التحقق (OTP): exactly 6 أرقام
    otp: z.string().regex(/^\d{6}$/)
};
