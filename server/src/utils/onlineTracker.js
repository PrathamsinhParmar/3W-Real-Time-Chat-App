// Tracks online users across multiple browser tabs (userId -> Set<socketId>)
// and room presence (roomId -> Set<userId>).
const userSockets = new Map();
const userProfiles = new Map();
const roomMembersOnline = new Map();

function addSocket(user, socketId) {
  const userId = user.id;
  if (!userSockets.has(userId)) {
    userSockets.set(userId, new Set());
  }
  userSockets.get(userId).add(socketId);
  userProfiles.set(userId, {
    id: userId,
    username: user.username,
    displayName: user.displayName || user.username,
    avatarColor: user.avatarColor || '#2563EB',
  });
}

function removeSocket(userId, socketId) {
  const sockets = userSockets.get(userId);
  if (!sockets) return false;
  sockets.delete(socketId);
  if (sockets.size === 0) {
    userSockets.delete(userId);
    userProfiles.delete(userId);
    for (const [, set] of roomMembersOnline.entries()) {
      set.delete(userId);
    }
    return true; // User is now completely offline
  }
  return false; // Still has other tabs open
}

function isUserOnline(userId) {
  const sockets = userSockets.get(String(userId));
  return Boolean(sockets && sockets.size > 0);
}

function isUsernameOnline(username) {
  const target = username.trim().toLowerCase();
  for (const profile of userProfiles.values()) {
    if (profile.username.toLowerCase() === target) {
      return true;
    }
  }
  return false;
}

function getOnlineUserIds() {
  return Array.from(userSockets.keys());
}

function joinRoomPresence(roomId, userId) {
  const key = String(roomId);
  if (!roomMembersOnline.has(key)) {
    roomMembersOnline.set(key, new Set());
  }
  roomMembersOnline.get(key).add(String(userId));
}

function leaveRoomPresence(roomId, userId) {
  const set = roomMembersOnline.get(String(roomId));
  if (set) {
    set.delete(String(userId));
  }
}

function getRoomOnlineUsers(roomId) {
  const set = roomMembersOnline.get(String(roomId));
  if (!set) return [];
  return Array.from(set)
    .map((uid) => userProfiles.get(uid))
    .filter(Boolean);
}

function getRoomOnlineCount(roomId) {
  const set = roomMembersOnline.get(String(roomId));
  return set ? set.size : 0;
}

module.exports = {
  addSocket,
  removeSocket,
  isUserOnline,
  isUsernameOnline,
  getOnlineUserIds,
  joinRoomPresence,
  leaveRoomPresence,
  getRoomOnlineUsers,
  getRoomOnlineCount,
};
