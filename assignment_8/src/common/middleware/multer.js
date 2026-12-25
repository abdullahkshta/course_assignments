import { fileTypeFromBuffer } from "file-type";
import multer from "multer";

export const uploadeAvatarMD = ({
  fieldName = "Avatar",
  allowMims = ["image/jpeg", "image/png", "image/jpg"],
  limitSizeByMB = 5,
}) => {
  const allows = new Set(allowMims);
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: limitSizeByMB * 1024 * 1024 },
  }).single(fieldName);
  return (req, res, next) => {
    upload(req, res, async (err) => {
      if (err) return next(new Error(err.message, { cause: 400 }));
      if (!req.file?.buffer)
        return next(new Error("There is no file you submited", { cause: 400 }));
      await fileTypeFromBuffer(req.file.buffer)
        .then((data) => {
          if (!data || !allows.has(data.mime))
            return next(new Error(" Unsuppurted File Type ", { cause: 415 }));
          req.file.fileData = data;
          return next();
        })
        .catch((Buffererr) => next(Buffererr));
    });
  };
};
export const uploadefilesByArrayMD = ({
  fieldName = "images",
  allowMims = ["image/jpeg", "image/png", "image/jpg"],
  limitSizeByMB = 10,
  maxCount = 5,
}) => {
  const allows = new Set(allowMims);
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: limitSizeByMB * 1024 * 1024 },
  }).array(fieldName, maxCount);
  return (req, res, next) => {
    upload(req, res, async (err) => {
      if (err) return next(new Error(err.message, { cause: 400 }));
      if (!req.files)
        return next(new Error("There is no file you submited", { cause: 400 }));
      const filesData = [];
      try {
        await Promise.all(
          req.files.map(async (file) => {
            await fileTypeFromBuffer(file.buffer).then((data) => {
              if (!data || !allows.has(data.mime))
                return next(
                  new Error(" Unsuppurted File Type ", { cause: 415 }),
                );
              data.originalname = file.originalname;
              filesData.push(data);
            });
          }),
        );

        req.files.fileData = filesData;
        return next();
      } catch (multerErr) {
        return next(multerErr);
      }
    });
  };
};
export const uploadefilesByfieldMD = ({
  fieldMime = [],
  fieldOptions,
  limitSizeByMB = 10,
}) => {
  const defultMime = new Set([
    "image/jpeg",
    "image/png",
    "image/jpg",
    "application/pdf",
  ]);
  for (const item of fieldMime ?? []) {
    item.filter = new Set(item.filter);
  }
  const checkMime = (fieldName, value) => {
    for (const { name, filter } of fieldMime ?? []) {
      if (name == fieldName) {
        if (filter.has(value)) return true;
      }
    }
    return false;
  };
  if (!Array.isArray(fieldOptions)) throw new Error("Invalid fieldOptions");
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: limitSizeByMB * 1024 * 1024 },
  }).fields(fieldOptions);
  return (req, res, next) => {
    upload(req, res, async (err) => {
      if (err) return next(new Error(err.message, { cause: 400 }));
      if (!req.files)
        return next(new Error("There is no file you submited", { cause: 400 }));
      const entries = Object.entries(req.files) || [];
      const filesData = {};
      const rejected = [];
      try {
        await Promise.all(
          entries.map(async ([key, value]) => {
            let files = [];
            const fileData = Array.isArray(value) ? value : [];
            await Promise.all(
              fileData.map(async (file) => {
                await fileTypeFromBuffer(file.buffer).then((data) => {
                  if (!data) rejected.push(file.originalname);
                  if (fieldMime.length != 0) {
                    if (!checkMime(key, data.mime)) {
                      rejected.push(file.originalname);
                    } else {
                      files.push(data);
                    }
                  } else if (fieldMime.length == 0) {
                    if (!defultMime.has(data.mime)) {
                      rejected.push(file.originalname);
                    } else {
                      files.push(data);
                    }
                  }
                });
              }),
            );
            filesData[key] = files;
          }),
        );
        req.filesData = filesData;
        req.fileRejected = rejected;
        return next();
      } catch (multerErr) {
        return next(multerErr);
      }
    });
  };
};
