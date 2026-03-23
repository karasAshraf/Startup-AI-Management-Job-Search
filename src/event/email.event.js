// استيراد وحدة المُنتِج للأحداث من Node.js
// Import EventEmitter module from Node.js
import { EventEmitter } from "node:events";

// استيراد دالة إرسال البريد الإلكتروني
// Import email sending function
import { sendEmail } from "../utils/email/sendEmail.js";

// إنشاء كائن حدث البريد الإلكتروني
// Create email event emitter object
export const emailEvent = new EventEmitter();

/**
 * حدث تأكيد البريد الإلكتروني
 * يُطلق عند طلب تأكيد البريد الإلكتروني للمستخدم
 * Email confirmation event handler
 */
emailEvent.on("Confirm Email", async (data) => {
    try {
        // تعيين موضوع البريد الإلكتروني
        data.subject = "Confirm Email"; // تأكيد البريد الإلكتروني
        // إرسال البريد الإلكتروني
        await sendEmail(data);
    }
    catch (error) {
        // رسالة فشل إرسال البريد الإلكتروني
        console.log("Fail confirm Send Email", error);
    }
});

/**
 * حدث إعادة تعيين كلمة المرور
 * يُطلق عند طلب إعادة تعيين كلمة المرور
 * Reset password event handler
 */
emailEvent.on("Reset Password", async (data) => {
    try {
        // تعيين موضوع البريد الإلكتروني
        data.subject = "Reset Your Password"; // إعادة تعيين كلمة المرور
        // إرسال البريد الإلكتروني
        await sendEmail(data);
    }
    catch (error) {
        // رسالة فشل إرسال البريد الإلكتروني
        console.log("Fail to send Reset Password email", error);
    }
});
