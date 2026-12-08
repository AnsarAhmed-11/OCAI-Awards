export const notFound = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`,
  });
};

export const errorHandler = (err, req, res, next) => {
  if (err.code === 11000) return res.status(409).json({ success: false, message: "A record with these details already exists" });
  if (err.name === "ValidationError") return res.status(400).json({ success: false, message: "Validation failed" });
  if (err.name === "CastError") return res.status(400).json({ success: false, message: "Invalid identifier" });
  const statusCode = err.statusCode || err.status || 500;
  if (statusCode >= 500) console.error(err);

  res.status(statusCode).json({
    success: false,
    message: statusCode >= 500 ? "Internal server error" : (err.message || "Request failed"),
    ...(process.env.NODE_ENV !== "production" && statusCode >= 500 ? { detail: err.message } : {}),
  });
};
