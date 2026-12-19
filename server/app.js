import express from "express";
import cors from "cors";

// The Express app. The Bread model is passed in, so the tests can give it a fake one.
export function createApp(Bread, { clientUrl } = {}) {
    const app = express();

    app.use(express.json());
    app.use((req, res, next) => {
        res.header("Access-Control-Allow-Origin", clientUrl || "*");
        res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
        res.header("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS");
        if (req.method === "OPTIONS") return res.sendStatus(204);
        next();
    });
    app.use(cors({ origin: clientUrl || true }));

    app.get("/health", (req, res) => {
        res.json({ status: "ok" });
    });

    // GET /api/bread?status=sweet&inStock=true   newest first
    app.get("/api/bread", async (req, res, next) => {
        try {
            const filter = {};
            if (req.query.status) filter.status = req.query.status;
            if (req.query.inStock !== undefined) filter.inStock = req.query.inStock === "true";
            const bread = await Bread.find(filter).sort({ createdAt: -1 });
            res.json(bread);
        } catch (error) {
            next(error);
        }
    });

    app.get("/api/bread/:id", async (req, res, next) => {
        try {
            const bread = await Bread.findById(req.params.id);
            if (!bread) return res.status(404).json({ error: "Bread not found" });
            res.json(bread);
        } catch (error) {
            next(error);
        }
    });

    // Only name, price, status and inStock may be set by the client
    app.post("/api/bread", async (req, res, next) => {
        try {
            const allowed = {};
            ["name", "price", "status", "inStock"].forEach((key) => {
                if (req.body[key] !== undefined) allowed[key] = req.body[key];
            });
            const bread = await Bread.create(allowed);
            res.status(201).json(bread);
        } catch (error) {
            next(error);
        }
    });

    // PATCH /api/bread/:id/stock   body: { inStock: false }
    app.patch("/api/bread/:id/stock", async (req, res, next) => {
        try {
            const bread = await Bread.findByIdAndUpdate(
                req.params.id,
                { inStock: req.body.inStock },
                { new: true }
            );
            if (!bread) return res.status(404).json({ error: "Bread not found" });
            res.json(bread);
        } catch (error) {
            next(error);
        }
    });

    app.delete("/api/bread/:id", async (req, res, next) => {
        try {
            const bread = await Bread.findByIdAndDelete(req.params.id);
            if (!bread) return res.status(404).json({ error: "Bread not found" });
            res.status(204).send();
        } catch (error) {
            next(error);
        }
    });

    app.use((req, res) => {
        res.status(404).json({ error: "Route not found" });
    });

    app.use((error, req, res, next) => {
        if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
            return res.status(400).json({ error: "Invalid JSON" });
        }
        if (error.name === "CastError") {
            return res.status(400).json({ error: "Invalid id" });
        }
        if (error.name === "ValidationError") {
            return res.status(400).json({ error: error.message });
        }
        res.status(500).json({ error: "Server error" });
    });

    return app;
}
