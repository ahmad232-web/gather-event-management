import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import routes from "./routes.js";

const port = Number(process.env.PORT);
const databaseUrl = process.env.DATABASE_URL?.trim();

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use(["/api/v1", "/api"], routes);

app.use((error, request, response, next) => {
  const status = error.status || 500;
  if (status >= 500) console.error(error);

  response
    .status(status)
    .json({ error: status >= 500 ? "Something went wrong." : error.message });
});

try {
  await mongoose.connect(databaseUrl, { serverSelectionTimeoutMS: 5000 });
  app.listen(port, () => {
    console.log(`Gather API listening on http://localhost:${port}`);
  });
} catch (error) {
  console.error("Could not start the Gather API.", error);
  process.exitCode = 1;
}
