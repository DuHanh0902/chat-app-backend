import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { MessageModel } from "../models/message.js";

const router = express.Router();

// Đảm bảo thư mục uploads tồn tại (khi chạy container lần đầu)
const UPLOAD_DIR = "uploads";
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

// Multer cấu hình lưu file lên disk
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || "");
    const safeBase = (file.originalname || "file")
      .replace(ext, "")
      .replace(/[^a-zA-Z0-9-_]/g, "_")
      .slice(0, 60);
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, `${safeBase}-${unique}${ext}`);
  }
});
const upload = multer({
  storage,
});

// 📤 Upload 1 file + lưu message vào Mongo
router.post("/upload", upload.single("file"), async (req, res) => {
  try {
    const { conversation_id, sender_id, content = "" } = req.body;
    const file = req.file;

    if (!conversation_id || !sender_id) {
      return res.status(400).json({ error: "conversation_id và sender_id là bắt buộc" });
    }
    if (!file) {
      return res.status(400).json({ error: "Thiếu file upload" });
    }

    const isImage = file.mimetype?.startsWith("image/");
    const publicUrl = `${req.protocol}://${req.get("host")}/uploads/${file.filename}`;

    const doc = {
      conversation_id: String(conversation_id), // giữ dạng string để đơn giản hóa
      sender_id: String(sender_id),
      type: isImage ? "image" : "file",
      content,
      attachments: [
        {
          filename: file.originalname,
          mimetype: file.mimetype,
          url: publicUrl,
          size: file.size
        }
      ],
      created_at: new Date()
    };

    const insertResult = await MessageModel.insertOne(doc);
    return res.json({ success: true, message: { _id: insertResult.insertedId, ...doc } });
  } catch (err) {
    console.error("Upload error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// 📥 Lấy danh sách messages của 1 conversation (kèm text/file/image)
router.get("/:conversationId", async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { page = 1, limit = 20 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const cursor = MessageModel.find({ conversation_id: String(conversationId) })
      .sort({ created_at: 1 })
      .skip(skip)
      .limit(Number(limit));

    const messages = await cursor.toArray();
    return res.json({ success: true, messages });
  } catch (err) {
    console.error("Fetch messages error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
