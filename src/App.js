import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./Login";
import Register from "./Register";
import MallAdmin from "./MallAdmin";
import ShopDashboard from "./ShopDashboard";
import CustomerDashboard from "./CustomerDashboard";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Default landing page → Login */}
        <Route path="/" element={<Navigate to="/login" />} />

        {/* Auth */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Dashboards */}
        <Route path="/admin" element={<MallAdmin />} />
        <Route path="/shop" element={<ShopDashboard />} />
        <Route path="/customer" element={<CustomerDashboard />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
