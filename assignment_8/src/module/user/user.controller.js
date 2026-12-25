import { Router } from "express";
import * as rs from "./user.service.js";
import {
  responses as re,
  auth,
  tokenType,
  normalizeId,
  decryption,
  authoriz,
  userRole,
  validation,
} from "../../common/index.js";
import { IdSchema } from "./vaidation.js";
export const userRouter = Router();
userRouter.get("/profile", auth(tokenType.ACC), async (req, res, next) => {
  try {
    return re.fetched(res, req.user);
  } catch (err) {
    return re.serverError(res, err);
  }
});
userRouter.get(
  "/admin-profile",
  auth(tokenType.ACC),
  authoriz([userRole.admin]),
  async (req, res, next) => {
    try {
      return re.fetched(res, req.user, "welcome admin");
    } catch (err) {
      return re.serverError(res, err);
    }
  },
);
userRouter.get("/", validation(IdSchema), async (req, res, next) => {
  try {
    const id = req.validate.query.id;
    if (!id) return re.badReq(res, undefined, " id undefined");
    const user = await rs.getUserBK({
      PK: id,
      pro: { userName: 1, email: 1, picture: 1 },
    });
    if (user) return re.fetched(res, user, "done");
    return re.badReq(res, undefined, "user is not exists");
  } catch (err) {
    return re.serverError(res, err);
  }
});
