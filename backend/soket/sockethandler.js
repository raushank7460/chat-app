const jwt = require("jsonwebtoken");
const User = require("../models/userModel");

// userId -> Set of socket ids (a user can have multiple tabs/devices open)
const onlineUsers = new Map();

const addOnlineUser = (userId, socketId) => {
  if (!onlineUsers.has(userId)) onlineUsers.set(userId, new Set());
  onlineUsers.get(userId).add(socketId);
};

const removeOnlineUser = (userId, socketId) => {
  if (!onlineUsers.has(userId)) return;
  onlineUsers.get(userId).delete(socketId);
  if (onlineUsers.get(userId).size === 0) onlineUsers.delete(userId);
};

const isUserOnline = (userId) => onlineUsers.has(userId);

const initSocket = (io) => {
  // Authenticate every socket connection using the JWT sent from the client
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error("Authentication error: no token"));
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      return next();
    } catch (err) {
      return next(new Error("Authentication error: invalid token"));
    }
  });

  io.on("connection", async (socket) => {
    const userId = socket.userId;
    addOnlineUser(userId, socket.id);

    // Join a personal room so we can target this user directly by userId
    socket.join(userId);

    try {
      await User.findByIdAndUpdate(userId, { isOnline: true });
    } catch (err) {
      console.error("Failed to set user online:", err.message);
    }

    // Let everyone know this user just came online
    io.emit("user:online", { userId });

    // Client joins conversation rooms it participates in
    socket.on("conversation:join", (conversationId) => {
      socket.join(conversationId);
    });

    socket.on("conversation:leave", (conversationId) => {
      socket.leave(conversationId);
    });

    // Broadcast a newly created message to everyone in the conversation room
    socket.on("message:send", (message) => {
      io.to(message.conversation).emit("message:receive", message);
    });

    // Typing indicators
    socket.on("typing:start", ({ conversationId, username }) => {
      socket.to(conversationId).emit("typing:start", { conversationId, userId, username });
    });

    socket.on("typing:stop", ({ conversationId }) => {
      socket.to(conversationId).emit("typing:stop", { conversationId, userId });
    });

    // Read receipts
    socket.on("message:read", ({ conversationId }) => {
      socket.to(conversationId).emit("message:read", { conversationId, userId });
    });

    socket.on("disconnect", async () => {
      removeOnlineUser(userId, socket.id);

      // Only mark fully offline if no other tabs/devices remain connected
      if (!isUserOnline(userId)) {
        try {
          await User.findByIdAndUpdate(userId, {
            isOnline: false,
            lastSeen: new Date(),
          });
        } catch (err) {
          console.error("Failed to set user offline:", err.message);
        }
        io.emit("user:offline", { userId, lastSeen: new Date() });
      }
    });
  });
};

module.exports = { initSocket, isUserOnline };