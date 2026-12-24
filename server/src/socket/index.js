const { verifyToken } = require('../middleware/auth');
const User = require('../models/User');
const Room = require('../models/Room');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const {
  addSocket,
  removeSocket,
  getOnlineUserIds,
  joinRoomPresence,
  leaveRoomPresence,
  getRoomOnlineUsers,
  getRoomOnlineCount,
} = require('../utils/onlineTracker');

function emitRoomPresence(io, roomId) {
  const onlineUsers = getRoomOnlineUsers(roomId);
  io.to(`room:${roomId}`).emit('roomOnlineUsers', {
    roomId,
    users: onlineUsers,
    onlineCount: onlineUsers.length,
  });
  io.emit('roomCountUpdated', {
    roomId,
    onlineCount: getRoomOnlineCount(roomId),
  });
}

function registerSocketHandlers(io) {
  io.use(async (socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        socket.handshake.headers?.authorization?.replace('Bearer ', '');
      if (!token) {
        return next(new Error('Authentication token required.'));
      }

      const decoded = verifyToken(token);
      const user = await User.findById(decoded.id);
      if (!user) {
        return next(new Error('User not found.'));
      }

      socket.user = {
        id: user._id.toString(),
        username: user.username,
        displayName: user.displayName || user.username,
        avatarColor: user.avatarColor,
      };
      return next();
    } catch {
      return next(new Error('Invalid or expired token.'));
    }
  });

  io.on('connection', (socket) => {
    const { user } = socket;
    const joinedRooms = new Set();

    addSocket(user, socket.id);
    socket.join(`user:${user.id}`);
    io.emit('onlineUsers', { onlineUserIds: getOnlineUserIds() });

    socket.on('joinRoom', async ({ roomId } = {}, ack) => {
      try {
        if (!roomId) {
          if (ack) ack({ ok: false, error: 'roomId is required.' });
          return;
        }
        const room = await Room.findByIdAndUpdate(
          roomId,
          { $addToSet: { members: user.id } },
          { new: true }
        );
        if (!room) {
          if (ack) ack({ ok: false, error: 'Room not found.' });
          return;
        }

        socket.join(`room:${roomId}`);
        joinedRooms.add(roomId);
        joinRoomPresence(roomId, user.id);
        emitRoomPresence(io, roomId);

        if (ack) ack({ ok: true, memberCount: room.members.length });
      } catch (err) {
        console.error('joinRoom error:', err);
        if (ack) ack({ ok: false, error: 'Failed to join room.' });
      }
    });

    socket.on('leaveRoom', ({ roomId } = {}) => {
      if (!roomId) return;
      socket.leave(`room:${roomId}`);
      joinedRooms.delete(roomId);
      leaveRoomPresence(roomId, user.id);
      emitRoomPresence(io, roomId);
    });

    socket.on('chatMessage', async ({ roomId, text } = {}, ack) => {
      try {
        const trimmed = String(text || '').trim();
        if (!trimmed) {
          if (ack) ack({ ok: false, error: 'Message cannot be empty.' });
          return;
        }
        if (trimmed.length > 1000) {
          if (ack) ack({ ok: false, error: 'Message cannot exceed 1000 characters.' });
          return;
        }
        if (!roomId) {
          if (ack) ack({ ok: false, error: 'roomId is required.' });
          return;
        }

        const msg = await Message.create({
          room: roomId,
          sender: user.id,
          text: trimmed,
          status: 'sent',
        });

        const payload = {
          id: msg._id.toString(),
          roomId,
          senderId: user.id,
          senderName: user.displayName,
          senderUsername: user.username,
          text: msg.text,
          status: msg.status,
          createdAt: msg.createdAt,
        };

        io.to(`room:${roomId}`).emit('chatMessage', payload);
        if (ack) ack({ ok: true, message: payload });
      } catch (err) {
        console.error('chatMessage error:', err);
        if (ack) ack({ ok: false, error: 'Failed to send message.' });
      }
    });

    socket.on('typing', async ({ roomId, conversationId, isTyping } = {}) => {
      if (roomId) {
        socket.to(`room:${roomId}`).emit('typing', {
          roomId,
          userId: user.id,
          username: user.username,
          isTyping: Boolean(isTyping),
        });
        return;
      }

      if (conversationId) {
        try {
          const conv = await Conversation.findById(conversationId).select('participants');
          if (!conv) return;
          const isParticipant = conv.participants.some((p) => p.toString() === user.id);
          if (!isParticipant) return;
          const otherId = conv.participants.find((p) => p.toString() !== user.id);
          if (otherId) {
            io.to(`user:${otherId.toString()}`).emit('typing', {
              conversationId,
              userId: user.id,
              username: user.username,
              isTyping: Boolean(isTyping),
            });
          }
        } catch {
          // ignore invalid conversationId
        }
      }
    });

    socket.on('privateMessage', async ({ conversationId, recipientId, text } = {}, ack) => {
      try {
        const trimmed = String(text || '').trim();
        if (!trimmed) {
          if (ack) ack({ ok: false, error: 'Message cannot be empty.' });
          return;
        }
        if (trimmed.length > 1000) {
          if (ack) ack({ ok: false, error: 'Message cannot exceed 1000 characters.' });
          return;
        }

        let conv = null;
        if (conversationId) {
          conv = await Conversation.findById(conversationId);
        } else if (recipientId && recipientId !== user.id) {
          conv = await Conversation.findOne({
            participants: { $all: [user.id, recipientId] },
          });
          if (!conv) {
            conv = await Conversation.create({
              participants: [user.id, recipientId],
              initiator: user.id,
              status: 'pending',
              lastRead: { [user.id]: new Date() },
            });
          }
        }

        if (!conv) {
          if (ack) ack({ ok: false, error: 'Conversation not found.' });
          return;
        }

        const isParticipant = conv.participants.some((p) => p.toString() === user.id);
        if (!isParticipant) {
          if (ack) ack({ ok: false, error: 'Access denied.' });
          return;
        }

        if (conv.status === 'rejected') {
          if (ack) ack({ ok: false, error: 'This chat request was rejected.' });
          return;
        }

        if (conv.status === 'pending') {
          const existingCount = await Message.countDocuments({ conversation: conv._id });
          if (existingCount >= 1) {
            if (ack) {
              ack({
                ok: false,
                error: 'Waiting for recipient to accept or reject the chat request.',
              });
            }
            return;
          }
        }

        const msg = await Message.create({
          conversation: conv._id,
          sender: user.id,
          text: trimmed,
          status: 'sent',
        });

        conv.lastMessage = trimmed;
        conv.lastMessageAt = msg.createdAt;
        conv.lastRead.set(user.id, msg.createdAt);
        await conv.save();

        const payload = {
          conversationId: conv._id.toString(),
          status: conv.status,
          initiator: conv.initiator.toString(),
          message: {
            id: msg._id.toString(),
            conversationId: conv._id.toString(),
            senderId: user.id,
            senderName: user.displayName,
            senderUsername: user.username,
            text: msg.text,
            status: msg.status,
            createdAt: msg.createdAt,
          },
        };

        conv.participants.forEach((participantId) => {
          io.to(`user:${participantId.toString()}`).emit('privateMessage', payload);
        });

        if (ack) ack({ ok: true, ...payload });
      } catch (err) {
        console.error('privateMessage error:', err);
        if (ack) ack({ ok: false, error: 'Failed to send private message.' });
      }
    });

    socket.on('requestResponse', async ({ conversationId, action } = {}, ack) => {
      try {
        if (!conversationId || !['accept', 'reject'].includes(action)) {
          if (ack) ack({ ok: false, error: 'Valid conversationId and action required.' });
          return;
        }

        const conv = await Conversation.findById(conversationId);
        if (!conv) {
          if (ack) ack({ ok: false, error: 'Conversation not found.' });
          return;
        }

        const isParticipant = conv.participants.some((p) => p.toString() === user.id);
        if (!isParticipant) {
          if (ack) ack({ ok: false, error: 'Access denied.' });
          return;
        }

        if (conv.initiator.toString() === user.id) {
          if (ack) ack({ ok: false, error: 'Only the recipient can respond to a request.' });
          return;
        }

        if (conv.status !== 'pending') {
          if (ack) ack({ ok: false, error: 'Request already resolved.' });
          return;
        }

        conv.status = action === 'accept' ? 'accepted' : 'rejected';
        await conv.save();

        const payload = {
          conversationId: conv._id.toString(),
          status: conv.status,
          responderId: user.id,
        };

        conv.participants.forEach((participantId) => {
          io.to(`user:${participantId.toString()}`).emit('requestResponse', payload);
        });

        if (ack) ack({ ok: true, ...payload });
      } catch (err) {
        console.error('requestResponse error:', err);
        if (ack) ack({ ok: false, error: 'Failed to respond to request.' });
      }
    });

    socket.on('disconnect', async () => {
      for (const roomId of joinedRooms) {
        leaveRoomPresence(roomId, user.id);
        emitRoomPresence(io, roomId);
      }
      const wentOffline = removeSocket(user.id, socket.id);
      if (wentOffline) {
        await User.findByIdAndUpdate(user.id, { lastSeenAt: new Date() }).catch(
          () => {}
        );
        io.emit('onlineUsers', { onlineUserIds: getOnlineUserIds() });
      }
    });
  });
}

module.exports = registerSocketHandlers;
