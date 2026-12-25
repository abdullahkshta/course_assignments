import { createClient } from "redis";
import { configService } from "../config/comfig.service.js";
export const client = createClient({
  url: configService.RADIUS_URI,
});

client.on("error", function (err) {
  throw err;
});
