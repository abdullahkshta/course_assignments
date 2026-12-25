import { responses as re, normalizeId } from "../utils/index.js";
import {
  userRole,
  verifyToken,
  decryption,
  authType,
  compareHashed,
} from "../index.js";
import { findUser } from "../../module/user/user.service.js";
import jwt from "jsonwebtoken";
export const auth = (tokenType = userRole.user) => {
  return async (req, res, next) => {
    try {
      const [prefix, token] = req.headers.authorization.split(" ");
      if (!token) re.badReq(res, undefined, "there is no token");
      let user, payload, checkUser;
      switch (prefix) {
        case authType.bearer: {
          const { audience } = jwt.decode(token);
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
      if (!checkUser)
        return re.badReq(res, 403, "Check of your data that you submit it ");
      req.user = user;
      user.phone = decryption(user.phone);
      payload ? (req.payload = payload) : "";
      return next();
    } catch (err) {
      return re.serverError(res, err);
    }
  };
};
