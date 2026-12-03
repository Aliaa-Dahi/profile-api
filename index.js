//dns problem
const dns = require("node:dns");
dns.setServers(["1.1.1.1", "8.8.8.8"]);

//packages
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const { log } = require("node:console");

//helpers
const { connect } = require("./data/db.js");
require("./config/cloudinary.js");

//routers
const authRouter = require("./routers/auth.router.js");
const adminRouter = require("./routers/admin.router.js");
const projectRouter = require("./routers/project.router.js");
const technologyRouter = require("./routers/technology.router.js");
const techCategoryRouter = require("./routers/techCategory.router.js");
const tagRouter = require("./routers/tag.router.js");
const experienceRouter = require("./routers/experience.router.js");
const certificateRouter = require("./routers/certificate.router.js");
const gigRouter = require("./routers/gig.router.js");
const themeRouter = require("./routers/theme.router.js");
const contactRouter = require("./routers/contact.router.js");
const searchRouter = require("./routers/search.router.js");

const app = express();

app.set("trust proxy", 1);

app.set("trust proxy", 1);

app.use(express.json());
app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
  })
);
app.use(cookieParser());

// database connection
connect();

// routes
app.use("/api/auth", authRouter);
app.use("/api/admin", adminRouter);
app.use("/api/projects", projectRouter);
app.use("/api/technologies", technologyRouter);
app.use("/api/tech-categories", techCategoryRouter);
app.use("/api/tags", tagRouter);
app.use("/api/experiences", experienceRouter);
app.use("/api/certificates", certificateRouter);
app.use("/api/gigs", gigRouter);
app.use("/api/theme", themeRouter);
app.use("/api/contact", contactRouter);
app.use("/api/search", searchRouter);


// multer error handler
app.use((err, req, res, next) => {
  if (err.name === "MulterError") {
    const message = err.code === "LIMIT_FILE_SIZE" ? "File too large. Maximum allowed size is 5MB." : err.message;
    return res.status(400).json({ success: false, message, data: null });
  }
  if (err.message === "Only image files are allowed." || err.message === "Only JPEG, PNG, WebP, and PDF files are allowed.") {
    return res.status(400).json({ success: false, message: err.message, data: null });
  }
  next(err);
});

app.listen(4300, () => {
  log("Server is running on port 4300");
});
