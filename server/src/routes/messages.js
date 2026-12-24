const express = require('express');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();
const PAGE_SIZE = 50;

function formatMessage(msg) {
  return {
    id: msg._id.toString(),
    roomId: msg.room ? msg.room.toString() : null,
    conversationId: msg.conversation ? msg.conversation.toString() : null,
    senderId: msg.sender?._id ? msg.sender._id.toString() : msg.sender.toString(),
    senderName: msg.sender?.displayName || msg.sender?.username || 'User',
    senderUsername: msg.sender?.username || 'user',
    text: msg.text,
    status: msg.status,
    createdAt: msg.createdAt,
  };
}

// Paginated room message history (50 per page)
router.get('/room/:roomId', authMiddleware, async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || PAGE_SIZE));
    const skip = (page - 1) * limit;

    const [docs, total] = await Promise.all([
      Message.find({ room: req.params.roomId })
        .populate('sender', 'username displayName')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Message.countDocuments({ room: req.params.roomId }),
    ]);

    return res.json({
      messages: docs.reverse().map(formatMessage),
      page,
      hasMore: skip + docs.length < total,
      total,
    });
  } catch (err) {
    console.error('Room messages error:', err);
    return res.status(500).json({ error: 'Unable to load room messages.' });
  }
});

// Paginated private conversation history (50 per page, participants only)
router.get('/conversation/:conversationId', authMiddleware, async (req, res) => {
  try {
    const conv = await Conversation.findById(req.params.conversationId);
    if (!conv) return res.status(404).json({ error: 'Conversation not found.' });

    const isParticipant = conv.participants.some(
      (p) => p.toString() === req.user.id
    );
    if (!isParticipant) {
      return res.status(403).json({
        error: 'Only participants can read a private chat.',
      });
    }

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || PAGE_SIZE));
    const skip = (page - 1) * limit;

    const [docs, total] = await Promise.all([
      Message.find({ conversation: conv._id })
        .populate('sender', 'username displayName')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Message.countDocuments({ conversation: conv._id }),
    ]);

    return res.json({
      messages: docs.reverse().map(formatMessage),
      page,
      hasMore: skip + docs.length < total,
      total,
    });
  } catch (err) {
    console.error('Conversation messages error:', err);
    return res.status(500).json({ error: 'Unable to load conversation messages.' });
  }
});

module.exports = router;
