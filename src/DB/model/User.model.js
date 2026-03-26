// استيراد مكتبة Mongoose للتعامل مع قاعدة البيانات
// Import Mongoose library for database interactions
import mongoose from "mongoose";
const { Schema, model, models } = mongoose;

// === تعريف التعدادات (Enums) ===

// تعداد مزودي المصادقة (Provider Enum)
// يُحدد مصدر مصادقة المستخدم (Google أو النظام الداخلي)
export const ProviderEnum = {
  GOOGLE: "google", // مصادقة عبر Google
  SYSTEM: "system", // مصادقة عبر النظام
};

// تعداد الأدوار (Role Enum)
// يُحدد دور المستخدم في النظام
export const RoleEnum = {
  USER: "user", // مستخدم عادي
  ADMIN: "admin", // مدير النظام
  HR: "hr", // مسؤول الموارد البشرية
  OWNER: "owner", // صاحب الشركة
  EMPLOYEE: "employee", // موظف
};

// === مخطط نموذج المستخدم (User Schema) ===
// يُحدد هيكل بيانات المستخدم في قاعدة البيانات
const UserSchema = new Schema(
  {
    // اسم المستخدم الأول
    firstName: {
      type: String, // نوع البيانات: نص
      required: true, // حقل مطلوب
      minlength: 1, // الحد الأدنى للأحرف
      maxlength: 50, // الحد الأقصى للأحرف
    },

    // اسم المستخدم الأخير
    lastName: {
      type: String,
      minlength: 1,
      maxlength: 50,
      default: "User" // القيمة الافتراضية
    },

    // slug المستخدم (رابط فريد)
    slug: {
      type: String,
      required: true,
      unique: true, // يجب أن يكون فريدًا
    },

    // البريد الإلكتروني
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true, // تحويل إلى حروف صغيرة
    },

    // كلمة المرور
    password: {
      type: String,
      required: function () {
        return this.provider === ProviderEnum.SYSTEM; // مطلوبة فقط إذا كان المزود هو النظام
      },
    },

    // مزود المصادقة
    provider: {
      type: String,
      enum: Object.values(ProviderEnum), // يجب أن يكون أحد القيم المحددة
      default: ProviderEnum.SYSTEM,
    },

    // دور المستخدم
    role: {
      type: String,
      enum: Object.values(RoleEnum),
      default: RoleEnum.USER,
    },
    // خطة الاشتراك
    plan: {
      type: String,
      enum: ["free", "pro", "enterprise"],
      default: "free",
    },

    // الشركة التي يعمل بها الموظف
    employerCompany: {
      type: Schema.Types.ObjectId,
      ref: "Company",
      default: null,
    },

    // رمز التحقق من البريد الإلكتروني
    confirmEmailOtp: String,

    // تاريخ تأكيد البريد الإلكتروني
    confirmedAt: {
      type: Date,
      default: null,
    },

    // رقم الهاتف
    phone: String,
    // المهارات
    skills: String,

    // === حقول إعادة تعيين كلمة المرور ===
    // رمز التحقق لإعادة تعيين كلمة المرور
    resetPasswordOtp: String,
    // تاريخ انتهاء صلاحية رمز إعادة التعيين
    resetPasswordExpires: Date,
  },
  {
    timestamps: true, // إضافة حقول createdAt و updatedAt تلقائيًا
    toJSON: { virtuals: true }, // تضمين الحقول الافتراضية في JSON
    toObject: { virtuals: true },
  }
);

// === الحقل الافتراضي (Virtual Field) ===
// يُنشئ حقلًا محسوبًا ليس له وجود فعلي في قاعدة البيانات
UserSchema.virtual("username")
  .set(function (value) {
    // تقسيم اسم المستخدم
    const [firstName, lastName] = value.split(" ");
    this.firstName = firstName || value;
    this.lastName = lastName || "User";
    // إنشاء slug فريد
    this.slug = (value.toLowerCase().replace(/\s+/g, "-") + "-" + Math.floor(Math.random() * 10000));
  })
  .get(function () {
    // إرجاع الاسم الكامل
    return `${this.firstName} ${this.lastName}`;
  });

// تصدير نموذج المستخدم
export const UserModel = models.User || model("User", UserSchema);
