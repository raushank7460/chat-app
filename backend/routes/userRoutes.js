const express = require("express");
const router = express.Router();
const { searchUsers } = require("../controllers/usercontroller");
const { protect } = require("../middleware/auth");

router.get("/", protect, searchUsers);

module.exports = router;