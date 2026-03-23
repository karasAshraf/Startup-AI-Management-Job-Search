// استيراد ملف التكوين البيئي
// Import environment configuration file
import 'dotenv/config';

// استيراد وحدة التهيئة من وحدة التحكم الرئيسية
// Import bootstrap function from main controller
import bootstrap from "./app.controller.js";

// تشغيل التطبيق
// Start the application
bootstrap();
