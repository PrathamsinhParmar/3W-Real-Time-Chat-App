import React, { useState } from 'react';

const USER_ICONS = [
  '/avatars/UserIcon1.png',
  '/avatars/UserIcon2.png',
  '/avatars/UserIcon3.jxl',
];

function pickUserIcon(seed = '') {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  return USER_ICONS[Math.abs(hash) % USER_ICONS.length];
}

export default function Avatar({
  name = '?',
  color = '#2563EB',
  size = 42,
  online = false,
  src,
}) {
  const initial = (name || '?').trim().charAt(0).toUpperCase();
  const [imgSrc, setImgSrc] = useState(() => src || pickUserIcon(name || 'user'));
  const [imgFailed, setImgFailed] = useState(false);

  const handleImgError = () => {
    if (imgSrc !== '/avatars/UserIcon1.png') {
      setImgSrc('/avatars/UserIcon1.png');
    } else {
      setImgFailed(true);
    }
  };

  return (
    <div
      style={{
        position: 'relative',
        width: size,
        height: size,
        borderRadius: '9999px',
        backgroundColor: color,
        color: '#ffffff',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 700,
        fontSize: Math.round(size * 0.4),
        flexShrink: 0,
        userSelect: 'none',
      }}
    >
      {!imgFailed ? (
        <img
          src={imgSrc}
          alt={name}
          onError={handleImgError}
          style={{
            width: '100%',
            height: '100%',
            borderRadius: '9999px',
            objectFit: 'cover',
            display: 'block',
          }}
        />
      ) : (
        initial
      )}
      {online && (
        <span
          aria-label="Online"
          style={{
            position: 'absolute',
            right: 0,
            bottom: 0,
            width: Math.max(10, Math.round(size * 0.26)),
            height: Math.max(10, Math.round(size * 0.26)),
            borderRadius: '50%',
            backgroundColor: 'var(--color-online)',
            border: '2px solid var(--bg-card)',
          }}
        />
      )}
    </div>
  );
}
