const express = require("express");
const router = express.Router();
const { getMessages, sendMessage, markAsRead } = require("../controllers/messagecontroller");
const { protect } = require("../middleware/auth");
const upload = require("../middleware/upload");

router.get("/:conversationId", protect, getMessages);
router.post("/", protect, upload.single("file"), sendMessage);
router.put("/:conversationId/read", protect, markAsRead);

module.exports = router;