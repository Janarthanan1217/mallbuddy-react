import React, { useState, useEffect } from "react";
import axios from "axios";

export default function CustomerDashboard() {
  const [category, setCategory] = useState("");
  const [categories, setCategories] = useState([]); // fetched from DB
  const [minBudget, setMinBudget] = useState(0);
  const [maxBudget, setMaxBudget] = useState(100);
  const [combos, setCombos] = useState([]);

  // ================= Fetch categories from DB =================
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/categories");
        setCategories(res.data);
      } catch (err) {
        console.error("Error fetching categories:", err);
      }
    };
    fetchCategories();
  }, []);

  // ================= Find Combos =================
  const findCombos = async () => {
    if (!category) return alert("Select a category");
    if (maxBudget <= 0) return alert("Enter valid budget");

    try {
      const res = await axios.post("http://localhost:5000/api/combo-engine", {
        category,
        minBudget,
        maxBudget
      });
      setCombos(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Find Best Combos</h2>

      <div style={{ marginBottom: "10px" }}>
        {/* Dynamic Category Select */}
        <select value={category} onChange={e => setCategory(e.target.value)}>
          <option value="">Select Category</option>
          {categories.map(c => (
            <option key={c._id} value={c.name}>{c.name}</option>
          ))}
        </select>

        <input
          type="number"
          placeholder="Min Budget"
          value={minBudget}
          onChange={e => setMinBudget(Number(e.target.value))}
          style={{ marginLeft: "10px" }}
        />

        <input
          type="number"
          placeholder="Max Budget"
          value={maxBudget}
          onChange={e => setMaxBudget(Number(e.target.value))}
          style={{ marginLeft: "10px" }}
        />

        <button onClick={findCombos} style={{ marginLeft: "10px" }}>
          Find Combos
        </button>
      </div>

      {combos.length === 0 && <p>No combos found</p>}

      {combos.map((combo, i) => (
        <div
          key={i}
          style={{
            border: "2px solid #274b8f",
            borderRadius: "10px",
            margin: "10px 0",
            padding: "10px",
            background: "#f2f6ff"
          }}
        >
          <b>Combo {i + 1}</b>

          {combo.items.map((p, j) => (
            <p key={j}>
              {p.name} – ₹{p.price} – <b>{p.shopName}</b> – Floor {p.floor}
            </p>
          ))}

          <b>Total = ₹{combo.total}</b>
        </div>
      ))}
    </div>
  );
}
