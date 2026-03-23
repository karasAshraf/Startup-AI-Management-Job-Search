/**
 * دالة إنشاء رمز التحقق (OTP)
 * تُنشئ رقمًا عشوائيًا من 6 أرقام لاستخدامه في التحقق من الهوية
 * Function to generate a 6-digit OTP code
 */
export const generatOTPeNumber = () => {
    // إنشاء رقم عشوائي من 6 أرقام بين 100000 و 999999
    // Generate a random 6-digit number between 100000 and 999999
    return Math.floor(Math.random() * 900000) + 100000;
};
