// استيراد مكتبة Mongoose للتعامل مع قاعدة البيانات
// Import Mongoose library for database interactions
import mongoose from "mongoose";
const { Schema, model, models } = mongoose;

// === مخطط نموذج الشركة (Company Schema) ===
// يُحدد هيكل بيانات الشركة في قاعدة البيانات
const CompanySchema = new Schema({
    // اسم الشركة
    name: { type: String, required: true }, // مطلوب
    
    // وصف الشركة
    description: { type: String, required: true },
    
    // مجال العمل
    industry: { type: String },
    
    // العنوان
    address: { type: String },
    
    // البريد الإلكتروني للشركة
    companyEmail: { type: String },
    
    // المستخدم الذي أنشأ الشركة
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    
    // قائمة الموارد البشرية في الشركة
    HRs: [{ type: Schema.Types.ObjectId, ref: "User" }],
    
    // حالة الموافقة من الأدمن
    approvedByAdmin: { type: Boolean, default: false },
    
    // شعار الشركة
    logo: { type: String }, // أو { secure_url, public_id } لو رفع صورة
    
    // رأس المال الأولي
    initialCapital: { type: Number, default: 0 },
    
    // تقرير الذكاء الاصطناعي
    aiReport: { type: String }, // تخزين تحليل الذكاء الاصطناعي
}, { timestamps: true });

// ✅ Compound unique index: same user cannot have two companies with the same name.
//    Different users CAN share the same company name.
CompanySchema.index({ name: 1, createdBy: 1 }, { unique: true });

// تصدير نموذج الشركة
export const CompanyModel = models.Company || model("Company", CompanySchema);

export default CompanyModel;
