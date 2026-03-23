// استيراد مكتبة Mongoose للتعامل مع قاعدة البيانات
// Import Mongoose library for database interactions
import { Schema, model, Types } from "mongoose";

// === مخطط نموذج الوظيفة (Job Schema) ===
// يُحدد هيكل بيانات الوظيفة في قاعدة البيانات
const jobSchema = new Schema(
  {
    // عنوان الوظيفة
    title: {
      type: String,
      required: true, // مطلوب
    },
    
    // وصف الوظيفة
    description: {
      type: String,
      required: true,
    },
    
    // الراتب
    salary: Number,
    
    // الموقع
    location: String,

    // === العلاقة مع نموذج الشركة ===
    company: {
      type: Types.ObjectId,
      ref: "Company", // referencia al modelo de Company
      required: true,
    },

    // === العلاقة مع المستخدم الذي أنشأ الوظيفة ===
    createdBy: {
      type: Types.ObjectId,
      ref: "User", // HR أو Owner
      required: true,
    },
  },
  { timestamps: true } // إضافة حقول createdAt و updatedAt تلقائيًا
);

// تصدير نموذج الوظيفة
export const JobModel = model("Job", jobSchema);
export default JobModel;
