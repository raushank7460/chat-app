const express = require("express");
const router = express.Router();
const {
  getConversations,
  accessDirectConversation,
  createGroupConversation,
  addToGroup,
  removeFromGroup,
} = require("../controllers/conversationcontroller");
const { protect } = require("../middleware/auth");

router.get("/", protect, getConversations);
router.post("/dm", protect, accessDirectConversation);
router.post("/group", protect, createGroupConversation);
router.put("/group/:id/add", protect, addToGroup);
router.put("/group/:id/remove", protect, removeFromGroup);

module.exports = router;