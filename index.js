//dns problem
const dns = require("node:dns");
dns.setServers(["1.1.1.1", "8.8.8.8"]);

//packages
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { log } = require("node:console");

//helpers
const { connect } = require("./data/db.js");

const app = express();

app.use(express.json());
app.use(cors());

// database connection
connect();

app.listen(4300, () => {
  log("Server is running on port 4300");
});
