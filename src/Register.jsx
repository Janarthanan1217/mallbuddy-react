import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const nav = useNavigate();

  const register = async () => {
    await axios.post("http://localhost:5000/api/register", form);
    alert("Registered successfully");
    nav("/login");
  };

  return (
    <div>
      <h2>Register</h2>
      <input placeholder="Name" onChange={e => setForm({...form, name: e.target.value})} />
      <input placeholder="Email" onChange={e => setForm({...form, email: e.target.value})} />
      <input placeholder="Password" type="password" onChange={e => setForm({...form, password: e.target.value})} />
      <button onClick={register}>Register</button>
      <p onClick={() => nav("/login")} style={{cursor:"pointer"}}>Already registered? Login</p>
    </div>
  );
}
