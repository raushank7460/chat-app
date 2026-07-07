const Message = require("../models/messageModel");
const Conversation = require("../models/conversationModel");

// @desc  Get all messages for a conversation
// @route GET /api/messages/:conversationId
const getMessages = async (req, res) => {
  try {
    const { conversationId } = req.params;

    const conversation = await Conversation.findById(conversationId);
    if (!conversation || !conversation.participants.includes(req.user._id)) {
      return res.status(403).json({ message: "Not a participant of this conversation" });
    }

    const messages = await Message.find({ conversation: conversationId })
      .populate("sender", "username avatar")
      .sort({ createdAt: 1 });

    return res.json(messages);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @desc  Send a message (text and/or attachment)
// @route POST /api/messages
// body: { conversationId, text }, optional file upload field "file"
const sendMessage = async (req, res) => {
  try {
    const { conversationId, text } = req.body;

    if (!conversationId || (!text && !req.file)) {
      return res
        .status(400)
        .json({ message: "conversationId and text or a file are required" });
    }

    const conversation = await Conversation.findById(conversationId);
    if (!conversation || !conversation.participants.includes(req.user._id)) {
      return res.status(403).json({ message: "Not a participant of this conversation" });
    }

    let attachment = { url: null, type: null, name: null };
    if (req.file) {
      const isImage = req.file.mimetype.startsWith("image/");
      attachment = {
        url: `/uploads/${req.file.filename}`,
        type: isImage ? "image" : "file",
        name: req.file.originalname,
      };
    }

    let message = await Message.create({
      conversation: conversationId,
      sender: req.user._id,
      text: text || "",
      attachment,
      readBy: [req.user._id],
    });

    message = await message.populate("sender", "username avatar");

    conversation.lastMessage = message._id;
    await conversation.save();

    return res.status(201).json(message);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @desc  Mark all messages in a conversation as read
// @route PUT /api/messages/:conversationId/read
const markAsRead = async (req, res) => {
  try {
    const { conversationId } = req.params;
    await Message.updateMany(
      { conversation: conversationId, readBy: { $ne: req.user._id } },
      { $addToSet: { readBy: req.user._id } }
    );
    return res.json({ success: true });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = { getMessages, sendMessage, markAsRead };