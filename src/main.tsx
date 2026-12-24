import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

// Mount App into the root element in index.html; App owns the routes and shared providers.
createRoot(document.getElementById("root")!).render(<App />);
