import request from "supertest";
import { createApp } from "../server/app";
const { makeBread } = require("./fakeBread");

let app;
beforeEach(() => {
    app = createApp(makeBread());
});

describe("Server: the API", () => {
    test("1. GET /api/bread lists all bread, newest first", async () => {
        const res = await request(app).get("/api/bread");
        expect(res.status).toBe(200);
        expect(res.body.map((f) => f._id)).toEqual(["f2", "f3", "f1"]);
    });

    test("2. GET /api/bread?status=sweet filters by status", async () => {
        const res = await request(app).get("/api/bread?status=sweet");
        expect(res.body.map((f) => f.name)).toEqual(["Rye"]);
    });

    test("3. GET /api/bread?inStock=true shows only bread in stock", async () => {
        const res = await request(app).get("/api/bread?inStock=true");
        expect(res.body.map((f) => f._id)).toEqual(["f2", "f1"]);
    });

    test("4. GET /api/bread/:id returns one bread", async () => {
        const res = await request(app).get("/api/bread/f1");
        expect(res.status).toBe(200);
        expect(res.body.name).toBe("Sugarbread");
    });

    test("5. GET a bread that does not exist is a 404 with a JSON error", async () => {
        const res = await request(app).get("/api/bread/f99");
        expect(res.status).toBe(404);
        expect(res.body).toEqual({ error: "Bread not found" });
    });

    test("6. GET with a badly formed id is a 400 (not a 500)", async () => {
        const res = await request(app).get("/api/bread/abc");
        expect(res.status).toBe(400);
        expect(res.body).toEqual({ error: "Invalid id" });
    });

    test("7. POST creates a bread and answers 201", async () => {
        const res = await request(app).post("/api/bread").send({ name: "  Wheatbread ", price: 38 });
        expect(res.status).toBe(201);
        expect(res.body).toMatchObject({ name: "Wheatbread", price: 38 });
        const list = await request(app).get("/api/bread");
        expect(list.body).toHaveLength(4);
    });

    test("8. POST only saves the allowed fields (no isAdmin, no chosen _id)", async () => {
        const res = await request(app).post("/api/bread").send({ name: "Wheatbread", isAdmin: true, _id: "hack" });
        expect(res.body).not.toHaveProperty("isAdmin");
        expect(res.body._id).not.toBe("hack");
    });

    test("9. POST without a name is a 400 with the validation message", async () => {
        const res = await request(app).post("/api/bread").send({ price: 10 });
        expect(res.status).toBe(400);
        expect(res.body).toEqual({ error: "Name is required" });
    });

    test("10. POST with a negative price is a 400", async () => {
        const res = await request(app).post("/api/bread").send({ name: "Wheatbread", price: -5 });
        expect(res.status).toBe(400);
        expect(res.body).toEqual({ error: "Price cannot be negative" });
    });

    test("11. POST with broken JSON is a 400 JSON error (not an HTML page)", async () => {
        const res = await request(app).post("/api/bread").set("Content-Type", "application/json").send('{"name": "Broken');
        expect(res.status).toBe(400);
        expect(res.headers["content-type"]).toMatch(/json/);
        expect(typeof res.body.error).toBe("string");
    });

    test("12. PATCH /:id/stock changes inStock and returns the UPDATED bread", async () => {
        const res = await request(app).patch("/api/bread/f1/stock").send({ inStock: false });
        expect(res.status).toBe(200);
        expect(res.body.inStock).toBe(false);
    });

    test("13. PATCH on a missing bread is a 404", async () => {
        const res = await request(app).patch("/api/bread/f99/stock").send({ inStock: false });
        expect(res.status).toBe(404);
        expect(res.body).toEqual({ error: "Bread not found" });
    });

    test("14. DELETE removes the bread and answers 204", async () => {
        const res = await request(app).delete("/api/bread/f1");
        expect(res.status).toBe(204);
        const after = await request(app).get("/api/bread/f1");
        expect(after.status).toBe(404);
    });

    test("15. DELETE on a missing bread is a 404", async () => {
        const res = await request(app).delete("/api/bread/f99");
        expect(res.status).toBe(404);
    });

    test("16. an unknown URL gives a 404 JSON error", async () => {
        const res = await request(app).get("/api/nothing-here");
        expect(res.status).toBe(404);
        expect(res.headers["content-type"]).toMatch(/json/);
        expect(res.body.error).toMatch(/not found/i);
    });

    test("17. an unexpected database error is a 500 that does NOT leak details", async () => {
        const broken = createApp(makeBread({ failFind: true }));
        const res = await request(broken).get("/api/bread");
        expect(res.status).toBe(500);
        expect(res.body).toEqual({ error: "Server error" });
        expect(JSON.stringify(res.body)).not.toMatch(/hunter2|mongodb|ECONNREFUSED/);
    });
});
