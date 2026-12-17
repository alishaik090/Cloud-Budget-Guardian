import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import request from "supertest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { app } from "../app.js";
import { User } from "../models/user.model.js";
import { authRateLimit } from "./auth.routes.js";

const secret = "test-jwt-secret-with-at-least-thirty-two-characters";

describe("authentication routes", () => {
  beforeEach(() => vi.stubEnv("JWT_SECRET", secret));
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it("rejects weak passwords before account creation", async () => {
    const response = await request(app).post("/api/auth/register").send({
      name: "Riley Cloud",
      email: "riley@example.com",
      password: "weak",
    });

    expect(response.status).toBe(400);
    expect(response.body.error.message).toBe("Request validation failed");
    expect(response.body.error.details).toEqual(expect.arrayContaining([
      expect.objectContaining({ field: "password" }),
    ]));
  });

  it("requires a bearer token for the profile endpoint", async () => {
    const response = await request(app).get("/api/auth/profile");

    expect(response.status).toBe(401);
    expect(response.body.error.message).toBe("Authentication required");
  });

  it("hashes new passwords and returns a signed token without returning the hash", async () => {
    let createdPasswordHash = "";
    vi.spyOn(User, "findOne").mockReturnValue({ lean: () => Promise.resolve(null) } as never);
    vi.spyOn(User.prototype, "save").mockImplementation(async function (this: InstanceType<typeof User>) {
      createdPasswordHash = this.passwordHash;
      return this;
    });

    const response = await request(app).post("/api/auth/register").send({
      name: "Riley Cloud",
      email: "riley@example.com",
      password: "StrongPass9",
    });

    expect(response.status).toBe(201);
    expect(response.body.data.user).toMatchObject({ name: "Riley Cloud", email: "riley@example.com", role: "member" });
    expect(response.body.data.user).not.toHaveProperty("passwordHash");
    expect(jwt.verify(response.body.data.token, secret)).toMatchObject({ role: "member" });
    expect(createdPasswordHash).not.toBe("StrongPass9");
    expect(await bcrypt.compare("StrongPass9", createdPasswordHash)).toBe(true);
  });

  it("limits login and registration to ten requests per fifteen minutes", async () => {
    const key = "127.0.0.1";
    await authRateLimit.resetKey(key);

    try {
      for (let attempt = 0; attempt < 10; attempt += 1) {
        const response = await request(app).post("/api/auth/login").send({});
        expect(response.status).toBe(400);
      }

      const response = await request(app).post("/api/auth/register").send({});
      expect(response.status).toBe(429);
    } finally {
      await authRateLimit.resetKey(key);
    }
  });
});
