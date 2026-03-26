
import { TaskModel } from "../../DB/model/Task.model.js";
import { UserModel } from "../../DB/model/User.model.js";
import { sendEmail } from "../../utils/email/sendEmail.js";

const getTaskEmailTemplate = (employeeName, taskName, projectName, duration, managerName = "Project Manager", companyName = "StartUp AI", dueDate = null) => {
    const dueDateText = dueDate ? `Due Date: ${dueDate.toLocaleDateString()}` : '';
    
    return `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden; background-color: #ffffff;">
        <div style="background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%); padding: 30px; text-align: center; color: white;">
            <h1 style="margin: 0; font-size: 24px;">New Task Assigned 📋</h1>
            <p style="margin: 10px 0 0; opacity: 0.9;">Manager: ${managerName} • ${companyName}</p>
        </div>
        <div style="padding: 30px; line-height: 1.6; color: #334155;">
            <p style="font-size: 18px;">Hi <b>${employeeName}</b>,</p>
            <p>You have been assigned a new task. Here are the project details:</p>
            <div style="background-color: #f8fafc; padding: 20px; border-radius: 12px; border-left: 4px solid #4f46e5; margin: 20px 0;">
                <p style="margin: 5px 0;"><b>Company:</b> ${companyName}</p>
                <p style="margin: 5px 0;"><b>Project:</b> ${projectName}</p>
                <p style="margin: 5px 0;"><b>Task:</b> ${taskName}</p>
                <p style="margin: 5px 0;"><b>Expected Duration:</b> ${duration}</p>
                ${dueDateText ? `<p style="margin: 5px 0;"><b>Due Date:</b> ${dueDateText}</p>` : ''}
            </div>
            <p>Please update your progress via the system or reply to this email once started.</p>
            <div style="text-align: center; margin-top: 30px;">
                <a href="http://localhost:3000/employee-dashboard.html" style="background-color: #4f46e5; color: white; padding: 12px 25px; text-decoration: none; border-radius: 8px; font-weight: bold;">View Employee Dashboard</a>
            </div>
        </div>
        <div style="background-color: #f1f5f9; padding: 20px; text-align: center; font-size: 12px; color: #94a3b8;">
            <p>© 2026 StartUp AI Management - Built for Scale</p>
        </div>
    </div>
  `;
};

export const createTaskController = async (req, res, next) => {
    try {
        const { employeeName, employeeEmail, taskName, projectName, expectedDuration, assignedTo } = req.body;

        // Compute dueDate from expectedDuration if possible
        let dueDate = null;
        if (expectedDuration) {
            const durationMatch = expectedDuration.match(/(\d+)\s*(day|days|week|weeks)/i);
            if (durationMatch) {
                const quantity = parseInt(durationMatch[1]);
                const unit = durationMatch[2].toLowerCase();
                const daysToAdd = unit.includes('week') ? quantity * 7 : quantity;
                dueDate = new Date();
                dueDate.setDate(dueDate.getDate() + daysToAdd);
            }
        }

        // Get manager information
        const manager = await UserModel.findById(req.user._id).select("firstName lastName");
        const managerName = manager ? `${manager.firstName} ${manager.lastName}` : "Project Manager";

        // Get company information if assignedTo is provided
        let companyName = "StartUp AI";
        if (assignedTo) {
            const employee = await UserModel.findById(assignedTo).populate("employerCompany", "name");
            if (employee && employee.employerCompany) {
                companyName = employee.employerCompany.name;
            }
        }

        const newTask = await TaskModel.create({
            employeeName,
            employeeEmail,
            taskName,
            projectName,
            expectedDuration,
            dueDate,
            assignedBy: req.user._id,
            assignedTo: assignedTo || null
        });

        // Send the task email immediately with enhanced data
        await sendEmail({
            to: employeeEmail,
            subject: `New Assignment: ${taskName} for ${projectName}`,
            html: getTaskEmailTemplate(employeeName, taskName, projectName, expectedDuration, managerName, companyName, dueDate)
        });

        return res.status(201).json({ message: "Task assigned and email sent!", data: newTask });
    } catch (error) {
        next(error);
    }
};

export const getMyAssignedTasks = async (req, res, next) => {
    try {
        let tasks;
        
        // Role-based filtering
        if (req.user.role === "employee") {
            // Employees see tasks assigned TO them
            tasks = await TaskModel.find({ assignedTo: req.user._id }).sort({ createdAt: -1 });
        } else {
            // Owners/HR see tasks assigned BY them
            tasks = await TaskModel.find({ assignedBy: req.user._id }).sort({ createdAt: -1 });
        }
        
        return res.status(200).json({ data: tasks });
    } catch (error) {
        next(error);
    }
};

export const updateTaskStatus = async (req, res, next) => {
    try {
        const { taskId } = req.params;
        const { status } = req.body;
        
        let task;
        
        // Security check based on user role
        if (req.user.role === "employee") {
            // Employees can only update tasks assigned TO them
            task = await TaskModel.findOne({ _id: taskId, assignedTo: req.user._id });
            if (!task) {
                return res.status(403).json({ message: "You can only update your own assigned tasks" });
            }
        } else {
            // Owners/HR can update tasks they assigned
            task = await TaskModel.findOne({ _id: taskId, assignedBy: req.user._id });
            if (!task) {
                return res.status(403).json({ message: "You can only update tasks you assigned" });
            }
        }
        
        task.status = status;
        await task.save();
        
        return res.status(200).json({ message: "Status updated!", data: task });
    } catch (error) {
        next(error);
    }
}

export const getCompanyEmployees = async (req, res, next) => {
    try {
        const { companyId } = req.params;
        
        // Fetch all users who are employees of this company
        const employees = await UserModel.find({ 
            role: "employee", 
            employerCompany: companyId 
        }).select("firstName lastName email _id");
        
        return res.status(200).json({ data: employees });
    } catch (error) {
        next(error);
    }
}
