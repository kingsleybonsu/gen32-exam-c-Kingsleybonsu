import { formatPrice, basketTotal, filterBread } from "../client/src/utils";

describe("Client: helper functions", () => {
    test("1. formatPrice shows the cedi sign and 2 decimals", () => {
        expect(formatPrice(45)).toBe("GH₵ 45.00");
        expect(formatPrice(7.5)).toBe("GH₵ 7.50");
    });

    test("2. basketTotal multiplies price by pieces", () => {
        const basket = [{ bread: { price: 45 }, pieces: 2 }, { bread: { price: 30 }, pieces: 1 }];
        expect(basketTotal(basket)).toBe(120);
    });

    test("3. basketTotal of an empty basket is 0", () => {
        expect(basketTotal([])).toBe(0);
    });

    test("4. filterBread ignores capital letters", () => {
        const list = [{ name: "Sugarbread" }, { name: "Teabread" }];
        expect(filterBread(list, "TEAB").map((f) => f.name)).toEqual(["Teabread"]);
    });

    test("5. filterBread ignores extra spaces around the text", () => {
        const list = [{ name: "Sugarbread" }, { name: "Teabread" }];
        expect(filterBread(list, "  suga ").map((f) => f.name)).toEqual(["Sugarbread"]);
    });

    test("6. filterBread with empty text keeps everything", () => {
        const list = [{ name: "Sugarbread" }, { name: "Teabread" }];
        expect(filterBread(list, "")).toHaveLength(2);
    });
});
