import { body } from "express-validator";

export const registerValidation = [
  body("name").isString().withMessage("Name is required").bail().trim().isLength({ min: 2, max: 80 }),
  body("email").isEmail().withMessage("A valid email is required").bail().normalizeEmail(),
  body("password")
    .isString()
    .withMessage("Password is required")
    .bail()
    .isLength({ min: 8, max: 128 })
    .withMessage("Password must be between 8 and 128 characters")
    .matches(/[a-z]/)
    .withMessage("Password must include a lowercase letter")
    .matches(/[A-Z]/)
    .withMessage("Password must include an uppercase letter")
    .matches(/[0-9]/)
    .withMessage("Password must include a number"),
];

export const loginValidation = [
  body("email").isEmail().withMessage("A valid email is required").bail().normalizeEmail(),
  body("password").isString().withMessage("Password is required").bail().isLength({ min: 1, max: 128 }),
];
