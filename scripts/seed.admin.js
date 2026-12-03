const dns = require("node:dns");
dns.setServers(["1.1.1.1", "8.8.8.8"]);

require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const Admin = require("../models/admin.model.js");

const seed = async () => {
  await mongoose.connect(process.env.MONGODB_URI, { dbName: "profileDB" });
  console.log("Connected to MongoDB");

  const existing = await Admin.findOne();
  if (existing) {
    console.log("Admin already exists:", existing.email);
    await mongoose.disconnect();
    return;
  }

  const hashedPassword = await bcrypt.hash("Admin@1234", 10);

  await Admin.create({
    email: "admin@example.com",
    password: hashedPassword,
    name: "Admin",
    title: "Portfolio Owner",
    description: "This is the default admin account.",
  });

  console.log("Admin created — email: admin@example.com | password: Admin@1234");
  await mongoose.disconnect();
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
