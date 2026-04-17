
import { JobApplicationModel } from "../../DB/model/JobApplication.js";
import { JobModel } from "../../DB/model/Jop.Model.js";
import { UserModel } from "../../DB/model/User.model.js";
import { CompanyModel } from "../../DB/model/CompanyModel.js";
import { sendEmail } from "../../utils/email/sendEmail.js";

const getEmailTemplate = (name, jobTitle, isAccepted) => {
  const primaryColor = isAccepted ? "#10b981" : "#ef233c";
  const statusIcon = isAccepted ? "✅" : "❌";
  const headerText = isAccepted ? "Application Accepted" : "Application Update";
  const headerTextAr = isAccepted ? "تم قبول طلبك" : "تحديث بخصوص طلبك";

  const mainMessageEn = isAccepted
    ? `Congratulations! Your application for ${jobTitle} has been accepted. We will contact you soon.`
    : `Thank you for your interest. Unfortunately, we have decided to move forward with other candidates.`;

  const mainMessageAr = isAccepted
    ? `تهانينا! يسعدنا إبلاغك بأنه تم <strong>قبولك</strong> في وظيفة <strong>${jobTitle}</strong>.`
    : `نشكرك على اهتمامك بوظيفة <strong>${jobTitle}</strong>. نأسف لإبلاغك بأنه تم اختيار مرشحين آخرين هذه المرة، ونتمنى لك التوفيق.`;

  const footerEn = isAccepted ? "Our team will contact you shortly with the next steps." : "We wish you the best of luck in your career search.";
  const footerAr = isAccepted ? "سيتواصل معك فريقنا قريباً لتحديد الخطوات القادمة." : "نتمنى لك كل التوفيق في مسيرتك المهنية.";

  // Final filtered name
  const safeName = name && name !== 'undefined' && name !== 'undefined undefined' ? name : 'Candidate';

  return `
    <div dir="auto" style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden; background-color: #ffffff; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">
        <div style="background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%); padding: 30px; text-align: center; color: white;">
            <div style="font-size: 40px; margin-bottom: 10px;">${statusIcon}</div>
            <h1 style="margin: 0; font-size: 24px; letter-spacing: 1px;">StartUp <span style="color: #10b981;">AI</span></h1>
            <p style="margin: 10px 0 0; opacity: 0.8; font-size: 14px;">${headerText} | ${headerTextAr}</p>
        </div>
        
        <div style="padding: 40px 30px; line-height: 1.8; color: #334155;">
            <h2 style="margin-top: 0; color: #0f172a; font-size: 20px;">Hi ${safeName},</h2>
            
            <p style="font-size: 16px;">${mainMessageEn}</p>
            <p style="font-size: 16px; direction: rtl; text-align: right;">${mainMessageAr}</p>
            
            <div style="margin: 30px 0; padding: 20px; background-color: #f8fafc; border-radius: 12px; border-left: 4px solid ${primaryColor};">
                <p style="margin: 0; font-weight: 600; color: #475569;">Job Role: <span style="color: #0f172a;">${jobTitle}</span></p>
            </div>
            
            <p style="font-size: 15px; color: #64748b;">${footerEn}</p>
            <p style="font-size: 15px; color: #64748b; direction: rtl; text-align: right;">${footerAr}</p>
            
            <div style="margin-top: 30px; text-align: center;">
                <a href="#" style="background-color: ${primaryColor}; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: 600; display: inline-block;">View Application Status</a>
            </div>
        </div>
        
        <div style="background-color: #f1f5f9; padding: 20px; text-align: center; font-size: 12px; color: #94a3b8;">
            <p style="margin: 0;">&copy; 2026 StartUp AI - Empowering Future Founders</p>
            <p style="margin: 5px 0 0;">MIS King College Project</p>
        </div>
    </div>
  `;
};

export const applyJobController = async (req, res, next) => {
  try {
    const { jobId } = req.params;
    const userId = req.user._id;

    // Check if job exists
    const job = await JobModel.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    const application = await JobApplicationModel.create({
      job: jobId,
      user: userId,
      ...req.body, // cv - coverLetter
    });

    return res.status(201).json({
      message: "Applied successfully",
      data: application,
    });
  } catch (error) {
    next(error);
  }
};


export const reviewApplicationController = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // accepted | rejected

    if (!["accepted", "rejected"].includes(status)) {
      return res.status(400).json({ message: "Invalid status update" });
    }

    const application = await JobApplicationModel
      .findById(id)
      .populate("user", "email firstName lastName role employerCompany")
      .populate("job", "title company createdBy");

    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    // === Strict RBAC: Only company OWNER or the HR who created the job ===
    if (!application.job) {
      return res.status(404).json({ message: "Job associated with this application not found (it might have been deleted)." });
    }

    const company = await CompanyModel.findById(application.job.company);
    if (!company) {
      return res.status(404).json({ message: "Company not found" });
    }

    const userId = req.user._id.toString();
    const isCompanyOwner = company.createdBy.toString() === userId;
    const isJobCreator = application.job.createdBy?.toString() === userId;

    if (!isCompanyOwner && !isJobCreator) {
      return res.status(403).json({ message: "Not authorized — only the company owner or the HR who posted this job can review applications" });
    }

    application.status = status;
    await application.save();

    // Role transition logic for accepted applications
    if (status === "accepted") {
      const user = await UserModel.findById(application.user._id);
      
      // Idempotency check: only update if user is still "user"
      if (user.role === "user") {
        user.role = "employee";
        user.employerCompany = application.job.company;
        await user.save();
      } else if (user.role === "employee" && user.employerCompany && user.employerCompany.toString() !== application.job.company.toString()) {
        // User already employed elsewhere - flag this
        return res.status(409).json({ 
          message: "User already employed at another company", 
          data: application 
        });
      }
      // If user is already employee at this company, continue without role change
    }

    // 📧 Email content
    const emailSubject = status === "accepted" ? "🎉 Application Accepted" : "❌ Regarding your Application";

    const candidateName = (application.user.firstName && application.user.firstName !== 'undefined')
      ? `${application.user.firstName} ${application.user.lastName !== 'undefined' ? application.user.lastName : ''}`.trim()
      : (application.user.username && application.user.username !== 'undefined' && application.user.username !== 'undefined undefined' ? application.user.username : 'Candidate');

    await sendEmail({
      to: application.user.email,
      subject: emailSubject,
      html: getEmailTemplate(candidateName, application.job.title, status === "accepted"),
    });

    return res.json({
      message: `Application ${status} successfully`,
      data: application,
    });
  } catch (error) {
    next(error);
  }
};


export const getJobApplications = async (jobId) => {
  const applications = await JobApplicationModel
    .find({ job: jobId })
    .populate("user", "firstName lastName email phone skills")
    .sort({ createdAt: -1 });

  return applications;
};

export const deleteApplicationController = async (req, res, next) => {
  try {
    const { applicationId } = req.params;

    const application = await JobApplicationModel
      .findById(applicationId)
      .populate("user", "email firstName lastName")
      .populate("job", "title");

    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    // 📧 Send "Rejection/Closed" email before deletion
    const candidateName = (application.user.firstName && application.user.firstName !== 'undefined')
      ? `${application.user.firstName} ${application.user.lastName !== 'undefined' ? application.user.lastName : ''}`.trim()
      : "Candidate";

    try {
      await sendEmail({
        to: application.user.email,
        subject: "Regarding your Application Update",
        html: getEmailTemplate(candidateName, application.job.title, false), // false = rejected
      });
    } catch (emailErr) {
      console.error('Failed to send email during deletion:', emailErr);
      // Continue anyway or handle error? Usually, we continue if the record deletion is the primary goal.
    }

    await JobApplicationModel.findByIdAndDelete(applicationId);

    return res.json({
      message: "Application deleted and candidate notified.",
    });
  } catch (error) {
    next(error);
  }
};

export const getApplicantsController = async (req, res, next) => {
  try {
    const { jobId } = req.params;
    console.log('Fetching applicants for jobId:', jobId);
    const applications = await getJobApplications(jobId);
    console.log('Found applicants count:', applications.length);
    return res.status(200).json({ message: "Applications fetched successfully", data: applications });
  } catch (error) {
    console.error('Error in getApplicantsController:', error);
    next(error);
  }
};

export const applicationActionController = async (req, res, next) => {
  try {
    let { applicationId, status } = req.body;

    // 1. Validation: Ensure status is lowercase 'accepted' or 'rejected'
    if (!status || typeof status !== 'string') {
        return res.status(400).json({ message: "Status is required" });
    }
    
    status = status.toLowerCase();
    if (!["accepted", "rejected"].includes(status)) {
      return res.status(400).json({ message: "Invalid status. Must be 'accepted' or 'rejected'." });
    }

    if (!applicationId) {
        return res.status(400).json({ message: "Application ID is required" });
    }

    // 2. Fetch the application
    const application = await JobApplicationModel.findById(applicationId)
      .populate("user", "email firstName")
      .populate("job", "title");

    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    // 3. Status Update: Update MongoDB record status FIRST
    const oldStatus = application.status;
    application.status = status;
    await application.save();

    // 4. Email Trigger: Only if DB update was successful
    if (!application.job || !application.user) {
        return res.status(200).json({
            message: `Application ${status}, but notification email could not be sent because job or candidate data is missing.`,
            data: application
        });
    }

    const jobTitle = application.job.title;
    const email = application.user.email;
    const subject = status === "accepted" ? "🎉 Application Accepted" : "Regarding your Application";
    const emailContent = status === "accepted" 
        ? `Congratulations! Your application for ${jobTitle} has been accepted.` 
        : "Thank you for your interest. Unfortunately, we have decided to move forward with other candidates.";

    try {
        await sendEmail({
            to: email,
            subject: subject,
            text: emailContent,
            html: `<div style="font-family: Arial, sans-serif; padding: 20px; color: #333; line-height: 1.6; border: 1px solid #eee; border-radius: 10px;">
                    <h2 style="color: ${status === 'accepted' ? '#10b981' : '#ef233c'};">${subject}</h2>
                    <p>Hi ${application.user.firstName || 'Candidate'},</p>
                    <p>${emailContent}</p>
                    <br/>
                    <p>Best regards,</p>
                    <p><strong>StartUp AI Platform</strong></p>
                  </div>`
        });
    } catch (emailError) {
        console.error("📧 [EMAIL ERROR] Failed to send email:", emailError);
        
        // 5. Error Handling: Rollback DB status if email fails
        application.status = oldStatus;
        await application.save();
        
        return res.status(500).json({ 
            message: "Failed to send notification email. Status has not been changed.",
            error: emailError.message 
        });
    }

    // 6. Final Handshake: Return success
    return res.status(200).json({
      message: `Success! Application has been ${status} and the candidate notified.`,
      data: application
    });
  } catch (error) {
    console.error("❌ [BACKEND ERROR] Application Action Error:", error);
    next(error);
  }
};

