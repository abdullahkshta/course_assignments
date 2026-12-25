import { responses as re, normalizeId } from "../utils/index.js";
import {
  userRole,
  verifyToken,
  decryption,
  authType,
  compareHashed,
} from "../index.js";
import { findUser } from "../../module/user/user.service.js";
import { get, revokeKey } from "../index.js";
import jwt from "jsonwebtoken";
export const auth = async (tokenType = userRole.user) => {
  return async (req, res, next) => {
    try {
      const [prefix, token] = req.headers.authorization.split(" ");
      if (!token) re.badReq(res, undefined, "there is no token");
      let user, payload, checkUser;
      const { audience, sub, jti, iat } = jwt.decode(token);
      const jwtid = await get({ key: revokeKey({ user: sub }) });
      if (jwtid == jti) return re.badReq(res, 403, " you logged out ");

      switch (prefix) {
        case authType.bearer: {
          payload = verifyToken({
            token: token,
            role: audience[0],
            tokType: tokenType,
          });
          const userId = normalizeId(payload.sub);
          user = await findUser({
            filter: { _id: userId, role: audience[0] },
          });
          if (!user) {
            return re.badReq(res, undefined, "user not found");
          }
          checkUser = true;
          break;
        }
        case authType.basic: {
          const [email, password] = Buffer.from(token, "base64")
            .toString()
            .split(":");
          user = await findUser({ filter: { email } });
          if (!user) return re.badReq(res, undefined, "user Not found");
          checkUser = await compareHashed({
            plainText: password,
            encrypted: user.password,
            lib: undefined,
          });
          break;
        }
      }
      if (!checkUser) {
        return re.badReq(res, 403, "Check of your data that you submit it ");
      }
      const loggedout = Math.floor(new Date(user.loggedoutAT).getTime() / 1000);
      if (loggedout && loggedout > iat) {
        return re.badReq(res, undefined, "you loggedout of All devices");
      }
      req.user = user;
      payload ? (req.payload = payload) : "";
      return next();
    } catch (err) {
      return re.serverError(res, err);
    }
  };
};
