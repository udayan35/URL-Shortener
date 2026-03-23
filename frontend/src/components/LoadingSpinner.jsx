import React from 'react';

export default function LoadingSpinner({ fullscreen = false, size = 32 }) {
  const spinner = (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      border: `2px solid rgba(0,229,255,0.15)`,
      borderTopColor: 'var(--accent-cyan)',
      animation: 'spin 0.7s linear infinite',
    }} />
  );

  if (!fullscreen) return spinner;

  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: 'var(--bg-base)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 9999,
    }}>
      {spinner}
    </div>
  );
}
