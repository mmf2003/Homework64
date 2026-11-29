import { Router } from "express";

import {
    getRegisterPage,
    register,
    getLoginPage,
    login,
    getProfile,
    getMe,
    getAdmin,
    logout,
} from "../controllers/authController.js";

import { requireAuth, requirePageAuth } from "../middleware/requireAuth.js";

const router = Router();

// Registration.
router.get("/register", getRegisterPage);
router.post("/register", register);

// Login.
router.get("/login", getLoginPage);
router.post("/login", login);

// Protected profile page.
router.get("/profile", requirePageAuth, getProfile);

// Protected API route.
router.get("/me", requireAuth, getMe);

// Administrator route.
router.get("/admin", requireAuth, getAdmin);

// Logout.
router.post("/logout", logout);

export default router;
