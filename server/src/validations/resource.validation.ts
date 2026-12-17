import { body, param } from "express-validator";

const providers = ["AWS", "Azure", "Google Cloud"];
const resourceTypes = ["Virtual Machine", "Database", "Storage", "Kubernetes Cluster", "Load Balancer", "Container", "Serverless Function"];

const requiredResourceFields = [
  body("resourceName").isString().withMessage("Resource name is required").bail().trim().isLength({ min: 2, max: 120 }),
  body("provider").isIn(providers).withMessage("Unsupported cloud provider"),
  body("type").isIn(resourceTypes).withMessage("Unsupported resource type"),
  body("region").isString().withMessage("Region is required").bail().trim().isLength({ min: 1, max: 80 }),
  body("monthlyCost").isFloat({ min: 0 }).withMessage("Monthly cost must be zero or more").toFloat(),
  body("cpuUsage").isFloat({ min: 0, max: 100 }).withMessage("CPU usage must be between 0 and 100").toFloat(),
  body("memoryUsage").isFloat({ min: 0, max: 100 }).withMessage("Memory usage must be between 0 and 100").toFloat(),
  body("lastActive").isISO8601().withMessage("Last active must be a valid date").toDate(),
];

export const resourceIdValidation = [param("id").isMongoId().withMessage("Invalid resource id")];
export const createResourceValidation = requiredResourceFields;
export const updateResourceValidation = [
  body("resourceName").optional().isString().trim().isLength({ min: 2, max: 120 }),
  body("provider").optional().isIn(providers),
  body("type").optional().isIn(resourceTypes),
  body("region").optional().isString().trim().isLength({ min: 1, max: 80 }),
  body("monthlyCost").optional().isFloat({ min: 0 }).toFloat(),
  body("cpuUsage").optional().isFloat({ min: 0, max: 100 }).toFloat(),
  body("memoryUsage").optional().isFloat({ min: 0, max: 100 }).toFloat(),
  body("lastActive").optional().isISO8601().toDate(),
];
