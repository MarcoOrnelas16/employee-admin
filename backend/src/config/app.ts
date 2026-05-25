import "reflect-metadata";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { env } from "./env";
import { errorHandler } from "../presentation/middleware/errorHandler";
import { AppDataSource } from "../infrastructure/persistence/dataSource";
import { container } from "tsyringe";
import { registerDependencies } from "../infrastructure/di/container";

export async function createApp() {
  const app = express();

  app.use(cors({ origin: "http://localhost:4200", credentials: true }));
  app.use(helmet());
  app.use(morgan("dev"));
  app.use(express.json());

  await AppDataSource.initialize();
  registerDependencies();

  // Routes will be registered here via router

  app.use(errorHandler);

  return app;
}

if (require.main === module) {
  createApp().then((app) => {
    app.listen(env.PORT, () => {
      console.log(`Server running on port ${env.PORT}`);
    });
  });
}
