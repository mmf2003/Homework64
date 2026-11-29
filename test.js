import test from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { randomUUID } from "node:crypto";

// Isolated test environment.
process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "homework63-test-secret-key-for-jwt-authentication";
process.env.JWT_EXPIRES_IN = "1h";

// Import application after environment configuration.
const { default: app } = await import("./src/app.js");

const { createAccount, createAdminAccount } =
    await import("./src/models/authModel.js");

// Test accounts.
const testUser = {
    name: "Legacy Test User",
    email: "legacy-user@example.com",
    password: "TestPassword123",
};

const testAdmin = {
    name: "Legacy Test Administrator",
    email: "legacy-admin@example.com",
    password: "AdminPassword123",
};

// Initialize test accounts.
test.before(async () => {
    await createAccount(testUser);
    await createAdminAccount(testAdmin);
});

// Create authenticated agent.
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

// Generate test article.
function createArticleData(overrides = {}) {
    return {
        title: `Test Article ${randomUUID()}`,
        description: "Test article description.",
        content: "Test article content.",
        author: "Test Administrator",
        category: "Node.js",
        ...overrides,
    };
}

// Create article for CRUD tests.
async function createTestArticle(agent, overrides = {}) {
    const data = createArticleData(overrides);

    const response = await agent.post("/articles").send(data).expect(201);

    assert.ok(response.body.article);
    assert.ok(response.body.article.id);

    return response.body.article;
}

// Extract cookie from response.
function getCookie(response, name) {
    const cookies = response.headers["set-cookie"] ?? [];

    return cookies.find((cookie) => cookie.startsWith(`${name}=`));
}

/* ========================================
   1. ROOT ROUTE
======================================== */

test("Root route", async (t) => {
    await t.test("GET / returns 200", async () => {
        const response = await request(app).get("/").expect(200);

        assert.match(response.text, /Get root route/);
    });
});

/* ========================================
   2. PUG - USERS
======================================== */

test("PUG - Users", async (t) => {
    await t.test("GET /users returns 200", async () => {
        await request(app).get("/users").expect(200);
    });

    await t.test("GET /users returns HTML", async () => {
        await request(app)
            .get("/users")
            .expect(200)
            .expect("Content-Type", /html/);
    });

    await t.test("PUG users page contains HTML structure", async () => {
        const response = await request(app).get("/users").expect(200);

        assert.match(response.text, /<!DOCTYPE html>/i);
        assert.match(response.text, /<html/i);
        assert.match(response.text, /<body/i);
        assert.match(response.text, /<table/i);
    });

    await t.test("PUG users page displays user data", async () => {
        const response = await request(app).get("/users").expect(200);

        assert.match(response.text, /Alex Johnson/);
        assert.match(response.text, /Emma Wilson/);
        assert.match(response.text, /alex@example\.com/);
    });

    await t.test("PUG users page contains profile links", async () => {
        const response = await request(app).get("/users").expect(200);

        assert.match(response.text, /href="\/users\/1"/);
        assert.match(response.text, /href="\/users\/2"/);
    });

    await t.test("GET /users/1 returns profile", async () => {
        const response = await request(app).get("/users/1").expect(200);

        assert.match(response.text, /Alex Johnson/);
        assert.match(response.text, /alex@example\.com/);
    });

    await t.test("GET /users/2 returns another profile", async () => {
        const response = await request(app).get("/users/2").expect(200);

        assert.match(response.text, /Emma Wilson/);
    });

    await t.test("Unknown user returns 404", async () => {
        const response = await request(app).get("/users/9999").expect(404);

        assert.match(response.text, /User not found/i);
    });
});

/* ========================================
   3. EJS - ARTICLES
======================================== */

test("EJS - Articles", async (t) => {
    await t.test("GET /articles returns 200", async () => {
        await request(app).get("/articles").expect(200);
    });

    await t.test("GET /articles returns HTML", async () => {
        await request(app)
            .get("/articles")
            .expect(200)
            .expect("Content-Type", /html/);
    });

    await t.test("EJS articles page displays article data", async () => {
        const response = await request(app).get("/articles").expect(200);

        assert.match(response.text, /Getting Started with Node\.js/);

        assert.match(response.text, /Understanding Express\.js/);
    });

    await t.test("EJS articles page contains article links", async () => {
        const response = await request(app).get("/articles").expect(200);

        assert.match(response.text, /href="\/articles\/1"/);

        assert.match(response.text, /href="\/articles\/2"/);
    });

    await t.test("GET /articles/1 returns article details", async () => {
        const response = await request(app).get("/articles/1").expect(200);

        assert.match(response.text, /Getting Started with Node\.js/);

        assert.match(response.text, /Node\.js allows developers/);
    });

    await t.test("GET /articles/2 returns another article", async () => {
        const response = await request(app).get("/articles/2").expect(200);

        assert.match(response.text, /Understanding Express\.js/);
    });

    await t.test("Unknown article returns 404", async () => {
        const response = await request(app).get("/articles/9999").expect(404);

        assert.match(response.text, /Article not found/i);
    });
});

/* ========================================
   4. CSS AND STATIC FILES
======================================== */

test("CSS and static files", async (t) => {
    await t.test("CSS file is accessible", async () => {
        await request(app)
            .get("/css/style.css")
            .expect(200)
            .expect("Content-Type", /text\/css/);
    });

    await t.test("CSS contains dashboard styles", async () => {
        const response = await request(app).get("/css/style.css").expect(200);

        assert.match(response.text, /\.header/);
        assert.match(response.text, /\.users-table/);
        assert.match(response.text, /\.article-card/);
    });

    await t.test("HTML pages include CSS link", async () => {
        const pages = [
            "/users",
            "/users/1",
            "/articles",
            "/articles/1",
            "/auth/login",
            "/auth/register",
        ];

        for (const path of pages) {
            const response = await request(app).get(path).expect(200);

            assert.match(response.text, /\/css\/style\.css/);
        }
    });

    await t.test("Profile CSS file is accessible", async () => {
        await request(app)
            .get("/css/profile.css")
            .expect(200)
            .expect("Content-Type", /text\/css/);
    });

    await t.test("Favicon is accessible", async () => {
        await request(app)
            .get("/favicon.ico")
            .expect(200)
            .expect("Content-Type", /image\//);
    });

    await t.test("HTML pages include favicon", async () => {
        const pages = [
            "/users",
            "/users/1",
            "/articles",
            "/articles/1",
            "/auth/login",
            "/auth/register",
        ];

        for (const path of pages) {
            const response = await request(app).get(path).expect(200);

            assert.match(response.text, /favicon\.ico/);
        }
    });
});

/* ========================================
   5. USER ROUTE AUTHORIZATION
======================================== */

test("User route authorization", async (t) => {
    await t.test("POST /users without JWT returns 401", async () => {
        await request(app)
            .post("/users")
            .send({
                name: "Unauthorized User",
                email: "unauthorized@example.com",
                role: "user",
            })
            .expect(401);
    });

    await t.test("POST /users with regular user JWT returns 403", async () => {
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

    await t.test(
        "POST /users validates required fields for admin",
        async () => {
            const agent = await loginAs(testAdmin);

            await agent.post("/users").send({}).expect(400);
        },
    );

    await t.test("PUT /users/1 without JWT returns 401", async () => {
        await request(app).put("/users/1").send({}).expect(401);
    });

    await t.test("PUT /users/1 with regular user JWT returns 403", async () => {
        const agent = await loginAs(testUser);

        await agent.put("/users/1").send({}).expect(403);
    });

    await t.test("DELETE /users/1 requires authentication", async () => {
        await request(app).delete("/users/1").expect(401);
    });

    await t.test(
        "DELETE /users/1 with regular user JWT returns 403",
        async () => {
            const agent = await loginAs(testUser);

            await agent.delete("/users/1").expect(403);
        },
    );
});

/* ========================================
   6. ARTICLE ROUTE AUTHORIZATION
======================================== */

test("Article route authorization", async (t) => {
    await t.test("POST /articles without JWT returns 401", async () => {
        await request(app)
            .post("/articles")
            .send(createArticleData())
            .expect(401);
    });

    await t.test(
        "POST /articles with regular user JWT returns 403",
        async () => {
            const agent = await loginAs(testUser);

            await agent.post("/articles").send(createArticleData()).expect(403);
        },
    );

    await t.test("PUT /articles/1 without JWT returns 401", async () => {
        await request(app)
            .put("/articles/1")
            .send(createArticleData())
            .expect(401);
    });

    await t.test(
        "PUT /articles/1 with regular user JWT returns 403",
        async () => {
            const agent = await loginAs(testUser);

            await agent
                .put("/articles/1")
                .send(createArticleData())
                .expect(403);
        },
    );

    await t.test("DELETE /articles/1 without JWT returns 401", async () => {
        await request(app).delete("/articles/1").expect(401);
    });

    await t.test(
        "DELETE /articles/1 with regular user JWT returns 403",
        async () => {
            const agent = await loginAs(testUser);

            await agent.delete("/articles/1").expect(403);
        },
    );
});

/* ========================================
   7. ARTICLE CRUD
======================================== */

test("Article CRUD", async (t) => {
    await t.test("Administrator can create an article", async () => {
        const agent = await loginAs(testAdmin);

        const data = createArticleData();

        const response = await agent.post("/articles").send(data).expect(201);

        const article = response.body.article;

        assert.ok(article);
        assert.ok(article.id);

        assert.equal(article.title, data.title);
        assert.equal(article.description, data.description);
        assert.equal(article.content, data.content);
        assert.equal(article.author, data.author);
        assert.equal(article.category, data.category);

        assert.equal(response.headers.location, `/articles/${article.id}`);

        const articleResponse = await request(app)
            .get(`/articles/${article.id}`)
            .expect(200);

        assert.ok(articleResponse.text.includes(data.title));
    });

    await t.test("Article creation validates required fields", async () => {
        const agent = await loginAs(testAdmin);

        await agent.post("/articles").send({}).expect(400);
    });

    await t.test("Article creation rejects empty fields", async () => {
        const agent = await loginAs(testAdmin);

        await agent
            .post("/articles")
            .send(
                createArticleData({
                    title: "   ",
                }),
            )
            .expect(400);
    });

    await t.test("Administrator can update an article", async () => {
        const agent = await loginAs(testAdmin);

        const article = await createTestArticle(agent);

        const updatedData = createArticleData({
            title: "Updated Test Article",
            description: "Updated description.",
            content: "Updated article content.",
        });

        const response = await agent
            .put(`/articles/${article.id}`)
            .send(updatedData)
            .expect(200);

        assert.equal(response.body.article.id, article.id);

        assert.equal(response.body.article.title, updatedData.title);

        assert.equal(
            response.body.article.description,
            updatedData.description,
        );

        assert.equal(response.body.article.content, updatedData.content);

        const articleResponse = await request(app)
            .get(`/articles/${article.id}`)
            .expect(200);

        assert.match(articleResponse.text, /Updated Test Article/);
    });

    await t.test("Article update validates required fields", async () => {
        const agent = await loginAs(testAdmin);

        const article = await createTestArticle(agent);

        await agent.put(`/articles/${article.id}`).send({}).expect(400);
    });

    await t.test("Updating unknown article returns 404", async () => {
        const agent = await loginAs(testAdmin);

        await agent
            .put("/articles/999999")
            .send(createArticleData())
            .expect(404);
    });

    await t.test("Administrator can delete an article", async () => {
        const agent = await loginAs(testAdmin);

        const article = await createTestArticle(agent);

        const response = await agent
            .delete(`/articles/${article.id}`)
            .expect(200);

        assert.equal(response.body.article.id, article.id);

        assert.match(response.body.message, /Article deleted successfully/i);

        await request(app).get(`/articles/${article.id}`).expect(404);
    });

    await t.test("Deleting unknown article returns 404", async () => {
        const agent = await loginAs(testAdmin);

        await agent.delete("/articles/999999").expect(404);
    });
});

/* ========================================
   8. ERROR HANDLING
======================================== */

test("Error handling", async (t) => {
    await t.test("Unknown route returns 404", async () => {
        await request(app).get("/unknown").expect(404);
    });

    await t.test("Invalid user ID returns 400", async () => {
        await request(app).get("/users/abc").expect(400);
    });

    await t.test("Invalid article ID returns 400", async () => {
        await request(app).get("/articles/abc").expect(400);
    });

    await t.test("Invalid article update ID returns 400", async () => {
        const agent = await loginAs(testAdmin);

        await agent.put("/articles/abc").send(createArticleData()).expect(400);
    });

    await t.test("Invalid article delete ID returns 400", async () => {
        const agent = await loginAs(testAdmin);

        await agent.delete("/articles/abc").expect(400);
    });
});

/* ========================================
   9. SESSIONS
======================================== */

test("Sessions", async (t) => {
    await t.test("Server creates a session cookie", async () => {
        const response = await request(app).get("/").expect(200);

        const cookie = getCookie(response, "sessionId");

        assert.ok(cookie);

        assert.match(cookie, /^sessionId=/);
    });

    await t.test("Existing session does not create a new cookie", async () => {
        const agent = request.agent(app);

        const firstResponse = await agent.get("/").expect(200);

        assert.ok(getCookie(firstResponse, "sessionId"));

        const secondResponse = await agent.get("/").expect(200);

        assert.equal(getCookie(secondResponse, "sessionId"), undefined);
    });

    await t.test("Session cookie is preserved after login", async () => {
        const agent = request.agent(app);

        const firstResponse = await agent.get("/").expect(200);

        assert.ok(getCookie(firstResponse, "sessionId"));

        const loginResponse = await agent
            .post("/auth/login")
            .type("form")
            .send({
                email: testUser.email,
                password: testUser.password,
            })
            .expect(303);

        assert.ok(getCookie(loginResponse, "accessToken"));

        const response = await agent.get("/auth/profile").expect(200);

        assert.equal(getCookie(response, "sessionId"), undefined);
    });
});

/* ========================================
   10. DYNAMIC NAVIGATION
======================================== */

test("Dynamic navigation", async (t) => {
    await t.test("Guest sees Login and Register links", async () => {
        const response = await request(app).get("/users").expect(200);

        assert.match(response.text, /href="\/auth\/login"/);

        assert.match(response.text, /href="\/auth\/register"/);

        assert.doesNotMatch(response.text, /action="\/auth\/logout"/);
    });

    await t.test(
        "Authenticated user sees Profile and Logout in PUG",
        async () => {
            const agent = await loginAs(testUser);

            const response = await agent.get("/users").expect(200);

            assert.match(response.text, /href="\/auth\/profile"/);

            assert.match(response.text, /action="\/auth\/logout"/);

            assert.doesNotMatch(response.text, /href="\/auth\/login"/);
        },
    );

    await t.test(
        "Authenticated user sees Profile and Logout in EJS",
        async () => {
            const agent = await loginAs(testUser);

            const response = await agent.get("/articles").expect(200);

            assert.match(response.text, /href="\/auth\/profile"/);

            assert.match(response.text, /action="\/auth\/logout"/);

            assert.doesNotMatch(response.text, /href="\/auth\/register"/);
        },
    );

    await t.test("Guest navigation is restored after logout", async () => {
        const agent = await loginAs(testUser);

        await agent.post("/auth/logout").expect(303);

        const response = await agent.get("/users").expect(200);

        assert.match(response.text, /href="\/auth\/login"/);

        assert.match(response.text, /href="\/auth\/register"/);

        assert.doesNotMatch(response.text, /action="\/auth\/logout"/);
    });
});
