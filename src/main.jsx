
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./index.css";

createRoot(document.getElementById("root")).render(<App />);

// Daftarkan Service Worker pada production.
if (
  import.meta.env.PROD &&
  "serviceWorker" in navigator
) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.js", { scope: "/" })
      .then((registration) => {
        console.log(
          "SIPZY PWA berhasil didaftarkan:",
          registration.scope
        );
      })
      .catch((error) => {
        console.error(
          "SIPZY Service Worker gagal:",
          error
        );
      });
  }, { once: true });
}
