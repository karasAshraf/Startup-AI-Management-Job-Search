// استيراد الأدوات المساعدة للتحقق من التوكن
// Import token verification utilities
import { verfiyToken } from "../utils/token.js";
import { tokenModel } from "../DB/model/Token.model.js";
import { UserModel } from "../DB/model/User.model.js";

/**
 * برمجية وسيطة للمصادقة (Authentication Middleware)
 * تتحقق من هوية المستخدم عن طريق التحقق من صحة التوكن
 * Authentication middleware to verify user identity
 */
export const authentication = async (req, res, next) => {
  try {
    // استخراج التوكن من رأس الطلب
    const { authorization } = req.headers;
    
    console.log('[AUTH DEBUG] Authorization header:', authorization ? (authorization.substring(0, 20) + '...') : 'MISSING');

    // التحقق من وجود التوكن
    if (!authorization) {
      console.log('[AUTH DEBUG] No authorization header found');
      return res.status(401).json({ message: "Token not exist" }); // التوكن غير موجود
    }

    // فصل نوع التوكن والقيمة
    const [prefix, token] = authorization.split(" ") || [];
    console.log('[AUTH DEBUG] Token prefix:', prefix);
    console.log('[AUTH DEBUG] Token value:', token ? (token.substring(0, 15) + '...') : 'MISSING');
    
    // التحقق من صحة تنسيق التوكن
    if (!prefix || !token) {
      console.log('[AUTH DEBUG] Invalid token format');
      return res.status(401).json({ message: "Token not exist" }); // التوكن غير موجود
    }

    let signature = "";
    // تحديد نوع التوقيع بناءً على前缀
    if (prefix === "Bearer") {
      signature = process.env.ACCESS_USER_TOKEN_SIGNTURE; // توكن المستخدم
      console.log('[AUTH DEBUG] Using Bearer token signature');
    }
    else if (prefix === "admin") {
      signature = process.env.ACCESS_ADMIN_TOKEN_SIGNTURE; // توكن الأدمن
      console.log('[AUTH DEBUG] Using admin token signature');
    }
    else {
      console.log('[AUTH DEBUG] Invalid token prefix:', prefix);
      return res.status(401).json({ message: "Invalid token prefix" }); //前缀 غير صالح
    }

    // التحقق من صحة التوكن
    console.log('[AUTH DEBUG] Verifying token with signature...');
    console.log('[AUTH DEBUG] Secret value:', signature ? `"${signature.substring(0,5)}..." (length:${signature.length})` : '⚠️ UNDEFINED/EMPTY');
    const decoded = await verfiyToken({ token, secret: signature });
    console.log('[AUTH DEBUG] Token decoded:', decoded ? 'SUCCESS' : 'FAILED');

    // التحقق من وجود معرف المستخدم في التوكن
    if (!decoded?._id) {
      console.log('[AUTH DEBUG] No user ID in decoded token');
      return res.status(401).json({ message: "Invalid token" }); // توكن غير صالح
    }

    // === التحقق من أن التوكن لم يتم إلغاؤه ===
    // Check if token has been revoked
    if (decoded.jti && (await tokenModel.findOne({ jti: decoded.jti }))) {
      console.log('[AUTH DEBUG] Token has been revoked');
      return res.status(401).json({ message: "Invalid login credential" }); // بيانات اعتماد غير صالحة
    }

    // === جلب المستخدم من قاعدة البيانات ===
    // Fetch user from database to verify existence and current permissions
    const user = await UserModel.findById(decoded._id);
    if (!user) {
      console.log('[AUTH DEBUG] User not found for ID:', decoded._id);
      return res.status(401).json({ message: "User not found" }); // المستخدم غير موجود
    }

    console.log('[AUTH DEBUG] User authenticated:', user.email, 'Role:', user.role);

    // === إرفاق المستخدم بالطلب ===
    // Attach user to request object
    req.user = user;
    next(); // الانتقال للخطوة التالية
  } catch (error) {
    // إرجاع رسالة الخطأ
    console.log('[AUTH DEBUG] ❌ Token verification FAILED. Error name:', error.name, '| message:', error.message);
    return res.status(401).json({ message: error.message });
  }
};


// /**
//  * برمجية وسيطة للتفويض (Authorization Middleware)
//  * تتحقق من صلاحيات المستخدم للوصول إلى موارد معينة
//  * Authorization middleware to check user roles
//  */
// export const authorization = (
//   accassRoles = [],
//   tokenType = TokenEnum.access
// ) => {
//   return async (req, res, next) => {

//     // التحقق من وجود التفويض في الرأس
//     if (!req.headers.authorization) {
//       throw new BadReqExpcation("vaildition error", {
//         key: "headers",
//         issues: [
//           {
//             path: "authorization",
//             meesage: "missing authorization",
//           },
//         ],
//       });
//     }

//     // فك تشفير التوكن واستخراج المستخدم
//     const { user, decoded } = await decodedToken({
//       authorization: req.headers.authorization,
//       tokenType,
//     });

//     // التحقق من صلاحيات المستخدم
//     if (!accassRoles.includes(user.role)) {
//       throw new ExpcationError("Not Authorizid Account", 403);
//     }

//     // إرفاق المستخدم والتفاصيل بالطلب
//     req.user = user;
//     req.decoded = decoded;

//     next();
//   };
// };
