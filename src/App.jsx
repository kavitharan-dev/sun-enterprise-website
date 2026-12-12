import parse from "html-react-parser";
import markup from "./markup.html?raw";

// The page markup is rendered by React from the same HTML, so the design stays identical.
export default function App() {
  return <>{parse(markup)}</>;
}
