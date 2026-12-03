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
