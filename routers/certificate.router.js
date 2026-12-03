const { Router } = require("express");
const { createCertificate, getAllCertificates, updateCertificate, deleteCertificate } = require("../controllers/certificate.controller.js");
const { protect } = require("../middlewares/auth.middleware.js");
const { validate, validateParams } = require("../middlewares/validate.middleware.js");
const { validateCertificateFile, requireCertificateFile } = require("../middlewares/certificateFileValidation.middleware.js");
const { createCertificateSchema, updateCertificateSchema, idParamSchema } = require("../validations/certificate.validation.js");
const certificateUpload = require("../config/certificateUpload.js");

const router = Router();

router.get("/", getAllCertificates);
router.post("/", protect, certificateUpload.single("certificate"), requireCertificateFile, validate(createCertificateSchema), createCertificate);
router.patch("/:id", protect, validateParams(idParamSchema), certificateUpload.single("certificate"), validateCertificateFile, validate(updateCertificateSchema), updateCertificate);
router.delete("/:id", protect, validateParams(idParamSchema), deleteCertificate);

module.exports = router;
