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
  uploadeAvatarMD,
  uploadefilesByArrayMD,
  uploadefilesByfieldMD,
} from "../../common/index.js";
import { IdSchema } from "./vaidation.js";
export const userRouter = Router();
userRouter.get("/profile", await auth(tokenType.ACC), (req, res, next) => {
  try {
    return re.fetched(res, req.user);
  } catch (err) {
    return re.serverError(res, err);
  }
});
userRouter.get(
  "/admin-profile",
  await auth(tokenType.ACC),
  authoriz([userRole.admin]),
  (req, res, next) => {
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
userRouter.post(
  "/profile-picture",
  await auth(tokenType.ACC),
  uploadeAvatarMD({}),
  async (req, res, next) => {
    try {
      const { ext } = req.file.fileData;
      await rs.profilePicture({
        buffer: req.file.buffer,
        ext,
        userId: req.user._id.toString(),
      });
      return re.actionDone(res, "", "Profile Picture uploaded");
    } catch (err) {
      return re.serverError(res, err);
    }
  },
);
userRouter.post(
  "/images",
  await auth(tokenType.ACC),
  uploadefilesByArrayMD({ maxCount: 2 }),
  async (req, res, next) => {
    try {
      const extentions = req.files.fileData;
      const buffers = req.files;
      await rs.uploadImages({
        extentions,
        buffers,
        userId: req.user._id.toString(),
      });
      return re.actionDone(res);
    } catch (err) {
      return re.serverError(res, err);
    }
  },
);
// fieldOptions => [{ name: "avatar", maxCount: 1 },{ name: "gallery", maxCount: 5 }]
// fieldMime => [{name:"avatar",filter:["image/jpeg", "image/png", "image/jpg"]}]
userRouter.post(
  "/images-field",
  uploadefilesByfieldMD({
    fieldOptions: [
      { name: "CV", maxCount: 1 },
      { name: "gallery", maxCount: 5 },
    ],
    fieldMime: [
      { name: "CV", filter: ["application/pdf"] },
      { name: "gallery", filter: ["image/jpeg", "image/png", "image/jpg"] },
    ],
  }),
  async (req, res, next) => {
    try {
      const extentions = req.filesData;
      const buffers = req.files;
      const rejected = req.fileRejected;
      // await rs.uploadImages({
      //   extentions,
      //   buffers,
      //   userId: req.user._id.toString(),
      // });
      // console.log({ extentions, rejected });
      return re.actionDone(res, "", { extentions, rejected });
    } catch (err) {
      return re.serverError(res, err);
    }
  },
);
