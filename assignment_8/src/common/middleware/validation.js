export const validation = (schema) => {
  return (req, res, next) => {
    const lang = req.headers["accept-language"] || "en";
    const { success, error, data } = schema(lang).safeParse({
      params: req.params,
      body: req.body,
      query: req.query,
      headers: req.headers,
      file: req.file,
    });
    if (!success) throw error;
    req.validate = data;
    return next();
  };
};
