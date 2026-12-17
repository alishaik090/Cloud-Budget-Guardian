export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET must be set to a random value of at least 32 characters.");
  }
  return secret;
}

export function validateEnvironment(): void {
  getJwtSecret();
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI must be set before starting the API.");
  }
  if (process.env.NODE_ENV === "production" && process.env.SEED_DEMO_DATA === "true") {
    throw new Error("SEED_DEMO_DATA must be disabled in production.");
  }
}
