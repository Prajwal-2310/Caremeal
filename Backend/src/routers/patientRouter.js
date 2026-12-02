
import { Router } from "express";
import { addPatient } from "../controllers/patientController.js";
import { verifyToken, authorizeRole } from "../middleware/authMiddleware.js";
import { getAllPatients } from "../controllers/patientController.js";
import { getPatientById } from "../controllers/patientController.js";
import { updatePatient } from "../controllers/patientController.js";
import { deletePatient } from "../controllers/patientController.js";

const patientRouter = Router();

patientRouter.post("/", verifyToken, authorizeRole("user"), addPatient);
patientRouter.get("/", verifyToken, authorizeRole("admin", "user"), getAllPatients);
patientRouter.get("/:id", verifyToken, authorizeRole("admin", "user"), getPatientById);
patientRouter.put("/:id" , verifyToken, authorizeRole("admin", "user"), updatePatient);
patientRouter.delete("/:id" , verifyToken, authorizeRole("admin", "user"), deletePatient);

export default patientRouter;
