import mysql from "mysql2/promise";

const pool = mysql.createPool({
  host: process.env.MYSQL_HOST || "localhost",
  user: process.env.MYSQL_USER || "chat_user",
  password: process.env.MYSQL_PASSWORD || "chat_pass",
  database: process.env.MYSQL_DATABASE || "chat_app",
});

export default pool;
