import { fn } from "../repos/base.repos.js";
import { userModel } from "../../db/index.js";
import { normalizeId } from "../../common/index.js";
import fs from "node:fs";
import Path from "node:path";
const model = userModel;

export const findUser = async ({ filter }) => {
  return await fn.findOne({ model, filter });
};
export const updateUser = async ({ filter, data }) => {
  return await fn.updateOne({ model, filter, data });
};
export const deleteUser = async ({ filter }) => {
  return await fn.deleteOne({ model, filter });
};
export const getUserBK = async ({ PK, pro }) => {
  return await fn.findBK({ model, PK, pro });
};
export const profilePicture = async ({ buffer, ext, userId }) => {
  const path = `./uploads/users/${userId}/profile-picture/`;
  if (!fs.existsSync(path)) {
    fs.mkdirSync(path, { recursive: true });
  }
  const fullPath = `${path}Avatar.${ext}`;
  await fs.promises.writeFile(fullPath, buffer);
  await updateUser({
    filter: { _id: normalizeId(userId) },
    data: { picture: fullPath },
  });
};
export const uploadImages = async ({
  extentions,
  buffers,
  userId = "6b2bb9a331457e298483be0b",
}) => {
  if (extentions.length != buffers.length)
    throw new Error("there is something in the files length");
  let counter = 0;
  for (const { ext } of extentions) {
    const path = `./uploads/users/${userId}/images/`;
    if (!fs.existsSync(path)) {
      fs.mkdirSync(path, { recursive: true });
    }
    const fullPath = path + Date.now().toString() + "." + ext;
    await fs.promises.writeFile(fullPath, buffers[counter].buffer);
    counter++;
  }
};
