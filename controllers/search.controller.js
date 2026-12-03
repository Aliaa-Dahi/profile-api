const Project = require("../models/project.model.js");
const Experience = require("../models/experience.model.js");
const { sendSuccess } = require("../utils/response.js");

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const globalSearch = async (req, res) => {
  const { q } = req.query;

  const regex = new RegExp(escapeRegex(q), "i");

  const [projects, experiences] = await Promise.all([
    Project.find({
      title: regex,
      status: { $in: ["Completed", "In Progress"] },
    }).select("title slug image status projectType"),

    Experience.find({ companyName: regex }).select(
      "companyName position startDate endDate isCurrent"
    ),
  ]);

  return sendSuccess(res, 200, "Search completed.", {
    query: q,
    results: { projects, experiences },
  });
};

module.exports = { globalSearch };
