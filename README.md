# Homework 63 — Cookies and JWT Authentication

![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?logo=express&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![JWT](https://img.shields.io/badge/Authentication-JWT-blue)
![Tests](https://img.shields.io/badge/tests-107%20passed-brightgreen)
![Status](https://img.shields.io/badge/status-completed-brightgreen)

## Description

A Node.js and Express application demonstrating cookie management, JWT authentication, role-based access control (RBAC), and server-side rendering using PUG and EJS.

The project extends Homework 62 with authentication, user preferences, protected routes, and automated integration tests.

## Features

- Express.js and MVC architecture
- Server-side rendering with PUG and EJS
- Custom favicon
- Cookie management using cookie-parser
- Persistent light and dark themes
- User registration and login
- Password hashing with bcryptjs
- JWT authentication using HttpOnly cookies
- Role-based access control (User and Admin)
- Protected routes and authentication middleware
- User profile and logout
- Dynamic navigation based on authentication status
- Article CRUD operations
- Input validation and error handling
- Session management
- Responsive dashboard
- 107 successfully passed automated tests

## Technologies

- Node.js
- Express.js
- JavaScript (ES Modules)
- PUG
- EJS
- CSS
- cookie-parser
- jsonwebtoken
- bcryptjs
- dotenv
- Supertest
- Node.js Test Runner

## Installation

Clone the repository:

```bash
git clone https://github.com/mmf2003/Homework63.git
cd Homework63
npm install
```

Create a `.env` file in the project root:

```env
PORT=3000
NODE_ENV=development
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=1h
```

Generate a secure JWT secret:

```bash
node -e "console.log(require('node:crypto').randomBytes(64).toString('hex'))"
```

Replace `your_secret_key` with the generated secret.

Start the application:

```bash
npm start
```

Open in your browser:

```text
http://localhost:3000
```

## Available Scripts

| Command                 | Description                  |
| ----------------------- | ---------------------------- |
| `npm start`             | Start the application        |
| `npm run dev`           | Start in development mode    |
| `npm test`              | Run all automated tests      |
| `npm run test:coverage` | Run tests with code coverage |

## Application Routes

### Authentication

| Method | Route          | Access        |
| ------ | -------------- | ------------- |
| GET    | /auth/register | Public        |
| POST   | /auth/register | Public        |
| GET    | /auth/login    | Public        |
| POST   | /auth/login    | Public        |
| GET    | /auth/profile  | Authenticated |
| GET    | /auth/me       | Authenticated |
| GET    | /auth/admin    | Admin         |
| POST   | /auth/logout   | Logout        |

### Users

| Method | Route          | Access |
| ------ | -------------- | ------ |
| GET    | /users         | Public |
| GET    | /users/:userId | Public |
| POST   | /users         | Admin  |
| PUT    | /users/:userId | Admin  |
| DELETE | /users/:userId | Admin  |

### Articles

| Method | Route                | Access |
| ------ | -------------------- | ------ |
| GET    | /articles            | Public |
| GET    | /articles/:articleId | Public |
| POST   | /articles            | Admin  |
| PUT    | /articles/:articleId | Admin  |
| DELETE | /articles/:articleId | Admin  |

### Theme

| Method | Route  | Access |
| ------ | ------ | ------ |
| POST   | /theme | Public |

## Authentication and Security

- Passwords are hashed using bcryptjs.
- JWT tokens are stored in HttpOnly cookies.
- JWT middleware validates authentication tokens.
- Role-based middleware restricts administrative operations.
- Invalid and expired tokens are rejected.
- Public registration cannot grant administrator privileges.
- Sensitive configuration is stored in environment variables.
- Password hashes are excluded from authentication responses.
- Logout clears the authentication cookie.
- Theme preferences are preserved after logout.

## Testing

The application includes automated integration tests using the Node.js Test Runner and Supertest.

### Test Files

```text
test.js
tests/
└── homework63.test.js
```

### Test Coverage Areas

- Public routes and HTML templates
- Static files and favicon
- Cookies and theme persistence
- User registration and login
- Password hashing
- JWT authentication and validation
- Role-based access control
- Protected routes
- Article CRUD operations
- User profile and logout
- Session management
- Dynamic navigation
- Input validation and error handling

### Test Results

| Metric         |       Result |
| -------------- | -----------: |
| Total tests    |          107 |
| Passed         |          107 |
| Failed         |            0 |
| Suites         |            7 |
| Cancelled      |            0 |
| Skipped        |            0 |
| Todo           |            0 |
| Pass rate      |         100% |
| Execution time | 5.97 seconds |

```text
ℹ tests 107
ℹ suites 7
ℹ pass 107
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 5971.6831
```

All 107 tests passed successfully.

Run all tests:

```bash
npm test
```

Run code coverage:

```bash
npm run test:coverage
```

## Limitations

This is an educational project.

- Application data is stored in memory and is not persisted in a database.
- Data is reset when the server restarts.
- Logout removes the authentication cookie but does not revoke previously issued JWT tokens before their expiration.

## Project Status

Completed. All automated tests passed successfully.

## Author

GitHub: https://github.com/mmf2003/Homework63.git
