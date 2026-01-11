import React from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import App from "./App";
import ManagerDashboard from "./ManagerDashboard";
import Auth from "./Auth";

function MainApp() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/manager" element={<ManagerDashboard />} />
        <Route path="/auth" element={<Auth />} />
        <Route path="/" element={<App />} />
      </Routes>
    </BrowserRouter>
  );
}

export default MainApp;
