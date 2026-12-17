import bcrypt from "bcryptjs";
import type { RequestHandler } from "express";
import jwt, { type SignOptions } from "jsonwebtoken";
import { User } from "../models/user.model.js";
import { getJwtSecret } from "../config/env.js";
import { AppError } from "../utils/app-error.js";
import { seedMockDataForUser } from "../services/mock-seed.service.js";

type UserRole = "admin" | "member";

function issueToken(user: { id: string; role: UserRole }): string {
  const options: SignOptions = {
    algorithm: "HS256",
    subject: user.id,
    expiresIn: (process.env.JWT_EXPIRES_IN ?? "1d") as SignOptions["expiresIn"],
  };
  return jwt.sign({ role: user.role }, getJwtSecret(), options);
}

function publicUser(user: { id?: string; _id: { toString(): string }; name: string; email: string; role: UserRole }) {
  return { id: user.id ?? user._id.toString(), name: user.name, email: user.email, role: user.role };
}

export const register: RequestHandler = async (request, response) => {
  const { name, email, password } = request.body as { name: string; email: string; password: string };
  const existingUser = await User.findOne({ email }).lean();
  if (existingUser) {
    throw new AppError("An account with this email already exists", 409);
  }

  const user = new User({ name, email, passwordHash: await bcrypt.hash(password, 12) });
  await user.save();
  await seedMockDataForUser(user.id);
  const userView = publicUser(user);
  response.status(201).json({ data: { user: userView, token: issueToken(userView) } });
};

export const login: RequestHandler = async (request, response) => {
  const { email, password } = request.body as { email: string; password: string };
  const user = await User.findOne({ email }).select("+passwordHash");
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new AppError("Email or password is incorrect", 401);
  }

  const userView = publicUser(user);
  response.json({ data: { user: userView, token: issueToken(userView) } });
};

export const profile: RequestHandler = async (_request, response) => {
  const { userId } = response.locals.auth as { userId: string };
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError("User account no longer exists", 401);
  }
  response.json({ data: { user: publicUser(user) } });
};
