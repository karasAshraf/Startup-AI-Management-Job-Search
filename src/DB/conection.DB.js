// استيراد مكتبة Mongoose للتعامل مع MongoDB
// Import Mongoose library for MongoDB interactions
import { connect } from "mongoose";

/**
 * دالة الاتصال بقاعدة البيانات
 * تُنشئ اتصالًا مع MongoDB وتُدير حالة الاتصال
 * Database connection function
 */
const connectinDB = async () => {
    try {
        console.log("Connecting to MongoDB...");
        // محاولة الاتصال بقاعدة البيانات باستخدام URI من المتغيرات البيئية
        await connect(process.env.DB_URI);
        // رسالة نجاح الاتصال
        console.log("✅ Connected successfully to DB");
    }
    catch (error) {
        // رسالة فشل الاتصال
        console.error("❌ Failed to connect to DB:", error.message);
        console.error("Make sure MongoDB is running at:", process.env.DB_URI);
    }
};

// تصدير الدالة للاستخدام في其他 أجزاء التطبيق
export default connectinDB;
