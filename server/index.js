import mongoose from "mongoose";
import { createApp } from "./app.js";
import Bread from "./models/Bread.js";

const port = process.env.PORT || 8000;
const app = createApp(Bread, { clientUrl: process.env.CLIENT_URL });

mongoose
    .connect(process.env.MONGO_URI)
    .then(() => {
        app.listen(port);
    })
    .catch((error) => {
        process.exit(1);
    });
