import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { errorHandler } from "../presentation/middleware/errorHandler";

export async function createApp() {
  const app = express();

  app.use(cors({ origin: "http://localhost:4200", credentials: true }));
  app.use(helmet());
  app.use(morgan("dev"));
  app.use(express.json());

  // Routes will be registered here via router

  app.use(errorHandler);

  return app;
}
