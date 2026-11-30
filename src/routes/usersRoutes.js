import { Router } from "express";

import {
    getUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser,
} from "../controllers/usersController.js";

import { requireRole } from "../middleware/requireRole.js";

const router = Router();

// Public routes.
router.get("/", getUsers);
router.get("/:userId", getUserById);

// Administrator routes.
router.post("/", requireRole("admin"), createUser);
router.put("/:userId", requireRole("admin"), updateUser);
router.delete("/:userId", requireRole("admin"), deleteUser);

export default router;
