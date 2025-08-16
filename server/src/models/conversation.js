import pool from "../db/mysql.js";

export async function getConversationsByUser(userId) {
  const [rows] = await pool.query(
    "SELECT * FROM conversations WHERE id IN (SELECT conversation_id FROM conversation_members WHERE user_id = ?)",
    [userId]
  );
  return rows;
}
