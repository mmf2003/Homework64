import { describe, it, before } from "node:test";

import assert from "node:assert/strict";
import request from "supertest";
import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";

// Isolated test environment.
process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "homework63-test-secret-key-for-jwt-authentication";
process.env.JWT_EXPIRES_IN = "1h";

// Import application after environment configuration.
const { default: app } = await import("../src/app.js");

const { createAccount, createAdminAccount, findAccountByEmail } =
    await import("../src/models/authModel.js");

// Test accounts.
const testUser = {
    name: "Test User",
    email: "test-user@example.com",
    password: "TestPassword123",
};

const testAdmin = {
    name: "Test Administrator",
    email: "test-admin@example.com",
    password: "AdminPassword123",
};

// Create a unique registration payload.
function registrationData(overrides = {}) {
    return {
        name: "New User",
        email: `${randomUUID()}@example.com`,
        password: "TestPassword123",
        confirmPassword: "TestPassword123",
        ...overrides,
    };
}

// Extract a cookie from response headers.
function getCookie(response, name) {
    const cookies = response.headers["set-cookie"] ?? [];

    return cookies.find((cookie) => cookie.startsWith(`${name}=`));
}

// Create an authenticated test agent.
async function loginAs(account) {
    const agent = request.agent(app);

    await agent
        .post("/auth/login")
        .type("form")
        .send({
            email: account.email,
            password: account.password,
        })
        .expect(303)
        .expect("Location", "/auth/profile");

    return agent;
}

// Initialize test accounts.
before(async () => {
    await createAccount(testUser);
    await createAdminAccount(testAdmin);
});

/* ========================================
   1. PUBLIC PAGES AND FAVICON
======================================== */

describe("Public pages and favicon", () => {
    it("GET /favicon.ico returns favicon", async () => {
        const response = await request(app).get("/favicon.ico").expect(200);

        assert.match(response.headers["content-type"], /image\//);
    });

    it("GET /users returns HTML", async () => {
        await request(app)
            .get("/users")
            .expect(200)
            .expect("Content-Type", /html/);
    });

    it("GET /articles returns HTML", async () => {
        await request(app)
            .get("/articles")
            .expect(200)
            .expect("Content-Type", /html/);
    });

    it("GET /auth/register returns registration page", async () => {
        const response = await request(app).get("/auth/register").expect(200);

        assert.match(response.text, /Create account/i);
        assert.match(response.text, /favicon\.ico/);
    });

    it("GET /auth/login returns login page", async () => {
        const response = await request(app).get("/auth/login").expect(200);

        assert.match(response.text, /Sign in/i);
        assert.match(response.text, /favicon\.ico/);
    });
});

/* ========================================
   2. THEME AND COOKIES
======================================== */

describe("Theme and cookies", () => {
    it("uses light theme by default", async () => {
        const response = await request(app).get("/users").expect(200);

        assert.match(response.text, /data-theme="light"/);
    });

    it("saves dark theme in a cookie", async () => {
        const response = await request(app)
            .post("/theme")
            .type("form")
            .send({
                theme: "dark",
                redirectTo: "/users",
            })
            .expect(303);

        const cookie = getCookie(response, "theme");

        assert.ok(cookie);
        assert.match(cookie, /theme=dark/);
        assert.match(cookie, /HttpOnly/i);
    });

    it("restores theme from a cookie", async () => {
        const response = await request(app)
            .get("/users")
            .set("Cookie", "theme=dark")
            .expect(200);

        assert.match(response.text, /data-theme="dark"/);
    });

    it("rejects an invalid theme", async () => {
        await request(app)
            .post("/theme")
            .type("form")
            .send({
                theme: "invalid",
            })
            .expect(400);
    });

    it("prevents external theme redirects", async () => {
        await request(app)
            .post("/theme")
            .type("form")
            .send({
                theme: "dark",
                redirectTo: "https://example.com",
            })
            .expect(303)
            .expect("Location", "/users");
    });
});

/* ========================================
   3. USER REGISTRATION
======================================== */

describe("User registration", () => {
    it("registers a valid user", async () => {
        const data = registrationData();

        await request(app)
            .post("/auth/register")
            .type("form")
            .send(data)
            .expect(303)
            .expect("Location", "/auth/profile");

        const account = findAccountByEmail(data.email);

        assert.ok(account);
        assert.equal(account.name, data.name);
        assert.equal(account.role, "user");
    });

    it("stores a hashed password", async () => {
        const data = registrationData();

        await request(app)
            .post("/auth/register")
            .type("form")
            .send(data)
            .expect(303);

        const account = findAccountByEmail(data.email);

        assert.ok(account.passwordHash);

        assert.notEqual(account.passwordHash, data.password);

        assert.match(account.passwordHash, /^\$2[aby]\$/);
    });

    it("rejects duplicate email addresses", async () => {
        await request(app)
            .post("/auth/register")
            .type("form")
            .send(
                registrationData({
                    email: testUser.email,
                }),
            )
            .expect(409);
    });

    it("rejects invalid email addresses", async () => {
        await request(app)
            .post("/auth/register")
            .type("form")
            .send(
                registrationData({
                    email: "invalid-email",
                }),
            )
            .expect(400);
    });

    it("rejects short passwords", async () => {
        await request(app)
            .post("/auth/register")
            .type("form")
            .send(
                registrationData({
                    password: "123",
                    confirmPassword: "123",
                }),
            )
            .expect(400);
    });

    it("rejects mismatched passwords", async () => {
        await request(app)
            .post("/auth/register")
            .type("form")
            .send(
                registrationData({
                    confirmPassword: "DifferentPassword",
                }),
            )
            .expect(400);
    });

    it("rejects missing required fields", async () => {
        await request(app)
            .post("/auth/register")
            .type("form")
            .send({})
            .expect(400);
    });

    it("prevents role escalation during registration", async () => {
        const data = registrationData({
            role: "admin",
        });

        await request(app)
            .post("/auth/register")
            .type("form")
            .send(data)
            .expect(303);

        const account = findAccountByEmail(data.email);

        assert.equal(account.role, "user");
    });
});

/* ========================================
   4. LOGIN AND AUTHENTICATION
======================================== */

describe("Login and authentication", () => {
    it("authenticates valid credentials", async () => {
        await request(app)
            .post("/auth/login")
            .type("form")
            .send({
                email: testUser.email,
                password: testUser.password,
            })
            .expect(303)
            .expect("Location", "/auth/profile");
    });

    it("rejects an incorrect password", async () => {
        await request(app)
            .post("/auth/login")
            .type("form")
            .send({
                email: testUser.email,
                password: "WrongPassword",
            })
            .expect(401);
    });

    it("rejects an unknown email address", async () => {
        await request(app)
            .post("/auth/login")
            .type("form")
            .send({
                email: "unknown@example.com",
                password: "TestPassword123",
            })
            .expect(401);
    });

    it("rejects missing credentials", async () => {
        await request(app)
            .post("/auth/login")
            .type("form")
            .send({})
            .expect(400);
    });

    it("stores JWT in an HttpOnly cookie", async () => {
        const response = await request(app)
            .post("/auth/login")
            .type("form")
            .send({
                email: testUser.email,
                password: testUser.password,
            })
            .expect(303);

        const cookie = getCookie(response, "accessToken");

        assert.ok(cookie);
        assert.match(cookie, /HttpOnly/i);
        assert.match(cookie, /SameSite=Lax/i);
        assert.match(cookie, /Path=\//i);

        const token = cookie.split(";")[0].slice("accessToken=".length);

        const payload = jwt.verify(token, process.env.JWT_SECRET, {
            algorithms: ["HS256"],
        });

        const account = findAccountByEmail(testUser.email);

        assert.equal(payload.sub, account.id);
        assert.equal(payload.role, "user");
        assert.ok(payload.exp);

        assert.equal(payload.password, undefined);
        assert.equal(payload.passwordHash, undefined);
    });
});

/* ========================================
   5. JWT MIDDLEWARE
======================================== */

describe("JWT middleware", () => {
    it("rejects requests without JWT", async () => {
        await request(app).get("/auth/me").expect(401);
    });

    it("rejects malformed JWT", async () => {
        await request(app)
            .get("/auth/me")
            .set("Cookie", "accessToken=invalid-token")
            .expect(401);
    });

    it("rejects expired JWT", async () => {
        const account = findAccountByEmail(testUser.email);

        const token = jwt.sign(
            {
                sub: account.id,
                role: "user",
            },
            process.env.JWT_SECRET,
            {
                algorithm: "HS256",
                expiresIn: -10,
            },
        );

        await request(app)
            .get("/auth/me")
            .set("Cookie", `accessToken=${token}`)
            .expect(401);
    });

    it("rejects JWT signed with another secret", async () => {
        const account = findAccountByEmail(testUser.email);

        const token = jwt.sign(
            {
                sub: account.id,
                role: "user",
            },
            "incorrect-secret-key",
            {
                algorithm: "HS256",
                expiresIn: "1h",
            },
        );

        await request(app)
            .get("/auth/me")
            .set("Cookie", `accessToken=${token}`)
            .expect(401);
    });

    it("returns authenticated user without password hash", async () => {
        const agent = await loginAs(testUser);

        const response = await agent.get("/auth/me").expect(200);

        assert.equal(response.body.user.email, testUser.email);

        assert.equal(response.body.user.role, "user");

        assert.equal(response.body.user.passwordHash, undefined);

        assert.equal(response.body.user.password, undefined);
    });
});

/* ========================================
   6. ROLE-BASED ACCESS CONTROL
======================================== */

describe("Role-based access control", () => {
    it("rejects guest access to admin route", async () => {
        await request(app).get("/auth/admin").expect(401);
    });

    it("rejects regular user access to admin route", async () => {
        const agent = await loginAs(testUser);

        await agent.get("/auth/admin").expect(403);
    });

    it("allows administrator access", async () => {
        const agent = await loginAs(testAdmin);

        const response = await agent.get("/auth/admin").expect(200);

        assert.equal(response.body.message, "Admin access granted.");
    });

    it("rejects guest creation of users", async () => {
        await request(app)
            .post("/users")
            .send({
                name: "Unauthorized User",
                email: "unauthorized@example.com",
                role: "user",
            })
            .expect(401);
    });

    it("rejects regular user creation of users", async () => {
        const agent = await loginAs(testUser);

        await agent
            .post("/users")
            .send({
                name: "Forbidden User",
                email: "forbidden@example.com",
                role: "user",
            })
            .expect(403);
    });

    it("rejects guest creation of articles", async () => {
        await request(app)
            .post("/articles")
            .send({
                title: "Unauthorized Article",
            })
            .expect(401);
    });

    it("rejects regular user deletion of articles", async () => {
        const agent = await loginAs(testUser);

        await agent.delete("/articles/1").expect(403);
    });

    it("allows administrator to create an article", async () => {
        const agent = await loginAs(testAdmin);

        const articleData = {
            title: "JWT Test Article",
            description: "Integration test description",
            content: "Integration test content.",
            author: "Test Administrator",
            category: "Node.js",
        };

        const response = await agent
            .post("/articles")
            .send(articleData)
            .expect(201);

        assert.ok(response.body.article);
        assert.ok(response.body.article.id);

        assert.equal(response.body.article.title, articleData.title);

        assert.equal(
            response.body.article.description,
            articleData.description,
        );

        assert.equal(response.body.article.content, articleData.content);

        assert.equal(response.body.article.author, articleData.author);

        assert.equal(response.body.article.category, articleData.category);

        const articleId = response.body.article.id;

        assert.equal(response.headers.location, `/articles/${articleId}`);

        const articleResponse = await agent
            .get(`/articles/${articleId}`)
            .expect(200);

        assert.match(articleResponse.text, /JWT Test Article/);

        assert.match(articleResponse.text, /Integration test content/);
    });
});

/* ========================================
   7. PROFILE AND LOGOUT
======================================== */

describe("Profile and logout", () => {
    it("redirects guests from profile to login", async () => {
        await request(app)
            .get("/auth/profile")
            .expect(303)
            .expect("Location", "/auth/login");
    });

    it("renders authenticated user profile", async () => {
        const agent = await loginAs(testUser);

        const response = await agent.get("/auth/profile").expect(200);

        assert.match(response.text, /My Profile/);
        assert.match(response.text, /Test User/);

        assert.match(response.text, /Standard user account/);

        assert.doesNotMatch(response.text, /Administrator privileges/);
    });

    it("renders administrator privileges", async () => {
        const agent = await loginAs(testAdmin);

        const response = await agent.get("/auth/profile").expect(200);

        assert.match(response.text, /Administrator privileges/);
    });

    it("redirects authenticated users from login", async () => {
        const agent = await loginAs(testUser);

        await agent
            .get("/auth/login")
            .expect(303)
            .expect("Location", "/auth/profile");
    });

    it("logs out and removes authentication cookie", async () => {
        const agent = await loginAs(testUser);

        const response = await agent
            .post("/auth/logout")
            .expect(303)
            .expect("Location", "/auth/login");

        const cookie = getCookie(response, "accessToken");

        assert.ok(cookie);
        assert.match(cookie, /^accessToken=;/);
        assert.match(cookie, /Expires=/i);

        await agent.get("/auth/me").expect(401);

        await agent
            .get("/auth/profile")
            .expect(303)
            .expect("Location", "/auth/login");
    });

    it("preserves theme after logout", async () => {
        const agent = await loginAs(testUser);

        await agent
            .post("/theme")
            .type("form")
            .send({
                theme: "dark",
                redirectTo: "/auth/profile",
            })
            .expect(303);

        await agent.post("/auth/logout").expect(303);

        const response = await agent.get("/auth/login").expect(200);

        assert.match(response.text, /data-theme="dark"/);
    });
});
