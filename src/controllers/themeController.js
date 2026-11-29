export function setTheme(req, res) {
    const { theme, redirectTo } = req.body ?? {};

    if (theme !== "light" && theme !== "dark") {
        return res.status(400).send("Invalid theme");
    }

    res.cookie("theme", theme, {
        maxAge: 30 * 24 * 60 * 60 * 1000,
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
    });

    const allowedPages =
        /^\/(?:(?:users|articles)(?:\/\d+)?|auth\/(?:register|login|profile))$/;

    const redirectPath =
        typeof redirectTo === "string" && allowedPages.test(redirectTo)
            ? redirectTo
            : "/users";

    return res.redirect(303, redirectPath);
}
