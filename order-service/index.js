const express = require("express");
const axios = require("axios");
const { Sequelize, DataTypes } = require("sequelize");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

// ⚠️ ĐỔI password MySQL giống product-service của bạn (root/root)
const sequelize = new Sequelize("order_db", "root", "root", {
    host: "mysql",
    dialect: "mysql"
});

// Model Order
const Order = sequelize.define("Order", {
    productId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    quantity: {
        type: DataTypes.INTEGER,
        allowNull: false
    }
});

// Tạo bảng nếu chưa có
sequelize.sync();

app.get("/", (req, res) => {
    res.send("Order Service Running");
});

// 🔥 API tạo đơn hàng (GỌI SANG PRODUCT SERVICE)
app.post("/orders", async (req, res) => {
    try {
        const { productId, quantity } = req.body;

        // Gọi sang Product Service
        const productResponse = await axios.get(
            `http://localhost:3002/products/${productId}`
        );

        const product = productResponse.data;

        if (!product) {
            return res.status(404).json({
                message: "Sản phẩm không tồn tại"
            });
        }

        // Kiểm tra tồn kho
        if (product.stock < quantity) {
            return res.status(400).json({
                message: "Không đủ hàng trong kho"
            });
        }

        // Tạo đơn hàng
        const order = await Order.create({
            productId,
            quantity
        });

        res.json({
            message: "Tạo đơn hàng thành công",
            order,
            product
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Lỗi khi tạo đơn hàng",
            error: error.message
        });
    }
});

// Lấy tất cả đơn hàng
app.get("/orders", async (req, res) => {
    const orders = await Order.findAll();
    res.json(orders);
});

app.listen(3003, () => {
    console.log("Order Service running on port 3003");
});