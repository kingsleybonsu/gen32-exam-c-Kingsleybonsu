import Bread from "../server/models/Bread";

// validate() resolves when the bread is fine, and rejects with the problems when it is not
const problems = (doc) => doc.validate().then(() => null, (error) => error);

describe("Server: the Bread schema", () => {
    test("1. a valid bread passes and gets its default values", async () => {
        const bread = new Bread({ name: "Sugarbread" });
        expect(await problems(bread)).toBeNull();
        expect(bread.price).toBe(0);
        expect(bread.status).toBe("plain");
        expect(bread.inStock).toBe(true);
    });

    test("2. name is required", async () => {
        const error = await problems(new Bread({}));
        expect(error.errors.name).toBeDefined();
    });

    test("3. name must be at least 3 characters, and is trimmed", async () => {
        expect((await problems(new Bread({ name: "Ab" }))).errors.name).toBeDefined();
        expect(new Bread({ name: "  Waakye  " }).name).toBe("Waakye");
    });

    test("4. price cannot be negative", async () => {
        const error = await problems(new Bread({ name: "Sugarbread", price: -5 }));
        expect(error.errors.price).toBeDefined();
    });

    test("5. status must be plain or sweet", async () => {
        expect((await problems(new Bread({ name: "Sugarbread", status: "burnt" }))).errors.status).toBeDefined();
        expect(await problems(new Bread({ name: "Sugarbread", status: "sweet" }))).toBeNull();
    });

    test("6. the schema adds createdAt and updatedAt automatically", () => {
        expect(Bread.schema.options.timestamps).toBeTruthy();
    });
});
