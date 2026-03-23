// استيراد وحدة التوجيه من Express
import { Router } from "express";

// استيراد برمجية المصادقة
import { authentication } from "../../middleware/authecation.middleware.js";

// استيراد برمجية التفويض
import { authorization } from "../../middleware/authorization.js";

// استيراد خدمة المستخدم
import * as userservice from "./user.service.js";

// استيراد تعداد الأدوار من نموذج المستخدم
import { RoleEnum } from "../../DB/model/User.model.js";

// إنشاء جهاز توجيه جديد
const router = Router();

/**
 * مسار الملف الشخصي للمستخدم
 * Get user profile route - for authenticated users only
 */
router.get(
  "/profile",
  authentication,
  userservice.profile
);

/**
 * مثال على مسار لوحة تحكم الأدمن
 * Example admin dashboard route - admin only
 */
// router.post(
//   "/admin/dashboard",
//    authentication,
//   authorization([RoleEnum.ADMIN]),
//   userservice.adminDashboard
// );

export default router;
