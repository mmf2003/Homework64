import {
    createAccount,
    findAccountByEmail,
    verifyPassword,
} from "../models/authModel.js";

import { generateToken, setAuthCookie, clearAuthCookie } from "../utils/jwt.js";

// Registration page.
export function showRegister(req, res) {
    return res.render("ejs/register.ejs", {
        title: "Create Account",
        error: null,
        formData: {
            name: "",
            email: "",
        },
    });
}

// Register a new account.
export async function register(req, res, next) {
    try {
        const { name, email, password, confirmPassword } = req.body ?? {};

        const formData = {
            name: typeof name === "string" ? name.trim() : "",
            email: typeof email === "string" ? email.trim().toLowerCase() : "",
        };

        function renderError(message, status = 400) {
            return res.status(status).render("ejs/register.ejs", {
                title: "Create Account",
                error: message,
                formData,
            });
        }

        if (
            !formData.name ||
            !formData.email ||
            typeof password !== "string" ||
            typeof confirmPassword !== "string" ||
            !password ||
            !confirmPassword
        ) {
            return renderError("All fields are required.");
        }

        if (formData.name.length < 2 || formData.name.length > 100) {
            return renderError(
                "Name must contain between 2 and 100 characters.",
            );
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (formData.email.length > 254 || !emailRegex.test(formData.email)) {
            return renderError("Please enter a valid email address.");
        }

        if (password.length < 8) {
            return renderError("Password must contain at least 8 characters.");
        }

        if (Buffer.byteLength(password, "utf8") > 72) {
            return renderError("Password is too long.");
        }

        if (password !== confirmPassword) {
            return renderError("Passwords do not match.");
        }

        if (findAccountByEmail(formData.email)) {
            return renderError("Email is already registered.", 409);
        }

        const account = await createAccount({
            name: formData.name,
            email: formData.email,
            password,
        });

        if (!account) {
            return renderError("Email is already registered.", 409);
        }

        const token = generateToken(account);

        setAuthCookie(res, token);

        return res.redirect(303, "/auth/profile");
    } catch (error) {
        return next(error);
    }
}

// Login page.
export function showLogin(req, res) {
    return res.render("ejs/login.ejs", {
        title: "Sign In",
        error: null,
        formData: {
            email: "",
        },
    });
}

// Authenticate an existing account.
export async function login(req, res, next) {
    try {
        const { email, password } = req.body ?? {};

        const formData = {
            email: typeof email === "string" ? email.trim().toLowerCase() : "",
        };

        function renderError(message, status = 400) {
            return res.status(status).render("ejs/login.ejs", {
                title: "Sign In",
                error: message,
                formData,
            });
        }

        if (!formData.email || typeof password !== "string" || !password) {
            return renderError("All fields are required.");
        }

        if (
            formData.email.length > 254 ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return renderError("Invalid email or password.", 401);
        }

        const account = findAccountByEmail(formData.email);

        if (!account) {
            return renderError("Invalid email or password.", 401);
        }

        const isValidPassword = await verifyPassword(
            password,
            account.passwordHash,
        );

        if (!isValidPassword) {
            return renderError("Invalid email or password.", 401);
        }

        const token = generateToken(account);

        setAuthCookie(res, token);

        return res.redirect(303, "/auth/profile");
    } catch (error) {
        return next(error);
    }
}

// Render private account profile.
export function showProfile(req, res) {
    res.set("Cache-Control", "no-store");

    return res.render("ejs/profile.ejs", {
        title: "My Profile",
        user: req.user,
    });
}

// Logout current user.
export function logout(req, res) {
    clearAuthCookie(res);

    res.set("Cache-Control", "no-store");

    return res.redirect(303, "/auth/login");
}
