
import { Router } from "express";
import { createTaskController, getMyAssignedTasks, updateTaskStatus, getCompanyEmployees } from "./task.service.js";
import { authentication } from "../../middleware/authecation.middleware.js";

const taskRouter = Router();

taskRouter.post("/", authentication, createTaskController);
taskRouter.get("/", authentication, getMyAssignedTasks);
taskRouter.patch("/:taskId", authentication, updateTaskStatus);
taskRouter.get("/company/:companyId/employees", authentication, getCompanyEmployees);

export default taskRouter;
