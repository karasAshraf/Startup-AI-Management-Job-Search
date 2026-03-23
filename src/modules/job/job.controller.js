import { Router } from "express";
import { createJobService } from "../job/job.service.js";
import { authentication } from "../../middleware/authecation.middleware.js";
import { authorization } from "../../middleware/authorization.js";
import { ROLES } from "../../utils/roles.js";
import JobModel from "../../DB/model/Jop.Model.js";

const router = Router();

router.post(
  "/company/:companyId/job/create",
  authentication,
  authorization([ROLES.COMPANYOWNER, ROLES.HR]),
  createJobService
);

router.get("/", async (req, res) => {
  try {
    console.log("Fetching jobs...");
    let jobs = await JobModel.find().populate("company");
    console.log("Jobs found:", jobs.length);
    res.status(200).json({ jobs });
  } catch (error) {
    console.error("Detailed error fetching jobs:", {
      message: error.message,
      stack: error.stack,
      name: error.name
    });
    res.status(500).json({ 
      error: error.message,
      name: error.name 
    });
  }
});

router.get("/my", authentication, authorization([ROLES.COMPANYOWNER, ROLES.HR, ROLES.USER]), async (req, res) => {
  try {
    console.log('Fetching my jobs for user:', req.user._id);
    const jobs = await JobModel.find({ createdBy: req.user._id }).populate("company");
    console.log('Found my jobs:', jobs.length);
    res.status(200).json({ jobs });
  } catch (error) {
    console.error('Error in /job/my:', error);
    res.status(500).json({ error: error.message });
  }
});

router.delete(
  "/:jobId",
  authentication,
  authorization([ROLES.COMPANYOWNER, ROLES.HR]),
  async (req, res, next) => {
    try {
      console.log('Deleting job:', req.params.jobId);
      const job = await JobModel.findById(req.params.jobId);
      
      if (!job) {
        return res.status(404).json({ message: "Job not found" });
      }
      
      // Check if user is authorized to delete this job
      if (job.createdBy.toString() !== req.user._id.toString() && req.user.role !== ROLES.HR) {
        return res.status(403).json({ message: "Not authorized to delete this job" });
      }
      
      await JobModel.findByIdAndDelete(req.params.jobId);
      console.log('Job deleted:', req.params.jobId);
      res.status(200).json({ message: "Job deleted successfully" });
    } catch (error) {
      console.error('Error deleting job:', error);
      next(error);
    }
  }
);




export default router;
