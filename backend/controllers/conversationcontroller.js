const Conversation = require("../models/conversationModel");
const Message = require("../models/messageModel");

// @desc  Get all conversations for logged in user
// @route GET /api/conversations
const getConversations = async (req, res) => {
  try {
    const conversations = await Conversation.find({
      participants: req.user._id,
    })
      .populate("participants", "-password")
      .populate({
        path: "lastMessage",
        populate: { path: "sender", select: "username avatar" },
      })
      .sort({ updatedAt: -1 });

    return res.json(conversations);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @desc  Start or fetch a 1-on-1 conversation
// @route POST /api/conversations/dm
// body: { userId }
const accessDirectConversation = async (req, res) => {
  try {
    const { userId } = req.body;
    if (!userId) return res.status(400).json({ message: "userId is required" });

    let conversation = await Conversation.findOne({
      isGroup: false,
      participants: { $all: [req.user._id, userId], $size: 2 },
    })
      .populate("participants", "-password")
      .populate({
        path: "lastMessage",
        populate: { path: "sender", select: "username avatar" },
      });

    if (!conversation) {
      conversation = await Conversation.create({
        isGroup: false,
        participants: [req.user._id, userId],
      });
      conversation = await Conversation.findById(conversation._id).populate(
        "participants",
        "-password"
      );
    }

    return res.status(200).json(conversation);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};


// @desc  Create a group conversation
// @route POST /api/conversations/group
// body: { name, participantIds: [] }
const createGroupConversation = async (req, res) => {
  try {
    const { name, participantIds } = req.body;

    if (!name || !participantIds || participantIds.length < 1) {
      return res
        .status(400)
        .json({ message: "Group name and at least 2 participants required" });
    }

    const allParticipants = Array.from(
      new Set([...participantIds, req.user._id.toString()])
    );

    const conversation = await Conversation.create({
      isGroup: true,
      name,
      participants: allParticipants,
      admins: [req.user._id],
    });

    const fullConversation = await Conversation.findById(conversation._id).populate(
      "participants",
      "-password"
    );

    return res.status(201).json(fullConversation);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @desc  Add a participant to a group
// @route PUT /api/conversations/group/:id/add
const addToGroup = async (req, res) => {
  try {
    const { userId } = req.body;
    const conversation = await Conversation.findById(req.params.id);

    if (!conversation || !conversation.isGroup) {
      return res.status(404).json({ message: "Group not found" });
    }
    if (!conversation.admins.includes(req.user._id)) {
      return res.status(403).json({ message: "Only admins can add members" });
    }

    if (!conversation.participants.includes(userId)) {
      conversation.participants.push(userId);
      await conversation.save();
    }

    const updated = await Conversation.findById(conversation._id).populate(
      "participants",
      "-password"
    );
    return res.json(updated);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @desc  Remove a participant from a group (or leave)
// @route PUT /api/conversations/group/:id/remove
const removeFromGroup = async (req, res) => {
  try {
    const { userId } = req.body;
    const conversation = await Conversation.findById(req.params.id);

    if (!conversation || !conversation.isGroup) {
      return res.status(404).json({ message: "Group not found" });
    }

    const isSelf = userId === req.user._id.toString();
    if (!isSelf && !conversation.admins.includes(req.user._id)) {
      return res.status(403).json({ message: "Only admins can remove members" });
    }

    conversation.participants = conversation.participants.filter(
      (p) => p.toString() !== userId
    );
    conversation.admins = conversation.admins.filter(
      (a) => a.toString() !== userId
    );
    await conversation.save();

    const updated = await Conversation.findById(conversation._id).populate(
      "participants",
      "-password"
    );
    return res.json(updated);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getConversations,
  accessDirectConversation,
  createGroupConversation,
  addToGroup,
  removeFromGroup,
};