// استيراد مكتبة Nodemailer لإرسال رسائل البريد الإلكتروني
// Import Nodemailer library for sending emails
import { createTransport } from "nodemailer";

// استيراد فئة خطأ الطلب الخاطئ
// Import bad request error class
import { BedReqExpation } from "../../error.respons.ts/error.respons.js";

/**
 * دالة إرسال البريد الإلكتروني (Send Email)
 * تُرسل بريدًا إلكترونيًا باستخدام Gmail SMTP
 * Send email using Gmail SMTP
 */
export const sendEmail = async (data) => {
    console.log("📧 [EMAIL] Starting to send email...");
    console.log("📧 [EMAIL] To:", data.to);
    console.log("📧 [EMAIL] Subject:", data.subject);
    
    // التحقق من وجود محتوى البريد الإلكتروني
    if (!data.html && !data.attachments?.length && !data.text) {
        throw new BedReqExpation("missing Email content"); // محتوى البريد الإلكتروني مفقود
    }
    
    // إنشاء ناقل البريد الإلكتروني
    const transporter = createTransport({
        service: "gmail", // خدمة البريد الإلكتروني (Gmail)
        auth: {
            user: process.env.EMAIL, // البريد الإلكتروني للمرسل
            pass: process.env.PASSWORD, // كلمة مرور التطبيق
        },
        tls: {
            rejectUnauthorized: false // للسماح بالشهادات غير الموثقة
        }
    });
    
    console.log("📧 [EMAIL] Connecting to Gmail SMTP...");
    
    try {
        // إرسال البريد الإلكتروني
        const result = await transporter.sendMail({
            ...data,
            from: `"karas SoftWare Engneer" <${process.env.EMAIL}>`, // اسم المرسل
        });
        console.log("✅ [EMAIL] Email sent successfully!");
        console.log("📧 [EMAIL] MessageId:", result.messageId);
        return result;
    } catch (error) {
        console.error("❌ [EMAIL] Failed to send email:", error.message);
        console.error("📧 [EMAIL] Error details:", error);
        throw error;
    }
};
