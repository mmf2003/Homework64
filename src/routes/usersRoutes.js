import { Router } from "express";

import {
    getUsers,
    createUser,
    getUserById,
    updateUser,
    deleteUser,
} from "../controllers/usersController.js";

import { requireAuth, requireRole } from "../middleware/authMiddleware.js";

import { validateUser, validateUserId } from "../middleware/validateUser.js";

const router = Router();

// Public HTML pages.
router.get("/", getUsers);

router.get("/:userId", validateUserId, getUserById);

// Protected modification routes.
router.post("/", requireAuth, requireRole("admin"), validateUser, createUser);

router.put(
    "/:userId",
    requireAuth,
    requireRole("admin"),
    validateUserId,
    validateUser,
    updateUser,
);

router.delete(
    "/:userId",
    requireAuth,
    requireRole("admin"),
    validateUserId,
    deleteUser,
);

export default router;
