import { Router } from "express";
import * as ur from "./auth.service.js";
import {
  hashingEnum,
  hashData,
  compareHashed,
  encrypted,
  responses as re,
  createTokens,
  auth,
  tokenType,
  userRole,
  validation,
} from "../../common/index.js";
import { loginSchema, signupSchema } from "./validation.js";
import { configService } from "../../config/comfig.service.js";

export const authRouter = Router();
// const lib = hashingEnum.argon2;
const lib = "";
authRouter.post("/signup", validation(signupSchema), async (req, res, next) => {
  try {
    const valid = req.validate;
    const exsitsUser = await ur.findUser({
      filter: { email: valid.body.email },
    });
    if (exsitsUser) return re.badReq(res, 400, "user Already exists");
    valid.body.password = await hashData({
      plainText: valid.body.password,
      lib,
    });
    valid.body.phone = encrypted(valid.body.phone);
    const user = await ur.createUser({ data: valid.body });
    if (user) {
      return re.created(res, user, "user signed-up Successfully");
    } else {
      return re.badReq(res, undefined, "Email is already Exists");
    }
  } catch (err) {
    return re.serverError(res, err);
  }
});
authRouter.post("/login", validation(loginSchema), async (req, res, next) => {
  try {
    const valid = req.validate;
    const user = await ur.findUser({ filter: { email: valid.body.email } });
    if (user) {
      const compare = await compareHashed({
        plainText: valid.body.password,
        encrypted: user.password,
        lib,
      });
      if (compare) {
        const data = {
          tokens: createTokens({
            payload: { sub: user._id, audience: [user.role] },
            role: user.role,
          }),
        };
        return re.fetched(res, data, "user logged-in Successfully");
      }
    }
    return re.badReq(res, undefined, "make sure on data that you submited");
  } catch (err) {
    return re.serverError(res, err);
  }
});
authRouter.post(
  "/rotate-token",
  auth(tokenType.REF),
  async (req, res, next) => {
    try {
      const payload = req.payload;
      const accTokenEXP = payload.iat + configService.JWT_ACC_EXP;
      const currDate = Math.ceil(Date.now() / 1000);

      if (accTokenEXP <= currDate) {
        const token = createTokens({
          payload: {
            sub: payload.sub,
            audience: [payload.audience[0]],
            role: payload.audience[0],
          },
        });
        return re.created(res, { token }, "New Token Created");
      }
      return re.badReq(res, 409, "Token Still valid");
    } catch (err) {
      return re.serverError(res, err);
    }
  },
);
authRouter.post("/loginWithGmail", async (req, res, next) => {
  let data = await ur.loginWithGmail(req.body);
  return re.created(res, data, "user Created");
});
