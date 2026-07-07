const User = require("../models/userModel");

// @desc  Search users by username (excludes self)
// @route GET /api/users?search=xyz
const searchUsers = async (req, res) => {
  try {
    const search = req.query.search || "";
    const query = {
      _id: { $ne: req.user._id },
      username: { $regex: search, $options: "i" },
    };
    const users = await User.find(query).select("-password").limit(20);
    return res.json(users);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = { searchUsers };