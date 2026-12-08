import { ImageResponse } from 'next/og';
import type { Pillar } from '@/config/repos';

export const OG_SIZE = { width: 1200, height: 630 };

/** The light theme's pillar colors; social images cannot use CSS variables. */
const PILLAR_HEX: Record<Pillar, string> = {
  foundations: '#ffd8a8',
  networking: '#a5d8ff',
  data: '#b2f2bb',
  tooling: '#d0bfff',
};

interface CardProps {
  eyebrow: string;
  title: string;
  detail: string;
  pillar?: Pillar;
}

/** A 1200x630 card in the site's notebook style. */
export function ogCard({ eyebrow, title, detail, pillar }: CardProps): ImageResponse {
  const band = pillar ? PILLAR_HEX[pillar] : '#ffe8d9';
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: '#f5f7fa',
          padding: 64,
          fontFamily: 'sans-serif',
          color: '#1b2433',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 64,
              height: 64,
              borderRadius: 12,
              border: '3px solid #1b2433',
              background: '#e8590c',
              color: '#ffffff',
              fontSize: 28,
              fontWeight: 700,
              boxShadow: '4px 4px 0 #1b2433',
            }}
          >
            {'{}'}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', fontSize: 28, fontWeight: 700, lineHeight: 1.05 }}>
            <span>implement</span>
            <span style={{ color: '#5b6577' }}>from scratch</span>
          </div>
        </div>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            background: '#ffffff',
            border: '3px solid #1b2433',
            borderRadius: 18,
            boxShadow: '8px 8px 0 #1b2433',
            overflow: 'hidden',
          }}
        >
          <div style={{ display: 'flex', background: band, padding: '16px 32px', fontSize: 26, fontWeight: 700 }}>
            {eyebrow}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', padding: '28px 32px 34px' }}>
            <div style={{ fontSize: 64, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2 }}>{title}</div>
            <div style={{ marginTop: 18, fontSize: 28, color: '#5b6577' }}>{detail}</div>
          </div>
        </div>
      </div>
    ),
    OG_SIZE
  );
}

/** The `{}` mark from the sidebar, as a square icon `px` pixels wide. */
export function brandIcon(px: number): ImageResponse {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#e8590c',
          borderRadius: px * 0.2,
          color: '#ffffff',
          fontSize: px * 0.5,
          fontWeight: 700,
          letterSpacing: -px * 0.02,
        }}
      >
        {'{}'}
      </div>
    ),
    { width: px, height: px }
  );
}
