import { Router } from "express";

import {
    getArticles,
    getArticleById,
    createArticle,
    updateArticle,
    deleteArticle,
} from "../controllers/articlesController.js";

import { requireRole } from "../middleware/requireRole.js";

const router = Router();

// Public routes.
router.get("/", getArticles);
router.get("/:articleId", getArticleById);

// Administrator routes.
router.post("/", requireRole("admin"), createArticle);
router.put("/:articleId", requireRole("admin"), updateArticle);
router.delete("/:articleId", requireRole("admin"), deleteArticle);

export default router;
