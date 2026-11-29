import passport from "../config/passport.js";

import { createAccount, findAccountByEmail } from "../models/authModel.js";

// Return safe user data without password hash.
function getSafeUser(account) {
    return {
        id: account.id,
        name: account.name,
        email: account.email,
        role: account.role,
        createdAt: account.createdAt,
    };
}

// Render registration page.
export function getRegisterPage(req, res) {
    if (req.isAuthenticated()) {
        return res.redirect("/auth/profile");
    }

    return res.render("ejs/register.ejs", {
        title: "Register",
        error: null,
        formData: {
            name: "",
            email: "",
        },
    });
}

// Register a new user.
export async function register(req, res, next) {
    try {
        const { name, email, password } = req.body ?? {};

        const formData = {
            name: typeof name === "string" ? name.trim() : "",
            email: typeof email === "string" ? email.trim().toLowerCase() : "",
        };

        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string"
        ) {
            return res.status(400).render("ejs/register.ejs", {
                title: "Register",
                error: "All fields are required.",
                formData,
            });
        }

        const normalizedName = formData.name;
        const normalizedEmail = formData.email;

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (
            normalizedName.length < 2 ||
            normalizedName.length > 100 ||
            !emailPattern.test(normalizedEmail) ||
            password.length < 8 ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).render("ejs/register.ejs", {
                title: "Register",
                error: "Enter a valid name, email and password (minimum 8 characters, maximum 72 bytes).",
                formData,
            });
        }

        const existingAccount = await findAccountByEmail(normalizedEmail);

        if (existingAccount) {
            return res.status(409).render("ejs/register.ejs", {
                title: "Register",
                error: "Email is already registered.",
                formData,
            });
        }

        const account = await createAccount({
            name: normalizedName,
            email: normalizedEmail,
            password,
        });

        // Automatically authenticate the registered user.
        req.login(getSafeUser(account), (error) => {
            if (error) {
                return next(error);
            }

            return res.redirect(303, "/auth/profile");
        });
    } catch (error) {
        return next(error);
    }
}

// Render login page.
export function getLoginPage(req, res) {
    if (req.isAuthenticated()) {
        return res.redirect("/auth/profile");
    }

    return res.render("ejs/login.ejs", {
        title: "Login",
        error: null,
        formData: {
            email: "",
        },
    });
}

// Authenticate user with Passport.
export function login(req, res, next) {
    const { email, password } = req.body ?? {};

    const formData = {
        email: typeof email === "string" ? email.trim().toLowerCase() : "",
    };

    if (
        typeof email !== "string" ||
        typeof password !== "string" ||
        !formData.email ||
        !password ||
        Buffer.byteLength(password, "utf8") > 72
    ) {
        return res.status(400).render("ejs/login.ejs", {
            title: "Login",
            error: "Valid email and password are required.",
            formData,
        });
    }

    return passport.authenticate("local", (error, user, info) => {
        if (error) {
            return next(error);
        }

        if (!user) {
            return res.status(401).render("ejs/login.ejs", {
                title: "Login",
                error: info?.message || "Invalid email or password.",
                formData,
            });
        }

        req.login(user, (loginError) => {
            if (loginError) {
                return next(loginError);
            }

            return res.redirect(303, "/auth/profile");
        });
    })(req, res, next);
}

// Render authenticated user profile.
export function getProfile(req, res) {
    return res.render("ejs/profile.ejs", {
        title: "Profile",
        user: req.user,
        currentUser: req.user,
        message: null,
        error: null,
    });
}

// Return authenticated user as JSON.
export function getMe(req, res) {
    return res.json({
        user: getSafeUser(req.user),
    });
}

// Administrator route.
export function getAdmin(req, res) {
    if (req.user.role !== "admin") {
        return res.status(403).json({
            message: "Access denied.",
        });
    }

    return res.json({
        message: "Admin access granted.",
    });
}

// Logout and destroy the server-side session.
export function logout(req, res, next) {
    req.logout((error) => {
        if (error) {
            return next(error);
        }

        req.session.destroy((sessionError) => {
            if (sessionError) {
                return next(sessionError);
            }

            const cookieOptions = {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "lax",
                path: "/",
            };

            // Remove session cookie.
            res.clearCookie("sessionId", cookieOptions);

            // Remove legacy JWT cookie.
            res.clearCookie("accessToken", cookieOptions);

            return res.redirect(303, "/auth/login");
        });
    });
}
