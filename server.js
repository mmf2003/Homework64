import "dotenv/config";

import app from "./src/app.js";
import { seedAdmin } from "./src/config/seedAdmin.js";

const PORT = process.env.PORT || 3000;

async function startServer() {
    try {
        // Initialize administrator.
        await seedAdmin();

        // Start Express server.
        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error("Failed to start server:", error.message);

        process.exit(1);
    }
}

startServer();
