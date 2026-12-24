const express = require('express');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const User = require('../models/User');
const { authMiddleware } = require('../middleware/auth');
const { isUserOnline } = require('../utils/onlineTracker');

const router = express.Router();

async function formatConversation(conv, currentUserId) {
  const other = conv.participants.find(
    (p) => p._id.toString() !== String(currentUserId)
  );
  if (!other) return null;

  const lastReadAt = conv.lastRead?.get(String(currentUserId)) || new Date(0);
  const [unreadCount, totalMessages] = await Promise.all([
    Message.countDocuments({
      conversation: conv._id,
      sender: { $ne: currentUserId },
      createdAt: { $gt: lastReadAt },
    }),
    Message.countDocuments({ conversation: conv._id }),
  ]);

  const isInitiator = conv.initiator.toString() === String(currentUserId);
  const effectiveStatus =
    conv.status === 'pending' && totalMessages === 0 ? 'new' : conv.status;
  const requestDirection =
    effectiveStatus === 'pending'
      ? isInitiator
        ? 'outgoing'
        : 'incoming'
      : null;

  return {
    id: conv._id.toString(),
    type: 'private',
    participant: {
      id: other._id.toString(),
      name: other.displayName || other.username,
      username: other.username,
      avatarColor: other.avatarColor,
      online: isUserOnline(other._id.toString()),
    },
    lastMessage: conv.lastMessage || '',
    lastTime: conv.lastMessageAt
      ? new Date(conv.lastMessageAt).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        })
      : '',
    unreadCount,
    favourite: (conv.favourites || []).some(
      (id) => id.toString() === String(currentUserId)
    ),
    status: effectiveStatus,
    requestDirection,
  };
}

// List current user's conversations
router.get('/', authMiddleware, async (req, res) => {
  try {
    const convs = await Conversation.find({
      participants: req.user.id,
      status: { $ne: 'rejected' },
    })
      .populate('participants', 'username displayName avatarColor')
      .sort({ lastMessageAt: -1 });

    const formatted = (
      await Promise.all(convs.map((c) => formatConversation(c, req.user.id)))
    ).filter(Boolean);

    return res.json({ conversations: formatted });
  } catch (err) {
    console.error('List conversations error:', err);
    return res.status(500).json({ error: 'Unable to load conversations.' });
  }
});

// Start or get conversation with a target user
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { targetUserId } = req.body || {};
    if (!targetUserId || targetUserId === req.user.id) {
      return res.status(400).json({ error: 'Valid target user is required.' });
    }

    const target = await User.findById(targetUserId);
    if (!target) return res.status(404).json({ error: 'Target user not found.' });

    let conv = await Conversation.findOne({
      participants: { $all: [req.user.id, targetUserId] },
    }).populate('participants', 'username displayName avatarColor');

    if (!conv) {
      conv = await Conversation.create({
        participants: [req.user.id, targetUserId],
        initiator: req.user.id,
        status: 'pending',
        lastRead: { [req.user.id]: new Date() },
      });
      conv = await conv.populate('participants', 'username displayName avatarColor');
    }

    const formatted = await formatConversation(conv, req.user.id);
    return res.status(201).json({ conversation: formatted });
  } catch (err) {
    console.error('Create conversation error:', err);
    return res.status(500).json({ error: 'Unable to open conversation.' });
  }
});

// Toggle favourite
router.patch('/:id/favourite', authMiddleware, async (req, res) => {
  try {
    const conv = await Conversation.findById(req.params.id);
    if (!conv) return res.status(404).json({ error: 'Conversation not found.' });

    const isParticipant = conv.participants.some(
      (p) => p.toString() === req.user.id
    );
    if (!isParticipant) return res.status(403).json({ error: 'Access denied.' });

    const alreadyFav = conv.favourites.some((f) => f.toString() === req.user.id);
    if (alreadyFav) {
      conv.favourites = conv.favourites.filter((f) => f.toString() !== req.user.id);
    } else {
      conv.favourites.push(req.user.id);
    }
    await conv.save();
    return res.json({ favourite: !alreadyFav });
  } catch (err) {
    console.error('Toggle favourite error:', err);
    return res.status(500).json({ error: 'Unable to update favourite.' });
  }
});

// Mark read
router.patch('/:id/read', authMiddleware, async (req, res) => {
  try {
    const conv = await Conversation.findById(req.params.id);
    if (!conv) return res.status(404).json({ error: 'Conversation not found.' });

    const isParticipant = conv.participants.some(
      (p) => p.toString() === req.user.id
    );
    if (!isParticipant) return res.status(403).json({ error: 'Access denied.' });

    conv.lastRead.set(req.user.id, new Date());
    await conv.save();
    return res.json({ ok: true });
  } catch (err) {
    console.error('Mark read error:', err);
    return res.status(500).json({ error: 'Unable to mark as read.' });
  }
});

module.exports = router;
