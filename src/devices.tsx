import React from 'react';
import { IOS } from './tokens';

/*
 * The hardware around a screen: an iPhone (390x844 CSS px, the iPhone 15/16/17 viewport, Dynamic Island,
 * status bar, home indicator) and a laptop (a MacBook Pro with its notch, or a plain Windows laptop).
 * Drawn shapes only; no maker's logo is drawn.
 */

export const PHONE = { w: 390, h: 844, status: 54, home: 34, radius: 55, bezel: 12 };

function StatusIcons({ ink }: { ink: string }) {
  return (
    <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <svg width="18" height="12" viewBox="0 0 18 12">{[0, 1, 2, 3].map((i) => <rect key={i} x={i * 4.6} y={9 - i * 2.6} width="3.2" height={3 + i * 2.6} rx="0.8" fill={ink} />)}</svg>
      <svg width="16" height="12" viewBox="0 0 16 12"><path d="M8 11.2 L5.7 8.8a3.3 3.3 0 0 1 4.6 0Z M3.6 6.7a6.3 6.3 0 0 1 8.8 0l-1.3 1.3a4.5 4.5 0 0 0-6.2 0Z M1.4 4.5a9.4 9.4 0 0 1 13.2 0l-1.3 1.3a7.6 7.6 0 0 0-10.6 0Z" fill={ink} /></svg>
      <span style={{ width: 25, height: 12, borderRadius: 4, border: `1.3px solid ${ink}`, opacity: 0.95, position: 'relative', boxSizing: 'border-box' }}>
        <span style={{ position: 'absolute', left: 1.5, top: 1.5, bottom: 1.5, width: 17, borderRadius: 2, background: ink }} />
      </span>
    </span>
  );
}

/** An iPhone (390x844 by default; the Claude app screens use 440x956). `ink` is the status bar's colour (dark on a light page, white on a dark one). */
export function IPhoneFrame({ children, ink = '#000', bg = '#fff', time = '9:41', scale = 1, statusBar = true, homeIndicator = true, style, w = PHONE.w, h = PHONE.h }: { children: React.ReactNode; ink?: string; bg?: string; time?: string; scale?: number; statusBar?: boolean; homeIndicator?: boolean; style?: React.CSSProperties; w?: number; h?: number }) {
  const P = { ...PHONE, w, h };
  return (
    <div data-device="iphone" style={{ width: (P.w + P.bezel * 2) * scale, height: (P.h + P.bezel * 2) * scale, ...style }}>
      <div style={{ width: P.w + P.bezel * 2, height: P.h + P.bezel * 2, transform: `scale(${scale})`, transformOrigin: '0 0', borderRadius: P.radius + P.bezel, padding: P.bezel, boxSizing: 'border-box', background: '#0b0b0c', boxShadow: '0 0 0 1.5px #3a3a3c, 0 40px 80px rgba(0,0,0,0.5)' }}>
        <div style={{ position: 'relative', width: P.w, height: P.h, borderRadius: P.radius, overflow: 'hidden', background: bg }}>
          {children}
          {statusBar && (
            <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: P.status, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '4px 30px 0 46px', boxSizing: 'border-box', fontFamily: IOS.sans, fontWeight: 600, fontSize: 17, color: ink, zIndex: 50, pointerEvents: 'none' }}>
              <span>{time}</span>
              <StatusIcons ink={ink} />
            </div>
          )}
          <div style={{ position: 'absolute', top: 11, left: '50%', width: 124, height: 36, marginLeft: -62, borderRadius: 20, background: '#000', zIndex: 51 }} />
          {homeIndicator && <div style={{ position: 'absolute', bottom: 8, left: '50%', width: 134, height: 5, marginLeft: -67, borderRadius: 3, background: ink, opacity: 0.85, zIndex: 51 }} />}
        </div>
      </div>
    </div>
  );
}

/**
 * A laptop: a lid holding the screen and a base. `kind` "mac" draws a MacBook Pro (black bezel, notch,
 * space-black aluminium); "windows" draws a silver laptop with a plain bezel and a camera dot, as the
 * Windows 11 reference shows. The screen is `w` x `h` CSS px; `scale` sizes the whole.
 */
export function LaptopFrame({ kind, w, h, scale = 1, children, style }: { kind: 'mac' | 'windows'; w: number; h: number; scale?: number; children: React.ReactNode; style?: React.CSSProperties }) {
  const bez = kind === 'mac' ? 14 : 10;
  const lidW = w + bez * 2, lidH = h + bez * 2 + (kind === 'mac' ? 6 : 8);
  const baseW = lidW * 1.12, baseH = Math.round(lidW * 0.028);
  const metal = kind === 'mac' ? ['#4a4b4f', '#2c2d30'] : ['#e9eaec', '#b9bbbf'];
  return (
    <div data-device={kind === 'mac' ? 'macbook' : 'windows-laptop'} style={{ width: baseW * scale, height: (lidH + baseH) * scale, ...style }}>
      <div style={{ width: baseW, transform: `scale(${scale})`, transformOrigin: '0 0' }}>
        <div style={{ position: 'relative', width: lidW, height: lidH, margin: '0 auto', borderRadius: kind === 'mac' ? '22px 22px 6px 6px' : '14px 14px 4px 4px', background: '#0a0a0b', boxShadow: `0 0 0 2px ${metal[0]}`, padding: bez, boxSizing: 'border-box' }}>
          <div style={{ position: 'relative', width: w, height: h, overflow: 'hidden', borderRadius: kind === 'mac' ? 8 : 3 }}>{children}</div>
          {kind === 'mac'
            ? <div style={{ position: 'absolute', top: bez, left: '50%', width: 150, height: 24, marginLeft: -75, borderRadius: '0 0 10px 10px', background: '#0a0a0b', zIndex: 60 }} />
            : <div style={{ position: 'absolute', top: 4, left: '50%', width: 5, height: 5, marginLeft: -2.5, borderRadius: 3, background: '#2a2a2e' }} />}
        </div>
        <div style={{ position: 'relative', width: baseW, height: baseH, borderRadius: `3px 3px ${baseH}px ${baseH}px`, background: `linear-gradient(180deg, ${metal[0]}, ${metal[1]})` }}>
          <div style={{ position: 'absolute', left: '50%', top: 0, width: baseW * 0.16, height: baseH * 0.4, marginLeft: -baseW * 0.08, borderRadius: '0 0 8px 8px', background: kind === 'mac' ? '#222326' : '#a6a8ad' }} />
        </div>
      </div>
    </div>
  );
}
