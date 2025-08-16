import mongoDb from "../db/mongo.js";

export const MessageModel = mongoDb.collection("messages");
