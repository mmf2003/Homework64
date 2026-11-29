import { verifyToken, clearAuthCookie, COOKIE_NAME } from "../utils/jwt.js";

import { findAccountById } from "../models/authModel.js";

// Identify the current user.
export function authMiddleware(req, res, next) {
    req.user = null;
    res.locals.currentUser = null;

    const token = req.cookies?.[COOKIE_NAME];

    if (!token) {
        return next();
    }

    try {
        const payload = verifyToken(token);

        if (
            !payload ||
            typeof payload !== "object" ||
            typeof payload.sub !== "string"
        ) {
            clearAuthCookie(res);
            return next();
        }

        const account = findAccountById(payload.sub);

        if (!account) {
            clearAuthCookie(res);
            return next();
        }

        const currentUser = {
            id: account.id,
            name: account.name,
            email: account.email,
            role: account.role,
            createdAt: account.createdAt,
        };

        req.user = currentUser;
        res.locals.currentUser = currentUser;

        return next();
    } catch (error) {
        if (
            error.name === "JsonWebTokenError" ||
            error.name === "TokenExpiredError" ||
            error.name === "NotBeforeError"
        ) {
            clearAuthCookie(res);
            return next();
        }

        return next(error);
    }
}

// Protect API routes.
export function requireAuth(req, res, next) {
    if (!req.user) {
        return res.status(401).json({
            message: "Authentication required.",
        });
    }

    return next();
}

// Check user permissions.
export function requireRole(...allowedRoles) {
    return function (req, res, next) {
        if (!req.user) {
            return res.status(401).json({
                message: "Authentication required.",
            });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                message: "Access denied.",
            });
        }

        return next();
    };
}

// Protect private HTML pages.
export function requirePageAuth(req, res, next) {
    if (!req.user) {
        return res.redirect(303, "/auth/login");
    }

    return next();
}

// Allow authentication pages only for guests.
export function guestOnly(req, res, next) {
    if (req.user) {
        return res.redirect(303, "/auth/profile");
    }

    return next();
}
