import { ConvexAuthProvider } from "@convex-dev/auth/react";
import { createRoot } from "react-dom/client";
import { convex } from "@/lib/convex";
import App from "./App";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <ConvexAuthProvider client={convex}>
    <App />
  </ConvexAuthProvider>
);
