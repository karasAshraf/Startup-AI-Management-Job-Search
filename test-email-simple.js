import dotenv from "dotenv";
import { createTransport } from "nodemailer";
import path from "path";

// Load .env from the root directory
dotenv.config({ path: path.resolve(process.cwd(), ".env") });

async function testEmail() {
    console.log("🔍 Checking Environment Variables...");
    console.log("📧 EMAIL:", process.env.EMAIL);
    console.log("🔑 PASSWORD:", process.env.PASSWORD ? "******** (Set)" : "Not Set");

    if (!process.env.EMAIL || !process.env.PASSWORD) {
        console.error("❌ Error: EMAIL or PASSWORD environment variables are missing.");
        return;
    }

    console.log("📧 [TEST] Starting to send test email...");
    
    const transporter = createTransport({
        service: "gmail",
        auth: {
            user: process.env.EMAIL,
            pass: process.env.PASSWORD,
        },
        tls: {
            rejectUnauthorized: false
        }
    });

    try {
        console.log("📧 [TEST] Connecting to Gmail SMTP...");
        const result = await transporter.sendMail({
            from: `"StartUp AI Test" <${process.env.EMAIL}>`,
            to: process.env.EMAIL, // Send to self for testing
            subject: "StartUp AI - Email Test",
            text: "If you are reading this, your email configuration is working correctly!",
            html: "<b>If you are reading this, your email configuration is working correctly!</b>"
        });
        console.log("✅ [TEST] Email sent successfully!");
        console.log("📧 [TEST] MessageId:", result.messageId);
    } catch (error) {
        console.error("❌ [TEST] Failed to send email:", error.message);
        console.error("📧 [TEST] Error details:", error);
    }
}

testEmail();
