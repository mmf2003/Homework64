import "dotenv/config";

import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import cookieParser from "cookie-parser";

// Configuration
import { sessionConfig } from "./config/session.js";

// Routes
import rootRoutes from "./routes/rootRoutes.js";
import usersRoutes from "./routes/usersRoutes.js";
import articlesRoutes from "./routes/articlesRoutes.js";
import themeRoutes from "./routes/themeRoutes.js";
import authRoutes from "./routes/authRoutes.js";

// Middleware
import { requestLogger } from "./middleware/requestLogger.js";
import { themeMiddleware } from "./middleware/themeMiddleware.js";

import { notFoundHandler, errorHandler } from "./middleware/errorHandler.js";

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");

// View engine configuration
app.set("view engine", "pug");
app.set("views", path.join(projectRoot, "views"));

// Static files
app.use(express.static(path.join(projectRoot, "public")));

// Request logger
app.use(requestLogger);

// Body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Cookie parser
app.use(cookieParser());

// Express Session
app.use(sessionConfig);

// Theme middleware
app.use(themeMiddleware);

// Temporary session test route
app.get("/session-test", (req, res) => {
    req.session.views = (req.session.views || 0) + 1;

    return res.json({
        message: "Express session is working",
        views: req.session.views,
    });
});

// Routes
app.use("/", rootRoutes);
app.use("/users", usersRoutes);
app.use("/articles", articlesRoutes);
app.use("/theme", themeRoutes);
app.use("/auth", authRoutes);

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
