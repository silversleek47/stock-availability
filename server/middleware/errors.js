export function notFound(req, res) {
  res.status(404).json({ message: "Not found" });
}

// Express 5 sends errors thrown in async controllers here.
export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error.name === "ValidationError") {
    const messages = Object.values(error.errors).map((e) => (e.name === "CastError" ? `${e.path} is not valid` : e.message));
    return res.status(400).json({ message: messages.join(". ") });
  }
  // A malformed id in the address, or a part deleted while it was being edited.
  if (error.name === "CastError" || error.name === "DocumentNotFoundError") {
    return res.status(404).json({ message: "This part does not exist" });
  }
  if (error.code === 11000) {
    return res.status(409).json({ message: `This ${Object.keys(error.keyPattern)[0] === "email" ? "email" : "part number"} is already used` });
  }
  if (error.status >= 400 && error.status < 500) return res.status(error.status).json({ message: "The request could not be read" });
  console.error(error);
  res.status(500).json({ message: "Something went wrong on the server" });
}
