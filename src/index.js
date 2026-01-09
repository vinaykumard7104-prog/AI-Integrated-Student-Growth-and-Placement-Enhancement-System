// src/index.js
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./styles/index.css";
import { ThemeProvider } from "./context/ThemeProvider";
import { AuthProvider } from "./auth/AuthProvider";
import "./styles/theme.css"; 

document.body.classList.add("dark-mode"); 

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <ThemeProvider>
    <AuthProvider>
      <App />
    </AuthProvider>
  </ThemeProvider>
);
