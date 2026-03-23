// استيراد مكتبة Mongoose للتعامل مع قاعدة البيانات
// Import Mongoose library for database interactions
import mongoose from "mongoose";

// === مخطط نموذج التقديم على الوظيفة (Job Application Schema) ===
// يُحدد هيكل بيانات طلب التقديم على وظيفة في قاعدة البيانات
const jobApplicationSchema = new mongoose.Schema({
  // === العلاقة مع الوظيفة ===
  job: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Job", // referencia al modelo de Job
    required: true, // مطلوب
  },
  
  // === العلاقة مع المستخدم المتقدم ===
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  
  // السيرة الذاتية (CV)
  cv: String,
  
  // رسالة التقديم
  coverLetter: String,
  
  // حالة الطلب
  status: {
    type: String,
    enum: ["pending", "accepted", "rejected"], // القيم المسموحة
    default: "pending", // القيمة الافتراضية
  },
  
  // تاريخ الإنشاء
  createdAt: {
    type: Date,
    default: Date.now,
  },
}, { timestamps: true }); // إضافة حقول createdAt و updatedAt تلقائيًا

// تصدير نموذج التقديم على الوظيفة
export const JobApplicationModel =
  mongoose.models.JobApplication ||
  mongoose.model("JobApplication", jobApplicationSchema);
