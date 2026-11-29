import "dotenv/config";
import jwt from "jsonwebtoken";

const COOKIE_NAME = "accessToken";

function getSecret() {
    const secret = process.env.JWT_SECRET;

    if (!secret || secret.length < 32) {
        throw new Error("JWT_SECRET is missing or too short");
    }

    return secret;
}

// Generate access token.
export function generateToken(account) {
    return jwt.sign(
        {
            sub: account.id,
            role: account.role,
        },
        getSecret(),
        {
            algorithm: "HS256",
            expiresIn: process.env.JWT_EXPIRES_IN || "1h",
        },
    );
}

// Verify access token.
export function verifyToken(token) {
    return jwt.verify(token, getSecret(), {
        algorithms: ["HS256"],
    });
}

// Save token in HttpOnly Cookie.
export function setAuthCookie(res, token) {
    const payload = jwt.decode(token);

    const maxAge = Math.max(0, payload.exp * 1000 - Date.now());

    res.cookie(COOKIE_NAME, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge,
        path: "/",
    });
}

// Remove authentication cookie.
export function clearAuthCookie(res) {
    res.clearCookie(COOKIE_NAME, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
    });
}

export { COOKIE_NAME };
