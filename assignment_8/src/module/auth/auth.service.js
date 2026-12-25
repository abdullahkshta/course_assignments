import { fn } from "../repos/base.repos.js";
import { userModel } from "../../db/model/user.model.js";
import { OAuth2Client } from "google-auth-library";
import { configService } from "../../config/comfig.service.js";
import { provided, createTokens } from "../../common/index.js";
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
