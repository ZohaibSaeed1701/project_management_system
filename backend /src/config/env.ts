import dotenv from "dotenv";

dotenv.config();

const jwtExpiresRaw = process.env.JWT_EXPIRES_IN || "1d";
const jwtExpiresIn: string | number = /^\d+$/.test(jwtExpiresRaw)
  ? Number(jwtExpiresRaw)
  : jwtExpiresRaw;

export const env = {
  port: process.env.PORT || "5000",
  mongoUri:
    process.env.MONGO_URI || "mongodb://127.0.0.1:27017/project_mgmt_dev",
  jwtSecret: process.env.JWT_SECRET || "change_me",
  jwtExpiresIn,
};

