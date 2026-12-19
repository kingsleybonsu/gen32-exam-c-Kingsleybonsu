import { createApi } from "../client/src/api";

const BASE = "http://bread.test";
function mockFetch(status, json) {
    global.fetch = jest.fn(async () => ({
        ok: status < 400,
        status,
        json: async () => {
            if (json === undefined) throw new Error("no body");
            return json;
        },
    }));
}
afterEach(() => jest.restoreAllMocks());

describe("Client: the API helper", () => {
    test("1. getBread sends GET to /api/bread and returns the list", async () => {
        mockFetch(200, [{ _id: "f1" }]);
        expect(await createApi(BASE).getBread()).toEqual([{ _id: "f1" }]);
        expect(global.fetch.mock.calls[0][0]).toBe(BASE + "/api/bread");
    });

    test("2. a bad answer throws an Error with the server's message", async () => {
        mockFetch(400, { error: "Name is required" });
        await expect(createApi(BASE).getBread()).rejects.toThrow("Name is required");
    });

    test("3. addBread sends POST with a JSON header and a JSON body", async () => {
        mockFetch(201, { _id: "f9" });
        await createApi(BASE).addBread({ name: "Wheatbread", price: 38 });
        const [url, options] = global.fetch.mock.calls[0];
        expect(url).toBe(BASE + "/api/bread");
        expect(options.method).toBe("POST");
        expect(options.headers["Content-Type"]).toBe("application/json");
        expect(JSON.parse(options.body)).toEqual({ name: "Wheatbread", price: 38 });
    });

    test("4. removeBread sends DELETE to /api/bread/:id", async () => {
        mockFetch(204);
        await createApi(BASE).removeBread("f1");
        const [url, options] = global.fetch.mock.calls[0];
        expect(url).toBe(BASE + "/api/bread/f1");
        expect(options.method).toBe("DELETE");
    });

    test("5. removeBread works when the server answers 204 with no body", async () => {
        mockFetch(204);
        await expect(createApi(BASE).removeBread("f1")).resolves.not.toThrow();
    });
});
