/** @jest-environment jsdom */
import { render, screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../client/src/App";

const seed = [
    { _id: "f1", name: "Sugarbread", price: 45, status: "plain", inStock: true },
    { _id: "f2", name: "Teabread", price: 30, status: "plain", inStock: true },
    { _id: "f3", name: "Rye", price: 80, status: "sweet", inStock: false },
].map((f) => Object.freeze(f));
Object.freeze(seed);

function makeApi(opts = {}) {
    return {
        getBread: jest.fn(() => (opts.failGet ? Promise.reject(new Error("network down")) : Promise.resolve(seed))),
        addBread: jest.fn(async (data) => ({ _id: "f9", status: "plain", inStock: true, ...data })),
        removeBread: jest.fn(async () => null),
    };
}
const card = (name) => screen.getByText(name).closest("li");
const addButton = (name) => within(card(name)).getByRole("button", { name: "Add to basket" });
async function loaded(api = makeApi()) {
    render(<App api={api} />);
    await screen.findByText("Sugarbread");
    return api;
}

describe("Client: the React app", () => {
    test("1. shows Loading... and then the bread", async () => {
        render(<App api={makeApi()} />);
        expect(screen.getByText(/loading/i)).toBeInTheDocument();
        expect(await screen.findByText("Sugarbread")).toBeInTheDocument();
        expect(screen.getByText("Rye")).toBeInTheDocument();
        expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
    });

    test("2. if loading fails, an error message is shown", async () => {
        render(<App api={makeApi({ failGet: true })} />);
        expect(await screen.findByRole("alert")).toHaveTextContent("Could not load bread");
        expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
    });

    test("3. prices are shown with the cedi sign and 2 decimals", async () => {
        await loaded();
        expect(within(card("Sugarbread")).getByText("GH₵ 45.00")).toBeInTheDocument();
    });

    test("4. a sold-out bread shows a Sold out badge and its button is disabled", async () => {
        await loaded();
        expect(within(card("Rye")).getByText("Sold out")).toBeInTheDocument();
        expect(addButton("Rye")).toBeDisabled();
        expect(addButton("Sugarbread")).toBeEnabled();
    });

    test("5. clicking Add to basket puts the bread in the basket (once per click)", async () => {
        const user = userEvent.setup();
        await loaded();
        expect(screen.getByText("Your basket is empty.")).toBeInTheDocument();
        await user.click(addButton("Sugarbread"));
        expect(screen.getByText("Sugarbread x 1 pc")).toBeInTheDocument();
        expect(screen.getByText("Total: GH₵ 45.00")).toBeInTheDocument();
    });

    test("6. adding the same bread again makes it 2 pc on ONE line", async () => {
        const user = userEvent.setup();
        await loaded();
        await user.click(addButton("Sugarbread"));
        await user.click(addButton("Sugarbread"));
        expect(screen.getAllByText(/Sugarbread x/)).toHaveLength(1);
        expect(screen.getByText("Sugarbread x 2 pc")).toBeInTheDocument();
        expect(screen.getByText("Total: GH₵ 90.00")).toBeInTheDocument();
    });

    test("7. the total adds up different bread", async () => {
        const user = userEvent.setup();
        await loaded();
        await user.click(addButton("Sugarbread"));
        await user.click(addButton("Teabread"));
        expect(screen.getByText("Total: GH₵ 75.00")).toBeInTheDocument();
    });

    test("8. Clear basket empties the basket and the total", async () => {
        const user = userEvent.setup();
        await loaded();
        await user.click(addButton("Sugarbread"));
        await user.click(screen.getByRole("button", { name: "Clear basket" }));
        expect(screen.getByText("Your basket is empty.")).toBeInTheDocument();
        expect(screen.getByText("Total: GH₵ 0.00")).toBeInTheDocument();
    });

    test("9. the search box filters the bread (any capitals, extra spaces)", async () => {
        const user = userEvent.setup();
        await loaded();
        await user.type(screen.getByLabelText("Search bread"), "  TEAB ");
        expect(screen.getByText("Teabread")).toBeInTheDocument();
        expect(screen.queryByText("Sugarbread")).not.toBeInTheDocument();
    });

    test("10. a search with no match shows a friendly message", async () => {
        const user = userEvent.setup();
        await loaded();
        await user.type(screen.getByLabelText("Search bread"), "zzzzzz");
        expect(screen.getByText("No bread matches your search.")).toBeInTheDocument();
    });

    test("11. adding a bread sends the trimmed name and a numeric price, shows it, and clears the form", async () => {
        const user = userEvent.setup();
        const api = await loaded();
        await user.type(screen.getByLabelText("Bread name"), "  Wheatbread  ");
        await user.type(screen.getByLabelText("Price"), "38");
        await user.click(screen.getByRole("button", { name: "Add bread" }));
        expect(await screen.findByText("Wheatbread")).toBeInTheDocument();
        expect(api.addBread).toHaveBeenCalledWith({ name: "Wheatbread", price: 38 });
        expect(screen.getByLabelText("Bread name")).toHaveValue("");
    });

    test("12. an empty bread name is never sent", async () => {
        const user = userEvent.setup();
        const api = await loaded();
        await user.type(screen.getByLabelText("Bread name"), "   ");
        await user.click(screen.getByRole("button", { name: "Add bread" }));
        expect(api.addBread).not.toHaveBeenCalled();
    });

    test("13. deleting a bread calls the API, removes the card and takes it out of the basket", async () => {
        const user = userEvent.setup();
        const api = await loaded();
        await user.click(addButton("Sugarbread"));
        await user.click(screen.getByRole("button", { name: "Delete Sugarbread" }));
        await waitFor(() => expect(screen.queryByText("Sugarbread")).not.toBeInTheDocument());
        expect(api.removeBread).toHaveBeenCalledWith("f1");
        expect(screen.queryByText(/Sugarbread x/)).not.toBeInTheDocument();
    });

    test("14. Tailwind: a responsive grid (1, 2 on md, 3 on lg) of rounded, padded, shadowed cards", async () => {
        await loaded();
        const grid = card("Sugarbread").parentElement;
        ["grid", "grid-cols-1", "md:grid-cols-2", "lg:grid-cols-3"].forEach((c) => expect(grid.classList.contains(c)).toBe(true));
        const classes = Array.from(card("Sugarbread").classList);
        expect(classes.some((c) => c.startsWith("rounded"))).toBe(true);
        expect(classes.some((c) => c.startsWith("p-"))).toBe(true);
        expect(classes.some((c) => c.startsWith("shadow"))).toBe(true);
    });
});
