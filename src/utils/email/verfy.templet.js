/**
 * قالب التحقق من البريد الإلكتروني (Email Verification Template)
 * يُنشئ قالب HTML لرسائل التحقق من البريد الإلكتروني
 * HTML template for email verification
 */

/**
 * دالة إنشاء قالب التحقق
 * تُنشئ قالب HTML يحتوي على رمز OTP
 * Generate HTML template with OTP code
 */
export const verifyEmail = ({ otp, title, facebookLink, instegram, twitterLink }) => {
    return `<!DOCTYPE html>
<html>
<head>
    <!-- استيراد أيقونات Font Awesome -->
    <link rel="stylesheet" href="https://stackpath.bootstrapcdn.com/font-awesome/4.7.0/css/font-awesome.min.css">
</head>
<style type="text/css">
/* أنماط CSS للرسالة */
body{background-color: #88BDBF;margin: 0px;}
</style>
<body style="margin:0px;"> 
    <!-- جدول التنسيق الرئيسي -->
    <table border="0" width="50%" style="margin:auto;padding:30px;background-color: #F3F3F3;border:1px solid #630E2B;">
        <tr>
            <td>
                <table border="0" width="100%">
                    <tr>
                        <td>
                            <!-- شعار الشركة -->
                            <h1>
                                <img width="100px" src="https://res.cloudinary.com/ddajommsw/image/upload/v1670702280/Group_35052_icaysu.png"/>
                            </h1>
                        </td>
                        <td>
                            <!-- رابط العرض في الموقع -->
                            <p style="text-align: right;">
                                <a href="http://localhost:4200/#/" target="_blank" style="text-decoration: none;">View In Website</a>
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
        <tr>
            <td>
                <!-- جدول محتوى الرسالة -->
                <table border="0" cellpadding="0" cellspacing="0" style="text-align:center;width:100%;background-color: #fff;">
                    <tr>
                        <!-- رأس الرسالة -->
                        <td style="background-color:#630E2B;height:100px;font-size:50px;color:#fff;">
                            <img width="50px" height="50px" src="https://res.cloudinary.com/ddajommsw/image/upload/v1670703716/Screenshot_1100_yne3vo.png">
                        </td>
                    </tr>
                    <tr>
                        <!-- عنوان الرسالة -->
                        <td>
                            <h1 style="padding-top:25px; color:#630E2B">${title}</h1>
                        </td>
                    </tr>
                    <tr>
                        <!-- ✅ هنا نضيف OTP -->
                        <td>
                            <!-- رسالة رمز OTP -->
                            <p style="font-size:20px; color:#000; margin:20px 0;">Your OTP Code: <b>${otp}</b></p>
                        </td>
                    </tr>
                    <tr>
                        <!-- عرض رمز OTP -->
                        <td>
                            <p style="margin:10px 0px 30px 0px;border-radius:4px;padding:10px 20px;border: 0;color:#fff;background-color:#630E2B;">${otp}</p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
        <tr>
            <td>
                <!-- جدول وسائل التواصل الاجتماعي -->
                <table border="0" width="100%" style="border-radius: 5px;text-align: center;">
                    <tr>
                        <td>
                            <!-- عنوان التواصل -->
                            <h3 style="margin-top:10px; color:#000">Stay in touch</h3>
                        </td>
                    </tr>
                    <tr>
                        <td>
                            <!-- روابط وسائل التواصل -->
                            <div style="margin-top:20px;">
                                <!-- رابط Facebook -->
                                <a href="${facebookLink}">
                                    <img src="https://res.cloudinary.com/ddajommsw/image/upload/v1670703402/Group35062_erj5dx.png" width="50px" />
                                </a>
                                <!-- رابط Instagram -->
                                <a href="${instegram}">
                                    <img src="https://res.cloudinary.com/ddajommsw/image/upload/v1670703402/Group35063_zottpo.png" width="50px" />
                                </a>
                                <!-- رابط Twitter -->
                                <a href="${twitterLink}">
                                    <img src="https://res.cloudinary.com/ddajommsw/image/upload/v1670703402/Group_35064_i8qtfd.png" width="50px" />
                                </a>
                            </div>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>`;
};
