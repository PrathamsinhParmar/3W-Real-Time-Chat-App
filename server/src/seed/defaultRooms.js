const Room = require('../models/Room');

const DEFAULT_ROOMS = [
  {
    name: 'General Lounge',
    description: 'Hang out, say hello, and meet people online today.',
    accent: '#2563EB',
  },
  {
    name: 'Design & UI',
    description: 'Share components, color palettes, and layout critiques.',
    accent: '#EC4899',
  },
  {
    name: 'Node & React',
    description: 'Socket.io, MongoDB, Express, and React architecture.',
    accent: '#8B5CF6',
  },
  {
    name: 'Late Night Beats',
    description: 'Lo-fi, synthwave, and coding playlists.',
    accent: '#F97316',
  },
];

async function seedDefaultRooms() {
  const count = await Room.countDocuments();
  if (count === 0) {
    await Room.insertMany(DEFAULT_ROOMS);
    console.log('Seeded default rooms.');
  }
}

module.exports = seedDefaultRooms;
