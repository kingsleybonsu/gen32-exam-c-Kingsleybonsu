import { createRoot } from "react-dom/client";
import App from "./App";
import { createApi } from "./api";

const api = createApi(import.meta.env.VITE_API_URL);

createRoot(document.getElementById("root")).render(<App api={api} />);
