// وحدات التحكم الخاصة بالمستخدمين
// User controllers

/**
 * دالة عرض الملف الشخصي
 * Get user profile - retrieves the authenticated user's profile
 */
export const profile = async (req, res) => {
  try {
    // استرجاع بيانات المستخدم من الطلب
    // User data extracted from authentication middleware
    const user = req.user;
    
    // إرسال استجابة بنجاح مع بيانات الملف الشخصي
    res.status(200).json({ message: "User profile", user });
  } catch (error) {
    // إرسال استجابة خطأ في حالة حدوث استثناء
    res.status(400).json({ message: error.message });
  }
};
