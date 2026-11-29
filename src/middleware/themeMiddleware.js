export function themeMiddleware(req, res, next) {
    const savedTheme = req.cookies?.theme;

    // Use light theme by default.
    const theme = savedTheme === "dark" ? "dark" : "light";

    // Make theme available in all PUG and EJS templates.
    res.locals.theme = theme;

    // Save the current page for redirection.
    res.locals.currentPath = req.path;

    next();
}
