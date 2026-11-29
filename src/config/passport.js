import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import bcrypt from "bcryptjs";

import { findAccountByEmail } from "../models/authModel.js";

// Local authentication strategy.
passport.use(
    new LocalStrategy(
        {
            usernameField: "email",
            passwordField: "password",
        },

        async (email, password, done) => {
            try {
                const normalizedEmail = email.trim().toLowerCase();

                const account = await findAccountByEmail(normalizedEmail);

                if (!account) {
                    return done(null, false, {
                        message: "Invalid email or password.",
                    });
                }

                const isPasswordValid = await bcrypt.compare(
                    password,
                    account.passwordHash,
                );

                if (!isPasswordValid) {
                    return done(null, false, {
                        message: "Invalid email or password.",
                    });
                }

                return done(null, {
                    id: account.id,
                    name: account.name,
                    email: account.email,
                    role: account.role,
                    createdAt: account.createdAt,
                });
            } catch (error) {
                return done(error);
            }
        },
    ),
);

// Serialize authenticated user.
passport.serializeUser((user, done) => {
    return done(null, user.email);
});

// Deserialize authenticated user.
passport.deserializeUser(async (email, done) => {
    try {
        const account = await findAccountByEmail(email);

        if (!account) {
            return done(null, false);
        }

        return done(null, {
            id: account.id,
            name: account.name,
            email: account.email,
            role: account.role,
            createdAt: account.createdAt,
        });
    } catch (error) {
        return done(error);
    }
});

export default passport;
