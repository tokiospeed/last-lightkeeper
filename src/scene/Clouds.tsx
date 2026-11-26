import { Layer } from './Layer';

function BackClouds() {
  return (
    <>
      <path
        d="M70 168 C78 118 150 104 196 132 C214 96 286 92 324 126 C360 104 430 118 418 156 C340 184 160 190 70 168 Z"
        fill="#B7C3D0"
        opacity="0.28"
      />
      <path
        d="M520 112 C540 78 620 70 668 98 C700 72 770 78 792 112 C760 136 600 142 520 112 Z"
        fill="#C5CED8"
        opacity="0.22"
      />
      <path
        d="M1048 96 C1070 58 1188 52 1246 90 C1290 62 1376 74 1392 112 C1320 140 1120 146 1048 96 Z"
        fill="#D5D7E4"
        opacity="0.16"
      />
      <path
        d="M180 96 C260 88 340 108 420 96"
        fill="none"
        stroke="#8A9EB2"
        strokeWidth="1.1"
        opacity="0.35"
      />
      <path
        d="M860 70 C980 60 1120 84 1240 68"
        fill="none"
        stroke="#9B91B8"
        strokeWidth="0.8"
        opacity="0.28"
      />
    </>
  );
}

function MidClouds() {
  return (
    <>
      <path
        d="M40 250 C60 200 150 186 210 214 C240 184 330 180 372 220 C420 196 500 214 486 256 C400 286 140 292 40 250 Z"
        fill="#52617A"
        opacity="0.38"
      />
      <path
        d="M250 214 C280 196 340 198 360 220 C330 236 280 234 250 214 Z"
        fill="#D5D7E4"
        opacity="0.1"
      />
      <path
        d="M640 196 C670 150 790 142 860 176 C910 148 1010 160 1024 204 C940 240 740 246 640 196 Z"
        fill="#5c6d84"
        opacity="0.34"
      />
      <path
        d="M1044 154 C1062 104 1160 86 1230 122 C1288 96 1378 112 1394 158 C1310 196 1120 204 1044 154 Z"
        fill="#6a7c92"
        opacity="0.4"
      />
      <path
        d="M1120 118 C1168 104 1236 112 1272 136"
        fill="none"
        stroke="#D5D7E4"
        strokeWidth="1.2"
        opacity="0.18"
      />
      <path
        d="M200 300 C420 286 680 320 980 300 C1200 286 1400 310 1560 298"
        fill="none"
        stroke="#8A9EB2"
        strokeWidth="6"
        opacity="0.08"
        strokeLinecap="round"
      />
    </>
  );
}

function Sheet({ variant }: { variant: 'back' | 'mid' }) {
  return (
    <svg className="cloud-sheet" viewBox="0 0 1600 900" aria-hidden="true">
      {variant === 'back' ? <BackClouds /> : <MidClouds />}
    </svg>
  );
}

export function CloudLayer({
  variant,
  depth,
  duration,
}: {
  variant: 'back' | 'mid';
  depth: number;
  duration: string;
}) {
  return (
    <Layer depth={depth}>
      <div className={`reveal ${variant === 'back' ? 'reveal-clouds' : 'reveal-clouds-mid'}`}>
        <div className="cloud-mask">
          <div className="cloud-track anim" style={{ animationDuration: duration, animationDelay: variant === 'back' ? '-40s' : '-18s' }}>
            <Sheet variant={variant} />
            <Sheet variant={variant} />
          </div>
        </div>
      </div>
    </Layer>
  );
}
