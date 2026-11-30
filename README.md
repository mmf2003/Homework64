# Homework64 — Passport.js Authentication & Express Sessions

![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?logo=express&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![Passport.js](https://img.shields.io/badge/Passport.js-34E27A?logo=passport&logoColor=black)
![Tests](https://img.shields.io/badge/Tests-183%20passed-brightgreen)
![Status](https://img.shields.io/badge/Status-Completed-success)

## Project Description

An Express.js web application implementing session-based authentication using Passport.js and the Local Strategy.

This project extends Homework63 by replacing JWT-based authentication with Passport.js and server-side sessions managed by express-session.

The application includes user registration, login, logout, protected routes, role-based access control, user and article management, dynamic Pug and EJS templates, and automated testing.

## Features

- User registration with input validation.
- Email and password authentication.
- Passport Local Strategy.
- Password hashing using bcryptjs.
- User serialization and deserialization.
- Server-side session management.
- HttpOnly, Secure and SameSite cookie configuration.
- Automatic authentication after registration.
- Persistent authentication during the session lifetime.
- Protected routes.
- Role-Based Access Control (RBAC).
- Administrator account initialization.
- Users and articles management.
- Personal user profile.
- Light and dark theme switching.
- Dynamic navigation based on authentication status.
- Pug and EJS template engines.
- Centralized error handling.
- Request logging.
- Automated integration and unit testing.
- Code coverage analysis.

## Technologies

| Technology          | Purpose                           |
| ------------------- | --------------------------------- |
| Node.js             | JavaScript runtime                |
| Express.js          | Web application framework         |
| Passport.js         | Authentication middleware         |
| passport-local      | Email and password authentication |
| express-session     | Session management                |
| bcryptjs            | Password hashing                  |
| cookie-parser       | Cookie processing                 |
| dotenv              | Environment configuration         |
| Pug                 | Template engine                   |
| EJS                 | Template engine                   |
| Supertest           | HTTP integration testing          |
| Node.js Test Runner | Automated testing                 |
| CSS                 | Application styling               |

## Installation

Clone the repository:

```bash
git clone https://github.com/mmf2003/Homework64.git
cd Homework64
```

Install dependencies:

```bash
npm install
```

## Environment Variables

Create a `.env` file in the project root:

```env
PORT=3000
NODE_ENV=development

SESSION_SECRET=your_generated_session_secret
SESSION_MAX_AGE=604800000

ADMIN_NAME=Administrator
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=your_secure_admin_password
```

Generate a secure session secret:

```bash
node -e "console.log(require('node:crypto').randomBytes(64).toString('hex'))"
```

Copy the generated value into `SESSION_SECRET`.

The default session lifetime is seven days (604800000 milliseconds).

The `.env` file must not be committed to the repository.

## Running the Application

Start the server:

```bash
npm start
```

Start the development server:

```bash
npm run dev
```

Open the application:

```text
http://localhost:3000
```

## Authentication Flow

1. The user submits the registration or login form.
2. Registration data is validated and the password is securely hashed.
3. Passport Local Strategy verifies the user's credentials during login.
4. Passport serializes the authenticated user's ID.
5. Express-session stores authentication information on the server.
6. The browser receives a session identifier in an HttpOnly cookie.
7. Passport deserializes the user on subsequent requests.
8. Protected middleware verifies the authentication status.
9. Logout destroys the session and clears the session cookie.

## Application Routes

### Public Routes

| Method | Route                  | Description              |
| ------ | ---------------------- | ------------------------ |
| GET    | `/`                    | Application entry point  |
| GET    | `/users`               | Display all users        |
| GET    | `/users/:userId`       | Display user details     |
| GET    | `/articles`            | Display all articles     |
| GET    | `/articles/:articleId` | Display article details  |
| GET    | `/favicon.ico`         | Application favicon      |
| POST   | `/theme`               | Change application theme |

### Authentication Routes

| Method | Route            | Description                    |
| ------ | ---------------- | ------------------------------ |
| GET    | `/auth/register` | Display registration form      |
| POST   | `/auth/register` | Register a new account         |
| GET    | `/auth/login`    | Display login form             |
| POST   | `/auth/login`    | Authenticate using Passport    |
| POST   | `/auth/logout`   | Logout and destroy the session |

### Protected Routes

| Method | Route           | Description                    |
| ------ | --------------- | ------------------------------ |
| GET    | `/protected`    | Verify authenticated access    |
| GET    | `/auth/profile` | Display personal profile       |
| GET    | `/auth/me`      | Return authenticated user data |

### Administrator Routes

| Method | Route                  | Description                 |
| ------ | ---------------------- | --------------------------- |
| GET    | `/auth/admin`          | Verify administrator access |
| POST   | `/users`               | Create a user               |
| PUT    | `/users/:userId`       | Update a user               |
| DELETE | `/users/:userId`       | Delete a user               |
| POST   | `/articles`            | Create an article           |
| PUT    | `/articles/:articleId` | Update an article           |
| DELETE | `/articles/:articleId` | Delete an article           |

## Role-Based Access Control

| Permission              | Guest | User | Admin |
| ----------------------- | ----- | ---- | ----- |
| Browse users            | Yes   | Yes  | Yes   |
| Read articles           | Yes   | Yes  | Yes   |
| Change theme            | Yes   | Yes  | Yes   |
| Access personal profile | No    | Yes  | Yes   |
| Access protected route  | No    | Yes  | Yes   |
| Manage users            | No    | No   | Yes   |
| Manage articles         | No    | No   | Yes   |
| Access admin route      | No    | No   | Yes   |

## Security

The application implements the following security mechanisms:

- Password hashing with bcryptjs.
- Password length and input validation.
- Duplicate account prevention.
- Server-side authentication sessions.
- HttpOnly session cookies.
- Secure cookies in production.
- SameSite=Lax cookie configuration.
- Session destruction during logout.
- Role-based access control.
- Environment-based secret management.
- Protection against unsafe theme redirects.
- Sanitized authentication responses.
- Centralized error handling.

Production environments require HTTPS for Secure session cookies.

## Project Structure

```text
Homework64/
├── public/
│   ├── css/
│   └── favicon.ico
├── src/
│   ├── config/
│   │   ├── passport.js
│   │   ├── seedAdmin.js
│   │   └── session.js
│   ├── controllers/
│   ├── data/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── app.js
├── tests/
│   ├── homework64.test.js
│   └── coverage.test.js
├── views/
│   ├── ejs/
│   └── pug/
├── .gitignore
├── package.json
├── package-lock.json
├── server.js
├── test.js
└── README.md
```

## Testing

The application uses the built-in Node.js Test Runner and Supertest for automated unit and integration testing.

Run all tests:

```bash
npm test
```

Run advanced coverage tests:

```bash
node --test tests/coverage.test.js
```

Generate a code coverage report:

```bash
npm run test:coverage
```

### Test Coverage Areas

- Public and protected routes.
- User registration and validation.
- Passport Local Strategy.
- Authentication and authorization.
- User serialization and deserialization.
- Session persistence.
- Session cookie security.
- Administrator initialization.
- Role-based access control.
- Users CRUD operations.
- Articles CRUD operations.
- Password hashing and verification.
- Duplicate account prevention.
- Theme validation and redirects.
- Static files and template rendering.
- Error handling.
- Logout and session destruction.
- Edge cases and exceptional scenarios.

### Final Test Results

| Metric         |        Result |
| -------------- | ------------: |
| Total tests    |           183 |
| Passed         |           183 |
| Failed         |             0 |
| Test suites    |            20 |
| Cancelled      |             0 |
| Skipped        |             0 |
| TODO           |             0 |
| Test pass rate |          100% |
| Execution time | 23.96 seconds |

```text
tests 183
suites 20
pass 183
fail 0
cancelled 0
skipped 0
todo 0
duration_ms 23962.9894
```

### Testing Improvements

| Metric         | Before | After |
| -------------- | -----: | ----: |
| Total tests    |    119 |   183 |
| Test suites    |     13 |    20 |
| Passed tests   |    119 |   183 |
| Failed tests   |      0 |     0 |
| Test pass rate |   100% |  100% |

64 additional tests were implemented to improve code coverage, validate edge cases and verify security-related functionality.

All 183 automated tests pass successfully.

## Available Scripts

| Command                 | Description                   |
| ----------------------- | ----------------------------- |
| `npm start`             | Start the application         |
| `npm run dev`           | Start development mode        |
| `npm test`              | Run all automated tests       |
| `npm run test:coverage` | Generate code coverage report |

## Current Limitations

- User accounts and application data are stored in memory.
- Sessions use the default express-session MemoryStore.
- Application data and sessions are reset after a server restart.
- Production deployment requires a persistent database, a production-ready session store and HTTPS.

## Future Improvements

- PostgreSQL or MongoDB integration.
- Redis session storage.
- Google and Facebook OAuth authentication.
- Email verification.
- Password recovery.
- CSRF protection.
- Rate limiting.
- Production deployment.
- CI/CD integration.

## Project Status

**Completed**

All mandatory assignment requirements have been implemented:

- [x] Node.js and Express.js.
- [x] Passport.js integration.
- [x] Passport Local Strategy.
- [x] User registration.
- [x] User login and logout.
- [x] Express session management.
- [x] HttpOnly and Secure cookies.
- [x] Protected route `/protected`.
- [x] Authentication middleware.
- [x] Automated testing.
- [x] Advanced code coverage testing.
- [x] Project documentation.

## Author

**GitHub:** https://github.com/mmf2003/Homework64.git
