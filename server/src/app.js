import express from "express";
import messagesRoute from "./routes/messages.js";

const app = express();
app.use(express.json());

// Public serve thư mục uploads (để client truy cập ảnh/file)
app.use("/uploads", express.static("uploads"));

// Health check
app.get("/", (req, res) => res.send("🚀 Chat API is running"));

// Routes
app.use("/messages", messagesRoute);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
