import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGO_URI || "mongodb://localhost:27017");
await client.connect();

const mongoDb = client.db("chat_app");

export default mongoDb;
