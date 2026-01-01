import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const nav = useNavigate();

  const login = async () => {
    const res = await axios.post("http://localhost:5000/api/login", form);

    if (res.data.role === "admin") nav("/admin");
    else if (res.data.role === "shop") nav("/shop");
    else if (res.data.role === "customer") nav("/customer");
    else alert("Invalid Credentials");
  };

  return (
    <div>
      <h2>Login</h2>
      <input placeholder="Email" onChange={e => setForm({...form, email: e.target.value})} />
      <input placeholder="Password" type="password" onChange={e => setForm({...form, password: e.target.value})} />
      <button onClick={login}>Login</button>
      <p onClick={() => nav("/register")} style={{cursor:"pointer"}}>Already new? Register here</p>
    </div>
  );
}
