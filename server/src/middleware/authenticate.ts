import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { getJwtSecret } from "../config/env.js";
import { AppError } from "../utils/app-error.js";

export const authenticate: RequestHandler = (request, response, next) => {
  const [scheme, token, ...extra] = (request.get("authorization") ?? "").split(" ");
  if (scheme !== "Bearer" || !token || extra.length > 0) {
    next(new AppError("Authentication required", 401));
    return;
  }

  const secret = getJwtSecret();
  try {
    const claims = jwt.verify(token, secret, { algorithms: ["HS256"] });
    if (
      typeof claims === "string" ||
      typeof claims.sub !== "string" ||
      !["admin", "member"].includes(String(claims.role))
    ) {
      throw new AppError("Invalid authentication token", 401);
    }

    response.locals.auth = { userId: claims.sub, role: claims.role as "admin" | "member" };
    next();
  } catch {
    next(new AppError("Invalid or expired authentication token", 401));
  }
};
