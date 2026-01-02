import jwt, { Secret, SignOptions } from "jsonwebtoken";
import { env } from "../config/env";
import { Role } from "../types/roles";

interface JwtPayload {
  sub: string;
  role: Role;
}

export const signAccessToken = (userId: string, role: Role) => {
  const secret: Secret = env.jwtSecret;
  const options: SignOptions = { expiresIn: env.jwtExpiresIn };
  return jwt.sign({ sub: userId, role }, secret, options);
};

export const verifyToken = (token: string) => {
  const secret: Secret = env.jwtSecret;
  return jwt.verify(token, secret) as jwt.JwtPayload & JwtPayload;
};

