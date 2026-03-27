// استيراد وحدات النظام الأساسية
// Import core system modules
import { resolve } from "node:path";
import { config } from "dotenv";
config({ path: resolve("./config/.env.development") });

// استيراد مكتبات Express والخدمات المساعدة
// Import Express framework and helper libraries
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

// استيراد وحدات التحكم (Controllers)
// Import controller modules
import userController from "./modules/user/user.controller.js"
import authController from "./modules/auth/auth.controller.js";
import companyContller from "./modules/company/campany.controller.js"
import jobController from "./modules/job/job.controller.js"
import Applicationjob from "./modules/job.Application/jobAPPlicatin.controller.js"
import aiRouter from "./modules/AI/AiRouter.js"
import taskRouter from "./modules/task/task.router.js";

// استيراد وحدة معالجة الأخطاء
// Import error handling module
import { globalErrorHandeling } from "./error.respons.ts/error.respons.js";

// استيراد وحدة الاتصال بقاعدة البيانات
// Import database connection module
import connectinDB from "./DB/conection.DB.js";

/**
 * وحدة تسجيل النظام (Logger Utility)
 * تُستخدم لتسجيل رسائل المعلومات والأخطاء والتحذيرات
 * System logging utility for tracking application events
 */
const logger = {
    // تسجيل رسالة معلومات
    info: (msg, data = {}) => {
        const timestamp = new Date().toISOString();
        console.log(`\x1b[36m[${timestamp}]\x1b[0m \x1b[32m[INFO]\x1b[0m \x1b[37m${msg}\x1b[0m`, Object.keys(data).length ? data : '');
    },
    // تسجيل رسالة تحذير
    warn: (msg, data = {}) => {
        const timestamp = new Date().toISOString();
        console.log(`\x1b[36m[${timestamp}]\x1b[0m \x1b[33m[WARN]\x1b[0m \x1b[37m${msg}\x1b[0m`, Object.keys(data).length ? data : '');
    },
    // تسجيل رسالة خطأ
    error: (msg, data = {}) => {
        const timestamp = new Date().toISOString();
        console.log(`\x1b[36m[${timestamp}]\x1b[0m \x1b[31m[ERROR]\x1b[0m \x1b[37m${msg}\x1b[0m`, Object.keys(data).length ? data : '');
    },
    // تسجيل رسالة نجاح
    success: (msg, data = {}) => {
        const timestamp = new Date().toISOString();
        console.log(`\x1b[36m[${timestamp}]\x1b[0m \x1b[32m[SUCCESS]\x1b[0m \x1b[37m${msg}\x1b[0m`, Object.keys(data).length ? data : '');
    }
};

/**
 * تكوين محدد معدل الطلبات (Rate Limiter)
 * يمنع إغراق الخادم بطلبات كثيرة في وقت قصير
 * Rate limiter configuration to prevent server overload
 */
const limiter = rateLimit({
    windowMs: 60 * 60 * 1000, // ساعة واحدة / 1 hour window
    max: 2000, // الحد الأقصى للطلبات
    message: { error: "Too many requests, please try again later" }, // رسالة الخطأ عند تجاوز الحد
    statusCode: 429, // رمز حالة HTTP للطلبات الزائدة
});

/**
 * دالة تهيئة التطبيق (Bootstrap Function)
 * تُهيئ جميع مكونات التطبيق وتُشغّل الخادم
 * Main application bootstrap function
 */
const bootstrap = async () => {
    // إنشاء تطبيق Express
    const app = express();
    // تحديد منفذ الخادم
    const port = process.env.PORT || 5000;

    // === إضافة البرمجيات الوسيطة (Middlewares) ===
    
    // قراءة بيانات JSON من الطلبات
    app.use(express.json());
    // دعم مشاركة الموارد عبر النطاقات (CORS)
    app.use(cors({
        origin: true, // Allow all origins during development to fix CORS errors
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
        allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept']
    }));
    // تعزيز أمان الرأس (Helmet)
    app.use(helmet());
    // تطبيق محدد معدل الطلبات
    app.use(limiter);

    /**
     * برمجية وسيطة لتسجيل الطلبات
     * تُسجّل تفاصيل كل طلب واردة
     * Request logging middleware
     */
    app.use((req, res, next) => {
        const start = Date.now(); // وقت بدء الطلب
        // عند انتهاء إرسال الاستجابة
        res.on('finish', () => {
            const duration = Date.now() - start; // مدة معالجة الطلب
            const logLevel = res.statusCode >= 400 ? 'warn' : 'info'; // تحديد مستوى السجل
            const color = res.statusCode >= 400 ? '\x1b[33m' : '\x1b[32m'; // لون الرسالة
            // طباعة تفاصيل الطلب
            console.log(
                `\x1b[36m[${new Date().toISOString()}]\x1b[0m ` +
                `${color}${req.method}\x1b[0m ` +
                `\x1b[37m${req.originalUrl}\x1b[0m ` +
                `${res.statusCode >= 400 ? '\x1b[31m' : '\x1b[32m'}${res.statusCode}\x1b[0m ` +
                `\x1b[36m${duration}ms\x1b[0m`
            );
        });
        next(); // الانتقال للخطوة التالية
    });

    // === الاتصال بقاعدة البيانات ===
    logger.info('Connecting to database...'); // بدء الاتصال بقاعدة البيانات
    await connectinDB(); // الانتظار حتى يكتمل الاتصال
    logger.success('Database connected successfully'); // تأكيد نجاح الاتصال

    // === تسجيل المسارات (Routes) ===
    
    // مسار اختبار الاتصال (Ping)
    app.get("/ping", (req, res) => {
        logger.info('Ping request received');
        res.json({ message: "pong" });
    });
    
    // تسجيل مسار المهام
    app.use("/task", taskRouter);
    logger.info('Task routes registered');
    
    // تسجيل مسار المستخدمين
    app.use("/user", userController);
    logger.info('User routes registered');
    
    // تسجيل مسار المصادقة
    app.use("/auth", authController);
    logger.info('Auth routes registered');
    
    // تسجيل مسار الشركات
    app.use("/company", companyContller);
    logger.info('Company routes registered');
    
    // تسجيل مسار الوظائف
    app.use("/job", jobController);
    logger.info('Job routes registered');
    
    // تسجيل مسار التقديم على الوظائف
    app.use("/Application", Applicationjob);
    logger.info('Application routes registered');
    
    // تسجيل مسار الذكاء الاصطناعي
    app.use("/ai", aiRouter);
    logger.info('AI routes registered');
    
    // === معالجة الأخطاء العامة ===
    // يجب أن تكون قبل معالج 404
    app.use(globalErrorHandeling);
    logger.info('Error handling middleware registered');

    // === مسار الاختبار الرئيسي ===
    app.get("/", (req, res) => {
        logger.info('Root route accessed');
        res.json({ 
            message: "Welcome to StartUp back-end page",
            version: "1.0.0",
            endpoints: {
                auth: "/auth",
                user: "/user",
                company: "/company",
                job: "/job",
                application: "/Application",
                task: "/task",
                ai: "/ai",
                ping: "/ping"
            }
        });
    });

    // === معالج المسارات غير الموجودة (404 Handler) ===
    // يجب أن يكون آخر معالج للمسارات
    app.use((req, res) => {
        logger.warn(`Route not found: ${req.method} ${req.originalUrl}`);
        res.status(404).json({
            success: false,
            message: "Route not found",
            path: req.originalUrl
        });
    });

    // === تشغيل الخادم ===
    app.listen(port, () => {
        console.log('');
        console.log('\x1b[35m╔═════════════════════════════════════════════════════════════════════════════════════╗\x1b[0m');
        console.log('\x1b[35m║\x1b[0m                                                                                     \x1b[35m║\x1b[0m');
        console.log('\x1b[35m║\x1b[0m   \x1b[32m🚀 StartUp AI Server Started Successfully!                                     \x1b[0m   \x1b[35m║\x1b[0m');
        console.log('\x1b[35m║\x1b[0m                                                                                     \x1b[35m║\x1b[0m');
        console.log('\x1b[35m║\x1b[0m   \x1b[37m📡 Server:    \x1b[0m' + `http://localhost:${port}` + ' '.repeat(30 - port.toString().length) +'                     \x1b[35m║\x1b[0m');
        console.log('\x1b[35m║\x1b[0m   \x1b[37m🌐 Health:     \x1b[0m' + `http://localhost:${port}/ping` + ' '.repeat(16) +'                         \x1b[35m║\x1b[0m');
        console.log('\x1b[35m║\x1b[0m   \x1b[37m📚 API Docs:  \x1b[0m' + `http://localhost:${port}/` + ' '.repeat(26) + '                    \x1b[35m║\x1b[0m');
        console.log('\x1b[35m║\x1b[0m                                                                                     \x1b[35m║\x1b[0m');
        console.log('\x1b[35m╚═════════════════════════════════════════════════════════════════════════════════════╝\x1b[0m');
        console.log('');
    });
};

// تصدير دالة التهيئة
export default bootstrap;
