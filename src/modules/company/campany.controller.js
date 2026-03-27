import { Router } from "express";
import { createCompany, getCompanyById } from "../company/companyservice.js";
import { authentication } from "../../middleware/authecation.middleware.js";
import { authorization } from "../../middleware/authorization.js";
import { ROLES } from "../../utils/roles.js";
import { UserModel, RoleEnum } from "../../DB/model/User.model.js";
import { CompanyModel } from "../../DB/model/CompanyModel.js";

const router = Router();

router.post(
  "/Create",
  authentication,
  async (req, res, next) => {
    try {
      console.log('Creating company for user:', req.user._id, '| name:', req.body.name);

      // 1. Check for duplicate company name for this user
      const existing = await CompanyModel.findOne({
        name: req.body.name,
        createdBy: req.user._id
      });
      if (existing) {
        return res.status(409).json({
          message: `You already have a company named "${req.body.name}". Please choose a different name.`
        });
      }

      // 2. Create the company
      const company = await createCompany(req.user._id, req.body);

      // 3. Update user role to OWNER if they are currently a regular USER
      if (req.user.role === ROLES.USER) {
        await UserModel.findByIdAndUpdate(req.user._id, { role: RoleEnum.OWNER });
        console.log('User role updated to OWNER');
      }

      res.status(201).json({ message: "Company created successfully", company });
    } catch (error) {
      console.error('Error creating company:', error);
      // Handle MongoDB duplicate key error (global unique index)
      if (error.code === 11000) {
        return res.status(409).json({
          message: `A company named "${req.body.name}" already exists. Please choose a different name.`
        });
      }
      next(error);
    }
  }
);

router.get(
  "/my",
  authentication,
  async (req, res, next) => {
    try {
      console.log('Fetching companies for user:', req.user._id, 'Role:', req.user.role);
      const companies = await CompanyModel.find({ createdBy: req.user._id });
      console.log('Found companies:', companies.length);
      res.status(200).json({ companies });
    } catch (error) {
      console.error('Error in /company/my:', error);
      next(error);
    }
  }
);

router.get(
  "/:companyId",
  authentication,
  authorization([ROLES.USER, ROLES.COMPANYOWNER, ROLES.HR, ROLES.ADMIN]), // Added ADMIN role
  async (req, res, next) => {
    try {
      console.log('Fetching company by ID:', req.params.companyId);
      const company = await getCompanyById(req.params.companyId);
      if (!company) {
        console.log('Company not found');
        return res.status(404).json({ message: "Company not found" });
      }
      console.log('Company found:', company._id);
      res.status(200).json({ company });
    } catch (error) {
      console.error('Error in /company/:companyId:', error);
      next(error);
    }
  }
);

router.delete(
  "/:companyId",
  authentication,
  authorization([ROLES.COMPANYOWNER, ROLES.HR, ROLES.ADMIN]), // Added ADMIN role
  async (req, res, next) => {
    try {
      console.log('Deleting company:', req.params.companyId);
      const company = await CompanyModel.findById(req.params.companyId);
      
      if (!company) {
        return res.status(404).json({ message: "Company not found" });
      }
      
      // Check if user is authorized to delete this company
      if (company.createdBy.toString() !== req.user._id.toString() && req.user.role !== ROLES.ADMIN) {
        return res.status(403).json({ message: "Not authorized to delete this company" });
      }
      
      await CompanyModel.findByIdAndDelete(req.params.companyId);
      console.log('Company deleted:', req.params.companyId);
      res.status(200).json({ message: "Company deleted successfully" });
    } catch (error) {
      console.error('Error deleting company:', error);
      next(error);
    }
  }
);

export default router;

