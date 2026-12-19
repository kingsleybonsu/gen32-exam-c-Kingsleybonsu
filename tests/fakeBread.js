// A pretend Bread model that keeps its data in memory. The tests use it instead of a real database.
// Students: you do not need to edit this file.
function makeBread(opts = {}) {
    let rows = [
        { _id: "f1", name: "Sugarbread", price: 45, status: "plain", inStock: true, createdAt: new Date("2026-01-01") },
        { _id: "f2", name: "Teabread", price: 30, status: "plain", inStock: true, createdAt: new Date("2026-01-03") },
        { _id: "f3", name: "Rye", price: 80, status: "sweet", inStock: false, createdAt: new Date("2026-01-02") },
    ];
    let next = 4;
    const invalid = (message) => Object.assign(new Error(message), { name: "ValidationError" });
    const checkId = (id) => {
        if (!/^f\d+$/.test(id)) throw Object.assign(new Error("Cast to ObjectId failed"), { name: "CastError" });
    };
    const boom = () => new Error("connect ECONNREFUSED mongodb://admin:hunter2@cluster0");

    return {
        find(filter = {}) {
            if (opts.failFind) throw boom();
            const found = rows
                .filter((r) => Object.entries(filter).every(([k, v]) => r[k] === v))
                .map((r) => ({ ...r }));
            return {
                sort(spec) {
                    const [[key, dir]] = Object.entries(spec);
                    return Promise.resolve([...found].sort((a, b) => (a[key] > b[key] ? 1 : -1) * dir));
                },
                then: (ok, bad) => Promise.resolve(found).then(ok, bad),
            };
        },
        async findById(id) {
            checkId(id);
            const row = rows.find((r) => r._id === id);
            return row ? { ...row } : null;
        },
        async create(data) {
            if (!data.name || !String(data.name).trim()) throw invalid("Name is required");
            if (data.price !== undefined && data.price < 0) throw invalid("Price cannot be negative");
            const defined = Object.fromEntries(Object.entries(data).filter(([, v]) => v !== undefined));
            const row = {
                _id: "f" + next++, price: 0, status: "plain", inStock: true, createdAt: new Date(),
                ...defined, name: String(data.name).trim(),
            };
            rows.push(row);
            return { ...row };
        },
        async findByIdAndUpdate(id, update, options = {}) {
            checkId(id);
            const row = rows.find((r) => r._id === id);
            if (!row) return null;
            const before = { ...row };
            Object.assign(row, update);
            return options.new ? { ...row } : before;
        },
        async findByIdAndDelete(id) {
            checkId(id);
            const row = rows.find((r) => r._id === id);
            if (!row) return null;
            rows = rows.filter((r) => r._id !== id);
            return { ...row };
        },
    };
}
module.exports = { makeBread };
