import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";

export default function MallAdmin() {
  // ================= Shops =================
  const [shops, setShops] = useState([]);
  const [shopForm, setShopForm] = useState({ shopName: "", email: "", password: "" });
  const [shopSearch, setShopSearch] = useState("");
  const [shopEditId, setShopEditId] = useState(null);

  // ================= Categories =================
  const [categories, setCategories] = useState([]);
  const [newCat, setNewCat] = useState("");
  const [editCatId, setEditCatId] = useState(null);
  const [editCatName, setEditCatName] = useState("");

  useEffect(() => {
    fetchShops();
    fetchCategories();
  }, []);

  // ================= Fetch Functions =================
  const fetchShops = async () => {
    const res = await axios.get("http://localhost:5000/api/shops");
    setShops(res.data);
  };

  const fetchCategories = async () => {
    const res = await axios.get("http://localhost:5000/api/categories");
    setCategories(res.data);
  };

  // ================= Shop CRUD =================
  const handleShopSubmit = async () => {
    if (shopEditId) {
      await axios.put(`http://localhost:5000/api/shops/${shopEditId}`, shopForm);
      setShopEditId(null);
    } else {
      await axios.post("http://localhost:5000/api/shops", shopForm);
    }
    setShopForm({ shopName: "", email: "", password: "" });
    fetchShops();
  };

  const handleShopDelete = async (id) => {
    await axios.delete(`http://localhost:5000/api/shops/${id}`);
    fetchShops();
  };

  // ================= Category CRUD =================
  const handleCategoryAdd = async () => {
    if (!newCat) return;
    await axios.post("http://localhost:5000/api/categories", { name: newCat });
    setNewCat("");
    fetchCategories();
  };

  const handleCategoryEdit = (c) => {
    setEditCatId(c._id);
    setEditCatName(c.name);
  };

  const handleCategoryUpdate = async () => {
    if (!editCatName) return;
    await axios.put(`http://localhost:5000/api/categories/${editCatId}`, { name: editCatName });
    setEditCatId(null);
    setEditCatName("");
    fetchCategories();
  };

  const handleCategoryDelete = async (id) => {
    await axios.delete(`http://localhost:5000/api/categories/${id}`);
    fetchCategories();
  };

  // ================= Filtered Shops =================
  const filteredShops = useMemo(() => {
    return shops.filter(s =>
      (s.shopName + s.email).toLowerCase().includes(shopSearch.toLowerCase())
    );
  }, [shops, shopSearch]);

  return (
    <div style={{ padding: 20 }}>
      <h2>Mall Admin Dashboard</h2>

      {/* ========== Shop Section ========== */}
      <h3>{shopEditId ? "Edit Shop" : "Add Shop"}</h3>
      <input
        placeholder="Shop Name"
        value={shopForm.shopName}
        onChange={e => setShopForm({ ...shopForm, shopName: e.target.value })}
      />
      <input
        placeholder="Email"
        value={shopForm.email}
        onChange={e => setShopForm({ ...shopForm, email: e.target.value })}
      />
      <input
        placeholder="Password"
        value={shopForm.password}
        onChange={e => setShopForm({ ...shopForm, password: e.target.value })}
      />
      <button onClick={handleShopSubmit}>{shopEditId ? "Update" : "Add"} Shop</button>

      <input
        placeholder="Search shop..."
        onChange={e => setShopSearch(e.target.value)}
        style={{ marginLeft: 10 }}
      />

      <table border="1" width="100%" style={{ marginTop: 10 }}>
        <thead>
          <tr>
            <th>Shop</th>
            <th>Email</th>
            <th>Edit</th>
            <th>Delete</th>
          </tr>
        </thead>
        <tbody>
          {filteredShops.map(s => (
            <tr key={s._id}>
              <td>{s.shopName}</td>
              <td>{s.email}</td>
              <td>
                <button onClick={() => { setShopEditId(s._id); setShopForm(s); }}>Edit</button>
              </td>
              <td>
                <button onClick={() => handleShopDelete(s._id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <hr style={{ margin: "20px 0" }} />

      {/* ========== Category Section ========== */}
      <h3>Category Master</h3>

      <input
        placeholder="New Category"
        value={newCat}
        onChange={e => setNewCat(e.target.value)}
      />
      <button onClick={handleCategoryAdd}>Add Category</button>

      <ul style={{ marginTop: 10 }}>
        {categories.map(c => (
          <li key={c._id} style={{ marginBottom: 5 }}>
            {editCatId === c._id ? (
              <>
                <input
                  value={editCatName}
                  onChange={e => setEditCatName(e.target.value)}
                />
                <button onClick={handleCategoryUpdate} style={{ marginLeft: 5 }}>Update</button>
                <button onClick={() => { setEditCatId(null); setEditCatName(""); }} style={{ marginLeft: 5 }}>Cancel</button>
              </>
            ) : (
              <>
                {c.name}
                <button onClick={() => handleCategoryEdit(c)} style={{ marginLeft: 10 }}>Edit</button>
                <button onClick={() => handleCategoryDelete(c._id)} style={{ marginLeft: 5 }}>Delete</button>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
