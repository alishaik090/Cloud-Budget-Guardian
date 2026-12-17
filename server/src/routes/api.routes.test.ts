import jwt from "jsonwebtoken";
import request from "supertest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { app } from "../app.js";
import { Types } from "mongoose";
import { Resource } from "../models/resource.model.js";

const secret = "test-jwt-secret-with-at-least-thirty-two-characters";
const ownerId = new Types.ObjectId().toString();
const token = jwt.sign({ role: "member" }, secret, { subject: ownerId });

describe("protected cloud governance routes", () => {
  beforeEach(() => vi.stubEnv("JWT_SECRET", secret));
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it("requires authentication on every cloud data endpoint", async () => {
    const responses = await Promise.all([
      request(app).get("/api/resources"),
      request(app).get("/api/budgets"),
      request(app).get("/api/alerts"),
      request(app).get("/api/recommendations"),
      request(app).get("/api/dashboard"),
    ]);

    expect(responses.map((response) => response.status)).toEqual([401, 401, 401, 401, 401]);
  });

  it("validates resource and budget inputs before persistence", async () => {
    const resourceResponse = await request(app)
      .post("/api/resources")
      .set("Authorization", `Bearer ${token}`)
      .send({ resourceName: "x", provider: "unknown", monthlyCost: -5 });
    const budgetResponse = await request(app)
      .post("/api/budgets")
      .set("Authorization", `Bearer ${token}`)
      .send({ month: "December", budgetLimit: 0 });

    expect(resourceResponse.status).toBe(400);
    expect(resourceResponse.body.error.details.length).toBeGreaterThan(0);
    expect(budgetResponse.status).toBe(400);
    expect(budgetResponse.body.error.details.length).toBeGreaterThan(0);
  });

  it("rejects malformed resource and alert identifiers before database lookup", async () => {
    const resourceResponse = await request(app).get("/api/resources/not-an-id").set("Authorization", `Bearer ${token}`);
    const alertResponse = await request(app)
      .patch("/api/alerts/not-an-id")
      .set("Authorization", `Bearer ${token}`)
      .send({ resolved: true });

    expect(resourceResponse.status).toBe(400);
    expect(alertResponse.status).toBe(400);
  });

  it("scopes resource detail lookups to the authenticated owner", async () => {
    const resourceId = new Types.ObjectId().toString();
    const findOne = vi.spyOn(Resource, "findOne").mockReturnValue({ lean: () => Promise.resolve(null) } as never);

    const response = await request(app).get(`/api/resources/${resourceId}`).set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(404);
    expect(findOne).toHaveBeenCalledWith({ _id: resourceId, createdBy: ownerId });
  });
});
