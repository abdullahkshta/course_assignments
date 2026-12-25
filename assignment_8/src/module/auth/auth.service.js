import { fn } from "../repos/base.repos.js";
import { userModel } from "../../db/model/user.model.js";
import { OAuth2Client } from "google-auth-library";
import { configService } from "../../config/comfig.service.js";
import {
  emailEvent,
  provided,
  createTokens,
  revokeKey,
  baseRevokeKey,
  logoutEnum,
  delByPrefix,
  get,
  emailEvents,
  set,
  otpKey,
  ttl,
  dele,
  otpKeytrials,
  encrBy,
  userBlocked,
  hashData,
} from "../../common/index.js";
import { keys } from "../../common/service/cache.service.js";
const model = userModel;
export const createUser = async ({ data }) => {
  return await fn.create({ model, data });
};
export const findUser = async ({ filter }) => {
  return await fn.findOne({ model, filter });
};
export const getById = async (id) => {
  return await fn.findBK({ model, PK: id });
};
export const loginWithGmail = async (data) => {
  const client = new OAuth2Client();
  const ticket = await client.verifyIdToken({
    idToken: data.idToken,
    audience: configService.GOOGlE_CLIENT_ID,
  });
  const payload = ticket.getPayload();
  const userid = payload["sub"];
  const { email, email_verified, name, picture } = payload;
  if (!email_verified) throw Error("undefiend Email");
  let user = await findUser({ filter: { email } });
  if (!user) {
    user = await createUser({
      data: { email, picture, userName: name, provider: provided.google },
    });
  }
  return {
    tokens: createTokens({
      payload: { sub: user._id, audience: [user.role] },
      role: user.role,
    }),
  };
};
export const updateOne = async ({ filter, data }) => {
  return await fn.updateOne({ model, filter, data });
};
export const logout = async (payload, loggedout) => {
  const { exp, jti, sub } = payload;

  switch (loggedout) {
    case logoutEnum.ALL: {
      await updateOne({
        filter: { _id: sub },
        data: { loggedoutAT: Date.now() },
      });
      delByPrefix({ prefix: baseRevokeKey({ user: sub }) });

      break;
    }
    default:
      {
        const Now = Math.ceil(Date.now() / 1000),
          runningTime = exp - Now;
        await set({
          key: revokeKey({ user: sub, id: jti }),
          value: jti,
          ttl: runningTime,
        });
      }
      break;
  }
  return "done";
};
export const confirmEmail = async ({ body, event }) => {
  const { email, otp } = body;
  const user = await findUser({ filter: { email } });
  if (!user) throw new Error("user not found");
  await verifyOtp({ user, otp, event });
  user.confirmUser = new Date();
  user.save();
  const deleted = await delByPrefix({
    prefix: otpKey({ user: user._id.toString(), event }),
  });
  console.log({ deleted });
  if (deleted == 0)
    await dele({ key: otpKey({ user: user._id.toString(), event }) });
  return true;
};
export const createAndSendOtp = async ({ user, event }) => {
  const otp = Math.trunc(Math.random() * 1000)
    .toString()
    .padStart("4", 2);
  await set({
    key: otpKey({ user: user._id.toString(), event }),
    value: otp,
    ttl: 300,
  });
  emailEvents.emit(event, {
    receivers: { to: user.email },
    otp,
  });
};
export const resendOtp = async ({ email, event }) => {
  const user = await findUser({
    filter: { email },
  });
  if (!user) throw new Error("user Not found", { cause: 404 });
  const isConfirmed = user.confirmUser;
  if (isConfirmed && event == "signup")
    throw new Error("User Already Confirmed", { cause: 403 });
  if (!isConfirmed && event == "forget-password")
    throw new Error("User Not Confirmed", { cause: 403 });
  const isBlocked = await get({ key: userBlocked({ user: user._id, event }) });
  const OldOtp = await ttl({
    key: otpKey({ user: user._id.toString(), event }).toString(),
  });
  if (isBlocked) {
    throw new Error(
      `Try After ${Math.ceil(OldOtp / 60)} minutes with Other OTP`,
    );
  }
  if (OldOtp > 0) throw new Error("Old OTP Still valid", { cause: 403 });
  await createAndSendOtp({ user, event });
  return true;
};
export const resetPassword = async ({ email, newPassword, otp }) => {
  const user = await findUser({
    filter: { email },
    confirmUser: { $ne: null },
  });
  if (!user) throw new Error("user Not Found", { cause: 404 });
  await verifyOtp({ user, otp, event: emailEvent.FORGOT });

  user.password = await hashData({ plainText: newPassword, lib: "" });
  await user.save();
};
const verifyOtp = async ({ user, otp, event }) => {
  const keyTrials = otpKeytrials({ user: user._id, event });
  const OtpKey = otpKey({ user: user._id, event });
  const blockedKey = userBlocked({ user: user._id, event });
  const otpExpAt = await ttl({ key: blockedKey });
  if (otpExpAt > 0)
    throw new Error(
      `Try After ${Math.ceil(otpExpAt / 60)} minutes with Other OTP !`,
    );
  const code = await get({ key: OtpKey });
  if (!code) throw new Error("OTP Expired");
  if (otp != code) {
    const trails = await get({ key: keyTrials });

    if (trails && trails == 5) {
      await dele({ key: keyTrials });
      await set({
        key: blockedKey,
        value: "1",
        ttl: await ttl({ key: OtpKey }),
      });
      throw new Error(`Try After 5 minutes with Other OTP`);
    }
    if (trails < 5) {
      await encrBy({ key: keyTrials });
      throw new Error("Invalid OTP");
    }
  }
};
