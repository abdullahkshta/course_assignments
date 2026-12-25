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
  validation,
  emailEvent,
  errHandler,
} from "../../common/index.js";
import {
  loginSchema,
  signupSchema,
  confirmEmail,
  resendOTP,
  forgotPassword,
  resetPassword,
} from "./validation.js";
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
    if (!user) {
      return re.badReq(res, undefined, "Email is already Exists");
    }
    await ur.createAndSendOtp({ user, event: emailEvent.SIGNUP });
    return re.created(res, user, "user signed-up Successfully");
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
  await auth(tokenType.REF),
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
authRouter.post(
  "/logout",
  await auth(tokenType.REF),
  async (req, res, next) => {
    try {
      const data = await ur.logout(req.payload, req.body.action);
      return re.actionDone(res, "loggedout", data);
    } catch (err) {
      return re.serverError(res, err);
    }
  },
);
authRouter.post(
  "/confirm-email",
  validation(confirmEmail),
  async (req, res, next) => {
    try {
      const result = await ur.confirmEmail({
        body: req.validate.body,
        event: emailEvent.SIGNUP,
      });
      if (!result) return re.badReq(res, undefined, "Invalid OTP");
      return re.actionDone(res, "User Confirmed ");
    } catch (err) {
      return re.serverError(res, err);
    }
  },
);
authRouter.post("/resendOTP", validation(resendOTP), async (req, res, next) => {
  const { subject, email } = req.validate.body;
  if (subject != emailEvent.SIGNUP) return re.badReq(res, undefined);
  try {
    await ur.resendOtp({ email, event: emailEvent.SIGNUP });
    return re.actionDone(res, "OTP submited");
  } catch (err) {
    return re.serverError(res, err);
  }
});
authRouter.post(
  "/forget-password",
  validation(forgotPassword),
  async (req, res, next) => {
    const { email } = req.body;
    try {
      await ur.resendOtp({ email, event: emailEvent.FORGOT });
      return re.actionDone(res, "OTP submited");
    } catch (err) {
      return re.serverError(res, err);
    }
  },
);
authRouter.post(
  "/reset-password",
  validation(resetPassword),
  async (req, res, next) => {
    try {
      const { email, otp, newPassword } = req.validate.body;
      await ur.resetPassword({ email, otp, newPassword });
      return re.actionDone(res, "Password Reset Successfully");
    } catch (err) {
      return re.serverError(res, err);
    }
  },
);

authRouter.use(errHandler);
