// company.controller.ts
import { Router } from "express";
import { authentication } from "../../middleware/authecation.middleware.js";
import { authorization } from "../../middleware/authorization.js";
import { ROLES } from "../../utils/roles.js"; // أو المكان اللي مخزن فيه الـ ROLES
import { applyJobController, reviewApplicationController, getApplicantsController, applicationActionController } from "./jobAPPlicationservice.js"
const router = Router();


router.post(
  "/jobs/application-action",
  authentication,
  authorization([ROLES.HR, ROLES.COMPANYOWNER]),
  applicationActionController
);


router.post(
  "/jobs/:jobId/apply",
  authentication,
  authorization([ROLES.USER, ROLES.COMPANYOWNER, ROLES.HR]),
  applyJobController
);


router.patch(
  "/applications/:id/review",
  authentication,
  authorization([ROLES.HR, ROLES.COMPANYOWNER]),
  reviewApplicationController
);


router.get(
  "/job/:jobId/applications",
  authentication,
  authorization([ROLES.HR, ROLES.COMPANYOWNER, ROLES.USER]),
  getApplicantsController
);

router.delete(
  "/applications/:applicationId",
  authentication,
  authorization([ROLES.HR, ROLES.COMPANYOWNER]),
  async (req, res, next) => {
    try {
      const { deleteApplicationController } = await import("./jobAPPlicationservice.js");
      await deleteApplicationController(req, res, next);
    } catch (err) { next(err); }
  }
);


export default router;
