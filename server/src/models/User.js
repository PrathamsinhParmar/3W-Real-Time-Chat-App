const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 20,
    },
    usernameLower: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    displayName: {
      type: String,
      trim: true,
      maxlength: 40,
    },
    email: {
      type: String,
      sparse: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      select: false,
    },
    isGuest: {
      type: Boolean,
      default: true,
    },
    avatarColor: {
      type: String,
      default: '#2563EB',
    },
    joinedAt: {
      type: Date,
      default: Date.now,
    },
    lastSeenAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

userSchema.methods.toPublicJSON = function toPublicJSON(isOnline = false) {
  return {
    id: this._id.toString(),
    username: this.username,
    displayName: this.displayName || this.username,
    isGuest: this.isGuest,
    avatarColor: this.avatarColor,
    joinedAt: this.joinedAt,
    online: isOnline,
  };
};

module.exports = mongoose.model('User', userSchema);
