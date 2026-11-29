import { Router } from "express";

import {
    showRegister,
    register,
    showLogin,
    login,
    showProfile,
    logout,
} from "../controllers/authController.js";

import {
    requireAuth,
    requireRole,
    requirePageAuth,
    guestOnly,
} from "../middleware/authMiddleware.js";

const router = Router();

// Registration.
router.get("/register", guestOnly, showRegister);
router.post("/register", guestOnly, register);

// Authentication.
router.get("/login", guestOnly, showLogin);
router.post("/login", guestOnly, login);

// Private profile.
router.get("/profile", requirePageAuth, showProfile);

// Logout.
router.post("/logout", logout);

// Current authenticated user.
router.get("/me", requireAuth, (req, res) => {
    res.set("Cache-Control", "no-store");

    return res.json({
        user: req.user,
    });
});

// Admin-only route.
router.get("/admin", requireAuth, requireRole("admin"), (req, res) => {
    return res.json({
        message: "Admin access granted.",
    });
});

export default router;
