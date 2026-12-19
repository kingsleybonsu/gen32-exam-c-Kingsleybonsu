import mongoose from "mongoose";

const breadSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Name is required"],
        trim: true,
        minlength: [3, "Name must be at least 3 characters"],
        maxlength: [60, "Name must be at most 60 characters"],
    },
    price: {
        type: Number,
        min: [0, "Price cannot be negative"],
        default: 0,
    },
    status: {
        type: String,
        enum: ["plain", "sweet"],
        default: "plain",
    },
    inStock: {
        type: Boolean,
        default: true,
    },
}, { timestamps: true });

export default mongoose.model("Bread", breadSchema);
