import { StatusCodes } from "http-status-codes";

const responses = {
  fetched: (res, data, message = "Data Fetched") => {
    return res.status(StatusCodes.OK).json({
      success: true,
      message: message,
      data: data,
    });
  },

  created: (res, data = {}, message = "Data Created") => {
    return res.status(StatusCodes.CREATED).json({
      success: true,
      message: message,
      ...(data ? { data } : {}),
    });
  },

  actionDone: (res, message = "Action is done", data = undefined) => {
    return res.status(StatusCodes.OK).json({
      success: true,
      message: message,
      data: data ? data : "",
    });
  },

  notFound: (res, message = "Page not found ") => {
    return res.status(StatusCodes.NOT_FOUND).json({
      success: false,
      message: message,
    });
  },

  badReq: (res, cause = undefined, message = "bad Request") => {
    return res.status(cause || StatusCodes.BAD_REQUEST).json({
      success: false,
      message: message,
    });
  },

  serverError: (
    res,
    error = null,
    message = "There is something worrng in the server",
    cause,
  ) => {
    const statusCode =
      cause ?? error?.cause ?? StatusCodes.INTERNAL_SERVER_ERROR;
    const finalMessage = error?.message || message;

    return res.status(statusCode).json({
      success: false,
      message: finalMessage,
      ...(process.env.NODE_ENV === "development" && {
        error: error?.message ?? null,
        stack: error?.stack ?? null,
      }),
    });
  },
};
export default responses;
