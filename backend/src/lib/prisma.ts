import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../generated/prisma/client";
import fs from "node:fs";

import "dotenv/config";
import path from "path";
const adapter = new PrismaMariaDb({
  host: process.env.DATABASE_HOST!,
  user: process.env.DATABASE_USER!,
  password: process.env.DATABASE_PASSWORD!,
  database: process.env.DATABASE_NAME!,
  port: Number(process.env.DATABASE_PORT)!,
  connectionLimit: 5,
  ssl: {
    cert: fs.readFileSync(
      path.resolve(process.cwd(), "certs/sql-db.pem"),
      "utf8",
    ),
    rejectUnauthorized: true,
  },
});

const prisma = new PrismaClient({ adapter });
export { prisma };
