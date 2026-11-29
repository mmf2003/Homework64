import { Router } from "express";

import {
    getArticles,
    createArticle,
    getArticleById,
    updateArticle,
    deleteArticle,
} from "../controllers/articlesController.js";

import { requireAuth, requireRole } from "../middleware/authMiddleware.js";

import { validateArticleId } from "../middleware/checkArticleAccess.js";

const router = Router();

// Public HTML pages.
router.get("/", getArticles);

router.get("/:articleId", validateArticleId, getArticleById);

// Protected modification routes.
router.post("/", requireAuth, requireRole("admin"), createArticle);

router.put(
    "/:articleId",
    requireAuth,
    requireRole("admin"),
    validateArticleId,
    updateArticle,
);

router.delete(
    "/:articleId",
    requireAuth,
    requireRole("admin"),
    validateArticleId,
    deleteArticle,
);

export default router;
