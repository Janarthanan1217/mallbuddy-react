const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect("mongodb://127.0.0.1:27017/mallbuddy");

// ================= GLOBAL LOGIN SESSION =================
let CURRENT_SHOP = null;

// ================= SCHEMAS =================
const ShopSchema = new mongoose.Schema({
  shopName: String,
  email: String,
  password: String
});
const Shop = mongoose.model("shop_details", ShopSchema);

const UserSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String
});
const User = mongoose.model("user_details", UserSchema);

const ProductSchema = new mongoose.Schema({
  name: String,
  price: Number,
  category: String,
  floor: String,
  shopName: String,
  shopEmail: String
});
const Product = mongoose.model("product_details", ProductSchema);

const CategorySchema = new mongoose.Schema({
  name: String
});
const Category = mongoose.model("category", CategorySchema);

// ================= CATEGORY CRUD =================

// Add Category (Admin only)
app.post("/api/categories", async (req, res) => {
  const { name } = req.body;
  if (await Category.findOne({ name })) return res.json({ msg: "Already exists" });
  const c = new Category({ name });
  await c.save();
  res.json(c);
});

// Get all categories (For shop & customer)
app.get("/api/categories", async (req, res) => {
  res.json(await Category.find());
});

// Update category
app.put("/api/categories/:id", async (req, res) => {
  const { name } = req.body;
  const updated = await Category.findByIdAndUpdate(req.params.id, { name }, { new: true });
  res.json(updated);
});

// Delete category
app.delete("/api/categories/:id", async (req, res) => {
  await Category.findByIdAndDelete(req.params.id);
  res.json({ msg: "Deleted" });
});



// ================= COMBO ENGINE =================
function getAllCombos(items) {
  const result = [];
  const n = items.length;
  for (let mask = 1; mask < (1 << n); mask++) {
    let list = [];
    let total = 0;
    for (let i = 0; i < n; i++) {
      if (mask & (1 << i)) {
        list.push(items[i]);
        total += items[i].price;
      }
    }
    result.push({ items: list, total });
  }
  return result;
}

// ================= COMBO API =================
app.post("/api/combo-engine", async (req, res) => {
  const { category, minBudget, maxBudget } = req.body;
  const products = await Product.find({ category });
  const combos = getAllCombos(products)
    .filter(c => c.total >= minBudget && c.total <= maxBudget)
    .sort((a, b) => a.total - b.total);
  res.json(combos);
});

// ================= PRODUCT CRUD =================
app.post("/api/products", async (req, res) => {
  if (!CURRENT_SHOP)
    return res.status(401).json({ msg: "Shop not logged in" });

  const p = new Product({
    ...req.body,
    shopName: CURRENT_SHOP.shopName,
    shopEmail: CURRENT_SHOP.email
  });

  await p.save();
  res.json(p);
});

app.get("/api/products", async (req, res) => {
  if (!CURRENT_SHOP) return res.json([]);
  res.json(await Product.find({ shopEmail: CURRENT_SHOP.email }));
});

app.put("/api/products/:id", async (req, res) => {
  res.json(await Product.findByIdAndUpdate(req.params.id, req.body, { new: true }));
});

app.delete("/api/products/:id", async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  res.json({ msg: "Deleted" });
});

// ================= AUTH =================
app.post("/api/register", async (req, res) => {
  const { name, email, password } = req.body;
  if (await User.findOne({ email })) return res.json({ msg: "User already exists" });
  await new User({ name, email, password }).save();
  res.json({ msg: "Registered" });
});

app.post("/api/login", async (req, res) => {
  const { email, password } = req.body;

  if (email === "admin" && password === "admin123") {
    CURRENT_SHOP = null;
    return res.json({ role: "admin" });
  }

  const shop = await Shop.findOne({ email, password });
  if (shop) {
    CURRENT_SHOP = shop;
    return res.json({ role: "shop", shopName: shop.shopName });
  }

  const user = await User.findOne({ email, password });
  if (user) {
    CURRENT_SHOP = null;
    return res.json({ role: "customer" });
  }

  res.json({ role: "invalid" });
});

// ================= SHOP CRUD =================
app.post("/api/shops", async (req, res) => {
  const s = new Shop(req.body);
  await s.save();
  res.json(s);
});

app.get("/api/shops", async (req, res) => {
  res.json(await Shop.find());
});

app.put("/api/shops/:id", async (req, res) => {
  res.json(await Shop.findByIdAndUpdate(req.params.id, req.body, { new: true }));
});

app.delete("/api/shops/:id", async (req, res) => {
  await Shop.findByIdAndDelete(req.params.id);
  res.json({ msg: "Deleted" });
});

// ================= START =================
app.listen(5000, () => console.log("MallBuddy Server running on port 5000"));
