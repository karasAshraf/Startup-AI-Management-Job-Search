// استيراد مكتبة Mongoose للتعامل مع قاعدة البيانات
// Import Mongoose library for database interactions
import mongoose from "mongoose";
const { Schema, model } = mongoose;

// === مخطط نموذج المهمة (Task Schema) ===
// يُحدد هيكل بيانات المهمة في قاعدة البيانات
const TaskSchema = new Schema(
    {
        // اسم الموظف
        employeeName: {
            type: String,
            required: true, // مطلوب
        },
        
        // البريد الإلكتروني للموظف
        employeeEmail: {
            type: String,
            required: true,
            lowercase: true, // تحويل إلى حروف صغيرة
        },
        
        // اسم المهمة
        taskName: {
            type: String,
            required: true,
        },
        
        // اسم المشروع
        projectName: {
            type: String,
            default: "General Project" // القيمة الافتراضية
        },
        
        // المدة المتوقعة
        expectedDuration: {
            type: String,
            required: true,
        },
        
        // حالة المهمة
        status: {
            type: String,
            enum: ["Not Started", "In Progress", "Completed"], // القيم المسموحة
            default: "Not Started", // القيمة الافتراضية
        },
        
        // المستخدم الذي أسند المهمة
        assignedBy: {
            type: Schema.Types.ObjectId,
            ref: "User", // referencia al modelo de User
        },

        // المستخدم الذي أسندت إليه المهمة
        assignedTo: {
            type: Schema.Types.ObjectId,
            ref: "User", // referencia al modelo de User
            default: null,
        },

        // تاريخ الاستحقاق المحسوب
        dueDate: {
            type: Date,
            default: null,
        }
    },
    { timestamps: true } // إضافة حقول createdAt و updatedAt تلقائيًا
);

// تصدير نموذج المهمة
export const TaskModel = model("Task", TaskSchema);
