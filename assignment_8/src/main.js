import express from "express";
import { configService } from "./config/comfig.service.js";
import { con } from "./db/connection.js";
import { errHandler } from "./common/index.js";
import { authRouter, userRouter } from "./module/index.js";
import cors from "cors";

const app = express();
app.use(cors(), express.json());

app.use("/user", userRouter);
app.use("/auth", authRouter);
// await con();

app.use(errHandler);
app.listen(configService.PATH, () =>
  console.log(`server is running on port ${configService.PATH}`),
);
