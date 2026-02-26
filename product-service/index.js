const express = require("express");
const { Sequelize, DataTypes } = require("sequelize");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

// ⚠️ ĐỔI password MySQL của bạn
const sequelize = new Sequelize("product_db", "root", "root", {
    host: "mysql",
    dialect: "mysql"
});

// Model Product
const Product = sequelize.define("Product", {
    name: DataTypes.STRING,
    price: DataTypes.FLOAT,
    stock: DataTypes.INTEGER
});

// Tạo bảng nếu chưa có
sequelize.sync();

app.get("/", (req, res) => {
    res.send("Product Service Running");
});

// Tạo sản phẩm
app.post("/products", async (req, res) => {
    const product = await Product.create(req.body);
    res.json(product);
});

// Lấy tất cả sản phẩm
app.get("/products", async (req, res) => {
    const products = await Product.findAll();
    res.json(products);
});

// Lấy sản phẩm theo ID
app.get("/products/:id", async (req, res) => {
    const product = await Product.findByPk(req.params.id);
    res.json(product);
});

app.listen(3002, () => {
    console.log("Product Service running on port 3002");
});