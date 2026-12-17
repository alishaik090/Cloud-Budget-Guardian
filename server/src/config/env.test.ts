import { afterEach, describe, expect, it, vi } from "vitest";
import { getJwtSecret, validateEnvironment } from "./env.js";

describe("runtime configuration", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("requires a long JWT secret", () => {
    vi.stubEnv("JWT_SECRET", "short");
    expect(() => getJwtSecret()).toThrow(/at least 32 characters/);
  });

  it("requires a database URI and rejects demo seeding in production", () => {
    vi.stubEnv("JWT_SECRET", "test-jwt-secret-with-at-least-thirty-two-characters");
    vi.stubEnv("MONGODB_URI", "");
    expect(() => validateEnvironment()).toThrow(/MONGODB_URI must be set/);

    vi.stubEnv("MONGODB_URI", "mongodb://localhost/test");
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("SEED_DEMO_DATA", "true");
    expect(() => validateEnvironment()).toThrow(/disabled in production/);
  });
});
