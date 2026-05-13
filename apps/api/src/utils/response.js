export const sendSuccess = (res, data, meta = {}, statusCode = 200) => {
  res.status(statusCode).json({
    success: true,
    data,
    meta
  });
};
