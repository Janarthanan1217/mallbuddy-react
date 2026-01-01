import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";

export default function ShopDashboard() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({ name: "", price: "", category: "", floor: "" });
  const [search, setSearch] = useState("");
  const [editId, setEditId] = useState(null);

  const [categories, setCategories] = useState([]); // dynamic categories

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  // Fetch products for the logged-in shop
  const fetchProducts = async () => {
    const res = await axios.get("http://localhost:5000/api/products");
    setProducts(res.data);
  };

  // Fetch categories from DB
  const fetchCategories = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/categories");
      setCategories(res.data);
    } catch (err) {
      console.error("Error fetching categories:", err);
    }
  };

  const handleSubmit = async () => {
    if (!form.name || !form.price || !form.category || !form.floor) {
      alert("Fill all fields");
      return;
    }

    const payload = { ...form, price: Number(form.price) };

    if (editId) {
      await axios.put(`http://localhost:5000/api/products/${editId}`, payload);
      setEditId(null);
    } else {
      await axios.post("http://localhost:5000/api/products", payload);
    }

    setForm({ name: "", price: "", category: "", floor: "" });
    fetchProducts();
  };

  const handleDelete = async (id) => {
    await axios.delete(`http://localhost:5000/api/products/${id}`);
    fetchProducts();
  };

  const handleEdit = (p) => {
    setEditId(p._id);
    setForm({
      name: p.name,
      price: p.price,
      category: p.category,
      floor: p.floor
    });
  };

  const filteredProducts = useMemo(() => {
    return products.filter((p) =>
      (p.name + p.category + p.floor).toLowerCase().includes(search.toLowerCase())
    );
  }, [products, search]);

  return (
    <div style={{ padding: 20 }}>
      <h2>Shop Dashboard</h2>

      <input
        placeholder="Search..."
        value={search}
        onChange={e => setSearch(e.target.value)}
      />

      <h3>{editId ? "Edit Product" : "Add Product"}</h3>

      <input
        placeholder="Name"
        value={form.name}
        onChange={e => setForm({ ...form, name: e.target.value })}
      />

      <input
        placeholder="Price"
        type="number"
        value={form.price}
        onChange={e => setForm({ ...form, price: e.target.value })}
      />

      {/* Dynamic Category Select */}
      <select
        value={form.category}
        onChange={e => setForm({ ...form, category: e.target.value })}
      >
        <option value="">Select Category</option>
        {categories.map(c => (
          <option key={c._id} value={c.name}>{c.name}</option>
        ))}
      </select>

      <input
        placeholder="Floor"
        value={form.floor}
        onChange={e => setForm({ ...form, floor: e.target.value })}
      />

      <button onClick={handleSubmit}>
        {editId ? "Update" : "Add"} Product
      </button>

      <table border="1" width="100%" style={{ marginTop: 20 }}>
        <thead>
          <tr>
            <th>Name</th><th>Price</th><th>Category</th><th>Floor</th>
            <th>Edit</th><th>Delete</th>
          </tr>
        </thead>
        <tbody>
          {filteredProducts.map(p => (
            <tr key={p._id}>
              <td>{p.name}</td>
              <td>₹{p.price}</td>
              <td>{p.category}</td>
              <td>{p.floor}</td>
              <td><button onClick={() => handleEdit(p)}>Edit</button></td>
              <td><button onClick={() => handleDelete(p._id)}>Delete</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
