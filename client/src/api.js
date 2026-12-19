// Talks to the back end. baseUrl is the address of the server.
export function createApi(baseUrl) {
    async function request(path, options) {
        const response = await fetch(baseUrl + path, options);
        let body;
        try {
            body = await response.json();
        } catch (error) {
            body = undefined;
        }
        if (!response.ok) {
            throw new Error(body && body.error ? body.error : "Request failed");
        }
        return body;
    }

    return {
        getBread: () => request("/api/bread"),
        addBread: (data) =>
            request("/api/bread", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            }),
        removeBread: (id) => request("/api/bread/" + id, { method: "DELETE" }),
    };
}
