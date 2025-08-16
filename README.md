# Chat App Backend (Node.js + MySQL + MongoDB + Docker)

Ứng dụng chat cơ bản hỗ trợ: - Quản lý **conversation** trong MySQL -
Lưu **message** trong MongoDB - Gửi/nhận **file, hình ảnh** thông qua
API upload - Chạy hoàn toàn trong **Docker**

------------------------------------------------------------------------

## 📂 Cấu trúc thư mục

    chat-app/
    ├── docker-compose.yml
    ├── init.sql
    ├── package.json
    ├── README.md
    ├── src/
    │   ├── app.js          # entry point Express
    │   ├── db/               # MySQL + MongoDB connection
    │   │   ├── mysql.js
    │   │   └── mongo.js
    │   ├── routes/
    │   │   ├── conversations.js
    │   │   └── messages.js   # GET messages + upload file
    │   └── models/
    │       └── message.js    # MongoDB schema cho message
    ├── uploads/              # thư mục chứa file upload

------------------------------------------------------------------------

## 🚀 Chạy ứng dụng

1.  Khởi động bằng Docker:

    ``` bash
    docker-compose up --build
    ```

2.  Truy cập:

    -   API: <http://localhost:3000>
    -   MySQL: cổng `3306`
    -   MongoDB: cổng `27017`

------------------------------------------------------------------------

## 🗄️ Database

### MySQL (`init.sql`)

-   Lưu **conversation** và thông tin cơ bản.
-   File `init.sql` sẽ tự động chạy khi MySQL container khởi động lần
    đầu.

### MongoDB

-   Lưu **message** với schema:

    ``` js
    {
      conversation_id: ObjectId,
      sender_id: ObjectId,
      type: "text" | "image" | "file",
      content: String,
      attachments: [
        { filename, mimetype, url, size }
      ],
      created_at: Date
    }
    ```

------------------------------------------------------------------------

## 📤 API

### 1. Upload file + tạo message

``` http
POST /api/messages/upload
Content-Type: multipart/form-data

form-data:
- file: (chọn file cần upload)
- conversation_id: <conversationId>
- sender_id: <senderId>
- content: <nội dung tin nhắn nếu có>
```

📌 Ví dụ với `curl`:

``` bash
curl -X POST http://localhost:3000/api/messages/upload   -F "file=@/path/to/image.png"   -F "conversation_id=66cfae7b90abf8e1a4f91c11"   -F "sender_id=66cfae7b90abf8e1a4f91c22"   -F "content=Check this file"
```

Trả về:

``` json
{
  "success": true,
  "message": {
    "_id": "66cfb01290abf8e1a4f91c33",
    "conversation_id": "66cfae7b90abf8e1a4f91c11",
    "sender_id": "66cfae7b90abf8e1a4f91c22",
    "type": "image",
    "content": "Check this file",
    "attachments": [
      {
        "filename": "image.png",
        "mimetype": "image/png",
        "url": "http://localhost:3000/uploads/1692169200000-123456.png",
        "size": 24567
      }
    ],
    "created_at": "2025-08-16T02:00:00.000Z"
  }
}
```

------------------------------------------------------------------------

### 2. Lấy danh sách messages của 1 conversation

``` http
GET /api/messages/:conversationId
```

Ví dụ:

``` bash
curl http://localhost:3000/api/messages/66cfae7b90abf8e1a4f91c11
```

Trả về:

``` json
{
  "success": true,
  "messages": [
    {
      "_id": "66cfb01290abf8e1a4f91c33",
      "type": "image",
      "content": "Check this file",
      "attachments": [
        {
          "filename": "image.png",
          "url": "http://localhost:3000/uploads/1692169200000-123456.png"
        }
      ]
    }
  ]
}
```

------------------------------------------------------------------------

## 📦 Volume

Trong `docker-compose.yml` có mount volumes:

``` yaml
volumes:
  - mysql_data:/var/lib/mysql
  - ./uploads:/usr/src/app/uploads
```

-   `mysql_data`: lưu trữ dữ liệu MySQL (persistent).\
-   `./uploads`: map thư mục `uploads/` để chứa file upload.

------------------------------------------------------------------------

## ✅ Hoàn tất

