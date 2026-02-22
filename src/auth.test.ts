import { describe, it, expect, beforeAll } from "vitest";
import { checkPasswordHash, hashPassword, makeJWT, validateJWT } from "./auth";
import jwt from "jsonwebtoken";

const secret = "WHAT-A-SECRET";
const userID = "02c8c88b-b3b3-4da2-a683-a4f93470b48f";

describe("Password Hashing", () => {
  const password1 = "correctPassword123!";
  const password2 = "anotherPassword456!";
  let hash1: string;
  let hash2: string;

  beforeAll(async () => {
    hash1 = await hashPassword(password1);
    hash2 = await hashPassword(password2);
  });

  it("should return true for the correct password", async () => {
    const result = await checkPasswordHash(password1, hash1);
    expect(result).toBe(true);
  });
});

// I actually had fun writing these lol

describe("JWT module", () => {
  it("should generate a JWT token and extract UserID", () => {
    const token = makeJWT(userID, 60, secret);

    expect(typeof token).toBe("string");
    const extracted = validateJWT(token, secret);
    expect(extracted).toEqual(userID);
  });

  it("should throw for invalid JWT", () => {
    const token = "WHAT-A-TOKEN";

    expect(() => validateJWT(token, secret))
      .toThrow("Invalid or Expired JWT");
  });

  it("should throw for token not including subject", () => {
    const token = jwt.sign({ foo: "chirpy" }, secret, { expiresIn: 60 });
    expect(() => validateJWT(token, secret))
      .toThrow("JWT payload missing subject (user ID)");
  });

  it("Expired JWT", () => {
    const token = makeJWT(userID, -10, secret);

    expect(() => validateJWT(token, secret))
      .toThrow("Invalid or Expired JWT");
  })
});
