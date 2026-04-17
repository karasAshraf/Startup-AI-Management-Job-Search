// استيراد النماذج والتعدادات من نموذج المستخدم
// Import models and enums from user model
import { ProviderEnum, RoleEnum, UserModel } from "../../DB/model/User.model.js";

// استيراد فئات الأخطاء المخصصة
// Import custom error classes
import { BedReqExpation, confictExpcaption, NotFountExpcation } from "../../error.respons.ts/error.respons.js";

// استيراد دالة إنشاء رمز OTP
// Import OTP generation function
import { generatOTPeNumber } from "../../otp.js";

// استيراد مكتبة Google Auth
// Import Google Auth library
import { OAuth2Client } from 'google-auth-library';

// استيراد حدث البريد الإلكتروني
// Import email event
import { emailEvent } from "../../event/email.event.js";

// استيراد دالة إنشاء بيانات اعتماد الدخول
// Import login credentials generator
import { createLoginCredentials } from "../../utils/token.js";

// استيراد قالب التحقق من البريد الإلكتروني
// Import email verification template
import { verifyEmail } from "../../utils/email/verfy.templet.js";

/**
 * أداة تسجيل الدخول للمصادقة (Logger Utility for Auth Service)
 * تُسجّل الأحداث المتعلقة بالمصادقة
 * Authentication service logger utility
 */
const authLogger = {
    // رسالة معلومات
    info: (msg, data = {}) => {
        const timestamp = new Date().toISOString();
        console.log(`\x1b[36m[${timestamp}]\x1b[0m \x1b[32m[AUTH]\x1b[0m \x1b[37m${msg}\x1b[0m`, Object.keys(data).length ? JSON.stringify(data) : '');
    },
    // رسالة تحذير
    warn: (msg, data = {}) => {
        const timestamp = new Date().toISOString();
        console.log(`\x1b[36m[${timestamp}]\x1b[0m \x1b[33m[AUTH]\x1b[0m \x1b[37m${msg}\x1b[0m`, Object.keys(data).length ? JSON.stringify(data) : '');
    },
    // رسالة خطأ
    error: (msg, data = {}) => {
        const timestamp = new Date().toISOString();
        console.log(`\x1b[36m[${timestamp}]\x1b[0m \x1b[31m[AUTH]\x1b[0m \x1b[37m${msg}\x1b[0m`, Object.keys(data).length ? JSON.stringify(data) : '');
    },
    // رسالة نجاح
    success: (msg, data = {}) => {
        const timestamp = new Date().toISOString();
        console.log(`\x1b[36m[${timestamp}]\x1b[0m \x1b[32m[AUTH]\x1b[0m \x1b[37m${msg}\x1b[0m`, Object.keys(data).length ? JSON.stringify(data) : '');
    }
};

/**
 * فئة المصادقة (Authentication Class)
 * تتضمن جميع العمليات المتعلقة بالمصادقة
 * Authentication class with all authentication operations
 */
class Authentication {
    constructor() {
        this.userModel = UserModel;

        /**
         * التسجيل عبر Google
         * يُنشئ حساب مستخدم جديد باستخدام Google
         * Google signup method
         */
        this.signupWithGmail = async (req, res) => {
            authLogger.info('Google signup attempt');
            const { idToken } = req.body;
            const { email, family_name, given_name, picture, } = await this.verfyGmailAccont(idToken);
            
            // التحقق من وجود البريد الإلكتروني
            if (!email) {
                authLogger.warn('Google signup failed: No email provided');
                throw new Error("Email not provided by Google");
            }
            
            // البحث عن المستخدم الموجود
            const user = await this.userModel.findOne({ email });
            if (user) {
                // إذا كان المستخدم موجودًا وتحقق من Google
                if (user.provider === ProviderEnum.GOOGLE) {
                    authLogger.info('Google user login', { email });
                    return;
                }
                authLogger.warn('Google signup failed: Email exists with different provider', { email });
                throw new confictExpcaption("Email exists with another provider");
            }
            
            // إنشاء مستخدم جديد
            const newUser = await this.userModel.create({
                email: email,
                firstName: given_name,
                lastName: family_name,
                ...(picture && { profileImage: picture }),
                provider: ProviderEnum.GOOGLE,
                confirmedAt: new Date(),
            });
            
            // التحقق من نجاح الإنشاء
            if (!newUser) {
                authLogger.error('Google signup failed: User creation failed');
                throw new BedReqExpation("Failed to signup with Google, try again");
            }
            
            authLogger.success('Google signup successful', { email, userId: newUser._id });
            const credentials = await createLoginCredentials(newUser);
            res.status(201).json({
                message: "Done",
                data: { credentials },
            });
        };

        /**
         * تسجيل الدخول عبر Google
         * يُسجّل دخول المستخدم باستخدام Google
         * Google login method
         */
        this.logWithGmail = async (req, res) => {
            authLogger.info('Google login attempt');
            const { idToken } = req.body;
            const { email } = await this.verfyGmailAccont(idToken);
            const user = await this.userModel.findOne({
                email: email,
                provider: ProviderEnum.GOOGLE
            });
            
            // التحقق من وجود المستخدم
            if (!user) {
                authLogger.warn('Google login failed: User not found', { email });
                throw new confictExpcaption("Email Not Exist ");
            }
            
            authLogger.success('Google login successful', { email });
            const credentails = await createLoginCredentials(user)
            return res.json({
                message: "Done",
                date: { credentails }
            });
        };

        /**
         * التسجيل العادي
         * يُنشئ حساب مستخدم جديد
         * Regular signup method
         */
        this.signup = async (req, res) => {
            authLogger.info('Signup attempt', { email: req.body.email });
            
            let { username, email, password, role } = req.body;

            // الدور الافتراضي
            if (!role) role = RoleEnum.USER;

            // التحقق من صحة الدور
            if (!Object.values(RoleEnum).includes(role)) {
                authLogger.warn('Signup failed: Invalid role', { role });
                throw new BedReqExpation("Invalid role");
            }

            // التحقق من وجود المستخدم مسبقًا
            const existingUser = await this.userModel.findOne({ email });
            if (existingUser) {
                authLogger.warn('Signup failed: User already exists', { email });
                throw new BedReqExpation("user already exists");
            }

            // إنشاء رمز OTP
            const otp = generatOTPeNumber();
            authLogger.info('OTP generated', { email, otp });

            // إنشاء قالب البريد الإلكتروني
            const otpHtml = verifyEmail({
                otp,
                title: "Confirm Your Email",
            });

            // إنشاء المستخدم
            const user = await this.userModel.create({
                username,
                email,
                password,
                role,
                confirmEmailOtp: `${otp}`,
            });
            authLogger.success('User created', { email, userId: user._id });

            // إرسال بريد التأكيد
            authLogger.info('Sending confirmation email', { email });
            emailEvent.emit("Confirm Email", {
                to: email,
                subject: "Confirm Your Email",
                html: otpHtml,
                text: `Your OTP code is: ${otp}`,
            });

            return res.status(201).json({
                message: "Done, please confirm your email",
                data: { userId: user._id },
            });
        };

        /**
         * تأكيد البريد الإلكتروني
         * يُؤكد عنوان البريد الإلكتروني للمستخدم
         * Email confirmation method
         */
        this.confirmEmail = async (req, res) => {
            authLogger.info('Email confirmation attempt', { email: req.body.email });
            const { email, otp } = req.body;
            
            // التحقق من وجود البريد الإلكتروني
            if (!email) {
                authLogger.warn('Email confirmation failed: No email provided');
                throw new BedReqExpation("Email is required");
            }
            
            const user = await this.userModel.findOne({ email });
            if (!user) {
                authLogger.warn('Email confirmation failed: User not found', { email });
                throw new BedReqExpation("User not exist");
            }
            
            // التحقق من صحة OTP
            authLogger.info('Comparing OTPs', { 
                provided: otp, 
                expected: user.confirmEmailOtp,
                providedType: typeof otp,
                expectedType: typeof user.confirmEmailOtp
            });
            
            if (otp !== user.confirmEmailOtp) {
                authLogger.warn('Email confirmation failed: OTP mismatch', { email });
                throw new BedReqExpation("OTP not matching");
            }
            
            // تحديث تاريخ التأكيد
            await this.userModel.updateOne({ email }, { confirmedAt: new Date() });
            authLogger.success('Email confirmed', { email });
            return res.status(200).json({ message: "Done confirmation Email" });
        };

        /**
         * تسجيل الدخول
         * يُسجّل دخول المستخدم العادي
         * Login method
         */
        this.login = async (req, res) => {
            authLogger.info('Login attempt', { email: req.body.email });
            const { email, password } = req.body;
            const user = await this.userModel.findOne({ email });
            
            // التحقق من وجود المستخدم
            if (!user) {
                authLogger.warn('Login failed: User not found', { email });
                throw new BedReqExpation("Invalid email or password");
            }
            
            // التحقق من تأكيد البريد الإلكتروني
            if (!user.confirmedAt) {
                authLogger.warn('Login failed: Email not verified', { email });
                // إنشاء رمز OTP جديد
                const otp = generatOTPeNumber();
                await this.userModel.updateOne({ email }, { confirmEmailOtp: `${otp}` });
                
                const otpHtml = verifyEmail({
                    otp,
                    title: "Confirm Your Email",
                });

                authLogger.info('Sending confirmation email with new OTP', { email });
                emailEvent.emit("Confirm Email", {
                    to: email,
                    subject: "Confirm Your Email",
                    html: otpHtml,
                    text: `Your OTP code is: ${otp}`,
                });

                authLogger.success('OTP sent for email verification', { email });
                return res.status(200).json({
                    message: "Email not verified. A new OTP has been sent to your email.",
                    status: "EMAIL_NOT_VERIFIED",
                    data: { email }
                });
            }
            
            // التحقق من كلمة المرور
            if (password !== user.password) {
                authLogger.warn('Login failed: Invalid password', { email });
                throw new BedReqExpation("Invalid email or password");
            }
            
            // إنشاء توكن الدخول
            const credentialsToken = await createLoginCredentials(user);
            authLogger.success('Login successful', { email });
            return res.status(200).json({ message: "Done", data: { credentialsToken } });
        };

        /**
         * نسيان كلمة المرور
         * يُرسل رمز إعادة تعيين كلمة المرور
         * Forgot password method
         */
        this.forgotPassword = async (req, res) => {
            authLogger.info('Forgot password request', { email: req.body.email });
            const { email } = req.body;
            const user = await this.userModel.findOne({ email });
            
            // التحقق من وجود المستخدم
            if (!user) {
                authLogger.warn('Forgot password: User not found', { email });
                throw new NotFountExpcation("User not found with this email");
            }
            
            // إنشاء رمز OTP وانتهاء صلاحيته
            const otp = generatOTPeNumber();
            const otpExpiry = new Date(Date.now() + 3600000); // ساعة واحدة

            // تحديث بيانات المستخدم
            await this.userModel.updateOne(
                { email },
                { resetPasswordOtp: otp, resetPasswordExpires: otpExpiry }
            );

            // إنشاء قالب البريد الإلكتروني
            const otpHtml = verifyEmail({
                otp,
                title: "Reset Your Password",
            });

            // إرسال بريد إعادة تعيين كلمة المرور
            authLogger.info('Sending reset password email', { email });
            emailEvent.emit("Reset Password", {
                to: email,
                subject: "Reset Your Password",
                html: otpHtml,
                text: `Your password reset code is: ${otp}`,
            });

            authLogger.success('Reset code sent', { email });
            return res.status(200).json({
                message: "Password reset code sent to your email",
                data: { email },
            });
        };

        /**
         * إعادة تعيين كلمة المرور
         * يُعيّن كلمة مرور جديدة
         * Reset password method
         */
        this.resetPassword = async (req, res) => {
            authLogger.info('Reset password attempt', { email: req.body.email });
            const { email, otp, password } = req.body;
            const otpNumber = Number(otp);
            
            // البحث عن المستخدم مع التحقق من OTP
            const user = await this.userModel.findOne({
                email,
                resetPasswordOtp: otpNumber,
                resetPasswordExpires: { $gt: new Date() }
            });
            
            if (!user) {
                authLogger.warn('Reset password failed: Invalid or expired OTP', { email });
                throw new BedReqExpation("Invalid or expired reset code");
            }

            // تحديث كلمة المرور
            await this.userModel.updateOne(
                { email },
                {
                    password,
                    resetPasswordOtp: null,
                    resetPasswordExpires: null
                }
            );

            authLogger.success('Password reset successful', { email });
            return res.status(200).json({ message: "Password reset successful" });
        };

        /**
         * إعادة إرسال رمز التأكيد
         * يُعيد إرسال رمز التحقق للبريد الإلكتروني
         * Resend confirmation OTP method
         */
        this.resendConfirmOtp = async (req, res) => {
            authLogger.info('Resend confirmation OTP', { email: req.body.email });
            const { email } = req.body;
            const user = await this.userModel.findOne({ email });
            
            // التحقق من وجود المستخدم
            if (!user) {
                authLogger.warn('Resend OTP failed: User not found', { email });
                throw new NotFountExpcation("User not found");
            }
            
            // التحقق من عدم تأكيد البريد الإلكتروني مسبقًا
            if (user.confirmedAt) {
                authLogger.warn('Resend OTP failed: Email already verified', { email });
                throw new BedReqExpation("Email already verified");
            }

            // إنشاء رمز OTP جديد
            const otp = generatOTPeNumber();
            await this.userModel.updateOne({ email }, { confirmEmailOtp: `${otp}` });

            // إنشاء قالب البريد الإلكتروني
            const otpHtml = verifyEmail({
                otp,
                title: "Confirm Your Email",
            });

            // إرسال بريد التأكيد
            authLogger.info('Sending confirmation email', { email });
            emailEvent.emit("Confirm Email", {
                to: email,
                subject: "Confirm Your Email",
                html: otpHtml,
                text: `Your OTP code is: ${otp}`,
            });

            authLogger.success('Confirmation OTP resent', { email });
            return res.status(200).json({ message: "OTP sent to your email" });
        };

        /**
         * تجديد التوكن
         * يُنشئ توكنات جديدة بناءً على البيانات الحالية للمستخدم في قاعدة البيانات
         * Refresh Token method
         */
        this.refreshToken = async (req, res) => {
            authLogger.info('Token refresh attempt', { userId: req.user._id });
            
            // req.user is already populated by the authentication middleware
            const credentialsToken = await createLoginCredentials(req.user);
            
            authLogger.success('Token refreshed successfully', { userId: req.user._id, newRole: req.user.role });
            return res.status(200).json({
                message: "Token refreshed successfully",
                data: { credentialsToken }
            });
        };
    }

    /**
     * التحقق من حساب Google
     * يتحقق من صحة توكن Google
     * Verify Google account method
     */
    async verfyGmailAccont(idToken) {
        const client = new OAuth2Client(process.env.WEB_CLIENT_ID);
        const ticket = await client.verifyIdToken({
            idToken,
            audience: process.env.WEB_CLIENT_ID?.split(",") || [], // يمكن أن يكون string أو array
        });
        const payload = ticket.getPayload();
        
        // التحقق من تأكيد البريد الإلكتروني
        if (!payload?.email_verified) {
            throw new BedReqExpation("");
        }
        return payload;
    }
}

// تصدير فئة المصادقة
export default new Authentication();
