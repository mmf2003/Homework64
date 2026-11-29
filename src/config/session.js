import session from "express-session";

const SESSION_SECRET = process.env.SESSION_SECRET;

const SESSION_MAX_AGE = Number(process.env.SESSION_MAX_AGE || 604800000);

const isProduction = process.env.NODE_ENV === "production";

if (!SESSION_SECRET) {
    throw new Error("SESSION_SECRET is not defined");
}

if (!Number.isSafeInteger(SESSION_MAX_AGE) || SESSION_MAX_AGE <= 0) {
    throw new Error("Invalid SESSION_MAX_AGE");
}

export const sessionConfig = session({
    name: "sessionId",

    secret: SESSION_SECRET,

    resave: false,

    saveUninitialized: false,

    rolling: true,

    cookie: {
        httpOnly: true,
        secure: isProduction,
        sameSite: "lax",
        maxAge: SESSION_MAX_AGE,
        path: "/",
    },
});
