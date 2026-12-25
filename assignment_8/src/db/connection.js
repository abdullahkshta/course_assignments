import mongoose, { syncIndexes } from "mongoose";
import { configService } from "../config/comfig.service.js";
import { client } from "./redis.connection.js";
export async function con() {
  try {
    await mongoose.connect(configService.URI);
    await client.connect();
    await syncIndexes();
    console.log("mongo connected");
    console.log("redis connected");
  } catch (e) {
    console.log(e.message);
    process.exit(1);
  }
}
