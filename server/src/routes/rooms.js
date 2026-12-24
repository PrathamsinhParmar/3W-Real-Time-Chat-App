const express = require('express');
const Room = require('../models/Room');
const { authMiddleware } = require('../middleware/auth');
const { getRoomOnlineCount } = require('../utils/onlineTracker');

const router = express.Router();
const ACCENTS = ['#2563EB', '#EC4899', '#8B5CF6', '#F97316', '#22C55E'];

function formatRoom(room, userId) {
  const members = (room.members || []).map((m) => m.toString());
  return {
    id: room._id.toString(),
    name: room.name,
    description: room.description,
    accent: room.accent,
    memberCount: members.length,
    onlineCount: getRoomOnlineCount(room._id.toString()),
    joined: members.includes(String(userId)),
    createdAt: room.createdAt,
  };
}

// List all rooms
router.get('/', authMiddleware, async (req, res) => {
  try {
    const rooms = await Room.find().sort({ createdAt: -1 });
    return res.json({
      rooms: rooms.map((room) => formatRoom(room, req.user.id)),
    });
  } catch (err) {
    console.error('List rooms error:', err);
    return res.status(500).json({ error: 'Unable to load rooms.' });
  }
});

// Create a room
router.post('/', authMiddleware, async (req, res) => {
  try {
    const name = String(req.body?.name || '').trim();
    const description = String(req.body?.description || '').trim();
    if (name.length < 2 || name.length > 50) {
      return res.status(400).json({ error: 'Room name must be 2–50 characters.' });
    }

    const count = await Room.countDocuments();
    const room = await Room.create({
      name,
      description: description || 'Open community room',
      accent: ACCENTS[count % ACCENTS.length],
      createdBy: req.user.id,
      members: [req.user.id],
    });

    return res.status(201).json({ room: formatRoom(room, req.user.id) });
  } catch (err) {
    console.error('Create room error:', err);
    return res.status(500).json({ error: 'Unable to create room.' });
  }
});

// Join a room
router.post('/:id/join', authMiddleware, async (req, res) => {
  try {
    const room = await Room.findByIdAndUpdate(
      req.params.id,
      { $addToSet: { members: req.user.id } },
      { new: true }
    );
    if (!room) return res.status(404).json({ error: 'Room not found.' });
    return res.json({ room: formatRoom(room, req.user.id) });
  } catch (err) {
    console.error('Join room error:', err);
    return res.status(500).json({ error: 'Unable to join room.' });
  }
});

module.exports = router;
