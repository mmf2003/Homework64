import "dotenv/config";

import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import cookieParser from "cookie-parser";

import rootRoutes from "./routes/rootRoutes.js";
import usersRoutes from "./routes/usersRoutes.js";
import articlesRoutes from "./routes/articlesRoutes.js";
import themeRoutes from "./routes/themeRoutes.js";
import authRoutes from "./routes/authRoutes.js";

import { requestLogger } from "./middleware/requestLogger.js";
import { sessionMiddleware } from "./middleware/sessionMiddleware.js";
import { themeMiddleware } from "./middleware/themeMiddleware.js";
import { authMiddleware } from "./middleware/authMiddleware.js";

import { notFoundHandler, errorHandler } from "./middleware/errorHandler.js";

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");

// Template engines.
app.set("view engine", "pug");
app.set("views", path.join(projectRoot, "views"));

// Static files.
app.use(express.static(path.join(projectRoot, "public")));

// Global middleware.
app.use(requestLogger);
app.use(cookieParser());
app.use(sessionMiddleware);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Theme and authentication.
app.use(themeMiddleware);
app.use(authMiddleware);

// Routes.
app.use("/", rootRoutes);
app.use("/users", usersRoutes);
app.use("/articles", articlesRoutes);
app.use("/theme", themeRoutes);
app.use("/auth", authRoutes);

// Error handling.
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
