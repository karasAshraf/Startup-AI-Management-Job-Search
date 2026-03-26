// استيراد مكتبة UUID لإنشاء معرفات فريدة
// Import UUID library for generating unique identifiers
import { v4 as uuid } from "uuid";

// استيراد مكتبة JSON Web Token للتعامل مع التوكن
// Import JSON Web Token library for token handling
import jwt from "jsonwebtoken";
const { sign, verify } = jwt;

// استيراد تعداد الأدوار من نموذج المستخدم
// Import role enum from user model
import { RoleEnum } from "../DB/model/User.model.js";

// === تعريف التعدادات (Enums) ===

// تعداد مستويات التوقيع (Signature Level Enum)
// يُحدد نوع التوكن (مستخدم أو أدمن)
export var signatureLevelEnum;
(function (signatureLevelEnum) {
    signatureLevelEnum["Bearer"] = "Bearer"; // توكن المستخدم العادي
    signatureLevelEnum["admin"] = "admin"; // توكن الأدمن
})(signatureLevelEnum || (signatureLevelEnum = {}));

// تعداد أنواع التوكن (Token Type Enum)
// يُحدد نوع التوكن (وصول أو تجديد)
export var TokenEnum;
(function (TokenEnum) {
    TokenEnum["access"] = "access"; // توكن الوصول
    TokenEnum["Refresh"] = "Refresh"; // توكن التجديد
})(TokenEnum || (TokenEnum = {}));

/**
 * دالة إنشاء توكن (Generate Token)
 * تُنشئ توكن JWT جديد مع بيانات معينة
 * Generate a new JWT token
 */
export const generateToken = ({ payload, secret = process.env.ACCESS_USER_TOKEN_SIGNTURE, options = { expiresIn: Number(process.env.ACCESS_TOKEN_EXPIRES_IN) } }) => {
    return sign(payload, secret, options);
};

/**
 * دالة التحقق من توكن (Verify Token)
 * تتحقق من صحة توكن JWT وتُعيد البيانات المُشفرة
 * Verify JWT token and return decoded data
 */
export const verfiyToken = async ({ token, secret = process.env.ACCESS_USER_TOKEN_SIGNTURE }) => {
    return verify(token, secret);
};

/**
 * دالة تحديد مستوى التوقيع (Detect Signature Level)
 * تُحدد مستوى التوقيع بناءً على دور المستخدم
 * Determine signature level based on user role
 */
export const detectsignatureLevel = async (role = RoleEnum.USER) => {
    switch (role) {
        case RoleEnum.ADMIN: // إذا كان المستخدم أدمن
        case RoleEnum.HR: // أو مسؤول موارد بشرية
            return signatureLevelEnum.admin;
        default: // للمستخدم العادي
            return signatureLevelEnum.Bearer;
    }
};

/**
 * دالة الحصول على التوقيع (Get Signature)
 * تُعيد مفاتيح التوقيع بناءً على المستوى
 * Return signature keys based on level
 */
export const getSingature = async (signatureLevel = signatureLevelEnum.Bearer) => {
    if (signatureLevel === signatureLevelEnum.admin) {
        return {
            access_signature: process.env.ACCESS_ADMIN_TOKEN_SIGNTURE,
            refresh_signature: process.env.REFRESH_ADMIN_TOKEN_SIGNTURE
        };
    }
    return {
        access_signature: process.env.ACCESS_USER_TOKEN_SIGNTURE,
        refresh_signature: process.env.REFRESH_USER_TOKEN_SIGNTURE
    };
};

/**
 * دالة إنشاء بيانات اعتماد الدخول (Create Login Credentials)
 * تُنشئ توكن وصول وتوكن تجديد للمستخدم
 * Generate access and refresh tokens for a user
 */
export const createLoginCredentials = async (user) => {
    const signatureLevel = await detectsignatureLevel(user.role);
    const signatures = await getSingature(signatureLevel);
    const jwtid = uuid(); // معرف فريد لكل JWT
    
    // إنشاء توكن الوصول
    const access_token = generateToken({
        payload: { _id: user._id, role: user.role, plan: user.plan },
        secret: signatures.access_signature,
        options: { expiresIn: Number(process.env.ACCESS_TOKEN_EXPIRES_IN), jwtid }
    });
    
    // إنشاء توكن التجديد
    const refresh_token = generateToken({
        payload: { _id: user._id, role: user.role, plan: user.plan },
        secret: signatures.refresh_signature,
        options: { expiresIn: Number(process.env.REFRESH_TOKEN_EXPIRES_IN), jwtid }
    });
    
    return { access_token, refresh_token };
};


// /**
//  * دالة فك تشفير التوكن (Decode Token)
//  * تُفك تشفير التوكن وتُعيد بيانات المستخدم
//  * Decode token and return user data
//  */
// export const decodedToken = async ({
//     authorization,
//     tokenType = TokenEnum.access
// }: { authorization: string, tokenType?: TokenEnum }) => {
//     // تقسيم الـ Authorization
//     const [prefix, token] = authorization.split(" ")
//     if (!prefix || !token) throw new ExpcationError("not matching Prefix", 403)
//     // الحصول على المفاتيح حسب النوع
//     const signature = await getSingature(prefix as signatureLevelEnum)
//     // التحقق من JWT
//     const decoded = await verfiyToken({
//         token,
//         secret: tokenType === TokenEnum.Refresh ? signature.refresh_signature : signature.access_signature
//     })
//     if (!decoded?._id || !decoded?.iat) throw new BedReqExpation("invalid Payload Token")
//     // جلب المستخدم مباشرة من UserModel
// // const filter: FilterQuery<HUserDocumet> = { _id: decoded._id as string }
// // const user = await UserModel.findOne(filter)
// //    if (!user) throw new NotFountExpcation("User Not Found")
//     // التحقق من credential changes
//     if ((user.changeCredentialTime?.getTime() || 0) > decoded.iat * 1000) {
//         throw new ExpcationError("Invalid or old Login Credential", 403)
//     }
//     return { user, decoded }
// }
