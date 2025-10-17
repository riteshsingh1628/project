const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;
const FILE_PATH = path.join(__dirname, "products.json");

app.use(express.json());

// Helper function to safely read products file
function readProducts() {
  try {
    if (!fs.existsSync(FILE_PATH)) {
      fs.writeFileSync(FILE_PATH, "[]", "utf-8");
    }
    const data = fs.readFileSync(FILE_PATH, "utf-8");
    return JSON.parse(data);
  } catch (err) {
    console.error("Error reading file:", err);
    return [];
  }
}

// Helper function to write products file
function writeProducts(products) {
  try {
    fs.writeFileSync(FILE_PATH, JSON.stringify(products, null, 2));
  } catch (err) {
    console.error("Error writing file:", err);
  }
}

// ✅ GET /products - Return all products
app.get("/products", (req, res) => {
  const products = readProducts();
  res.json(products);
});

// ✅ GET /products/instock - Return only in-stock products (Bonus)
app.get("/products/instock", (req, res) => {
  const products = readProducts();
  const inStockProducts = products.filter(p => p.inStock === true);
  res.json(inStockProducts);
});

// ✅ POST /products - Add a new product
app.post("/products", (req, res) => {
  const { name, price, inStock } = req.body;
  
  if (!name || typeof price !== "number" || typeof inStock !== "boolean") {
    return res.status(400).json({ error: "Invalid product data" });
  }

  const products = readProducts();
  const newId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;

  const newProduct = { id: newId, name, price, inStock };
  products.push(newProduct);
  writeProducts(products);

  res.status(201).json(newProduct);
});

// ✅ PUT /products/:id - Update a product
app.put("/products/:id", (req, res) => {
  const { id } = req.params;
  const { name, price, inStock } = req.body;

  const products = readProducts();
  const productIndex = products.findIndex(p => p.id === parseInt(id));

  if (productIndex === -1) {
    return res.status(404).json({ error: "Product not found" });
  }

  const product = products[productIndex];
  if (name !== undefined) product.name = name;
  if (price !== undefined) product.price = price;
  if (inStock !== undefined) product.inStock = inStock;

  products[productIndex] = product;
  writeProducts(products);

  res.json(product);
});

// ✅ DELETE /products/:id - Delete a product
app.delete("/products/:id", (req, res) => {
  const { id } = req.params;
  const products = readProducts();

  const filtered = products.filter(p => p.id !== parseInt(id));

  if (filtered.length === products.length) {
    return res.status(404).json({ error: "Product not found" });
  }

  writeProducts(filtered);
  res.json({ message: `Product with id ${id} deleted successfully` });
});

// ✅ Handle undefined routes
app.use((req, res) => {
  res.status(404).json({ error: "Endpoint not found" });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
