/** @jest-environment node */
import request from "supertest";
import { createApp } from "../server/app";
const { makeBread } = require("./fakeBread");
const fs = require("fs");
const path = require("path");

const read = (file) => fs.readFileSync(path.join(__dirname, "..", file), "utf8");
const exists = (file) => fs.existsSync(path.join(__dirname, "..", file));

describe("Deployment and code quality", () => {
    test("1. CORS only allows the front end address it is given", async () => {
        const app = createApp(makeBread(), { clientUrl: "https://bread.vercel.app" });
        const res = await request(app).get("/health").set("Origin", "https://evil.example");
        expect(res.headers["access-control-allow-origin"]).toBe("https://bread.vercel.app");
    });

    test("2. the server takes its port from the environment, with a fallback", () => {
        const code = read("server/index.js");
        expect(code).toMatch(/process\.env\.PORT/);
        expect(code).not.toMatch(/listen\(\s*\d+/);
    });

    test("3. the database address and the front end address come from the environment", () => {
        const code = read("server/index.js");
        expect(code).toMatch(/process\.env\.MONGO_URI/);
        expect(code).toMatch(/process\.env\.CLIENT_URL/);
        expect(code).not.toMatch(/mongodb(\+srv)?:\/\//);
    });

    test("4. no secret or password is typed into the server code", () => {
        for (const file of ["server/index.js", "server/app.js"]) {
            expect(read(file)).not.toMatch(/(secret|password|pass)\w*\s*[:=]\s*["'`]/i);
        }
    });

    test("5. the server does not print passwords or secrets to the console", () => {
        expect(read("server/index.js")).not.toMatch(/console\.log\([^)]*(password|secret|MONGO_URI)/i);
    });

    test("6. server/.gitignore keeps .env and node_modules out of GitHub", () => {
        const lines = read("server/.gitignore").split(/\r?\n/).map((l) => l.trim());
        expect(lines).toContain(".env");
        expect(lines).toContain("node_modules");
    });

    test("7. server/.env.example lists PORT, MONGO_URI, CLIENT_URL and JWT_SECRET with no real secrets", () => {
        expect(exists("server/.env.example")).toBe(true);
        const text = read("server/.env.example");
        ["PORT", "MONGO_URI", "CLIENT_URL", "JWT_SECRET"].forEach((key) => expect(text).toMatch(new RegExp(`^${key}=`, "m")));
        expect(text).not.toMatch(/mongodb(\+srv)?:\/\/[^:\s]+:[^@\s]+@/);
    });

    test("8. the server package.json has a start script that Render can run", () => {
        expect(JSON.parse(read("server/package.json")).scripts.start).toBe("node index.js");
    });

    test("9. the client reads the API address from VITE_API_URL (and has client/.env.example), not localhost", () => {
        const code = read("client/src/main.jsx");
        expect(code).toMatch(/import\.meta\.env\.VITE_API_URL/);
        expect(code).not.toMatch(/localhost/);
        expect(exists("client/.env.example")).toBe(true);
        expect(read("client/.env.example")).toMatch(/^VITE_API_URL=/m);
    });
});
