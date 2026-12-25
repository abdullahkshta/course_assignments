import { z } from "zod";
import { fieldSchema } from "../../common/index.js";

export const loginSchema = (lang) =>
  z.object({
    body: z.strictObject({
      email: fieldSchema(lang).email,
      password: fieldSchema(lang).password,
    }),
  });
export const signupSchema = (lang) => {
  const base = loginSchema(lang);
  return base.extend({
    body: base.shape.body.extend({
      userName: fieldSchema(lang).userName,
      phone: fieldSchema(lang).phone,
      gender: fieldSchema(lang).gender,
      role: fieldSchema(lang).role,
    }),
  });
};
export const confirmEmail = (lang) =>
  z.object({
    body: z.strictObject({
      email: fieldSchema(lang).email,
      otp: fieldSchema(lang).otp,
    }),
  });
export const resendOTP = (lang) =>
  z.object({
    body: z.strictObject({
      subject: fieldSchema(lang).subject,
      email: fieldSchema(lang).email,
    }),
  });
export const resetPassword = (lang) =>
  z.object({
    body: z.strictObject({
      newPassword: fieldSchema(lang).password,
      email: fieldSchema(lang).email,
      otp: fieldSchema(lang).otp,
    }),
  });
export const forgotPassword = (lang) =>
  z.object({
    body: z.strictObject({
      email: fieldSchema(lang).email,
    }),
  });
