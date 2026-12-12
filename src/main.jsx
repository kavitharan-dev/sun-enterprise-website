import { StrictMode, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import App from "./App.jsx";

const root = createRoot(document.getElementById("root"));
flushSync(() => {
  root.render(
    <StrictMode>
      <App />
    </StrictMode>
  );
});

// The page behaviour (basket, quote form, hero scrub, reveal, menu) runs once the markup is in the DOM.
import("./legacy/main.js");
