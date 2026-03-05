import { memo, Suspense, lazy } from 'react';

// Lazy load Lottie for performance
const Lottie = lazy(() => import('lottie-react'));

/**
 * Inline Lottie-style weather animations using compact JSON definitions.
 * These are minimal procedural animations — no external .json files required.
 */

// Minimal rain animation data
const rainAnimation = {
  v: '5.5.7',
  fr: 30,
  ip: 0,
  op: 60,
  w: 100,
  h: 100,
  layers: [
    {
      ty: 4,
      nm: 'drop1',
      ip: 0,
      op: 60,
      shapes: [
        {
          ty: 'rc',
          s: { a: 0, k: [3, 12] },
          p: { a: 0, k: [30, 50] },
          r: { a: 0, k: 2 },
        },
        {
          ty: 'fl',
          c: { a: 0, k: [0.56, 0.77, 1, 0.7] },
        },
      ],
      ks: {
        p: {
          a: 1,
          k: [
            { t: 0, s: [30, 10], e: [30, 90] },
            { t: 30, s: [30, 90], e: [30, 10] },
            { t: 31, s: [30, 10] },
          ],
        },
        o: { a: 0, k: 80 },
      },
    },
    {
      ty: 4,
      nm: 'drop2',
      ip: 10,
      op: 60,
      shapes: [
        {
          ty: 'rc',
          s: { a: 0, k: [3, 10] },
          p: { a: 0, k: [60, 50] },
          r: { a: 0, k: 2 },
        },
        {
          ty: 'fl',
          c: { a: 0, k: [0.56, 0.77, 1, 0.5] },
        },
      ],
      ks: {
        p: {
          a: 1,
          k: [
            { t: 10, s: [60, 5], e: [60, 95] },
            { t: 45, s: [60, 95], e: [60, 5] },
            { t: 46, s: [60, 5] },
          ],
        },
        o: { a: 0, k: 60 },
      },
    },
  ],
};

// Minimal sun animation data (pulsing circle)
const sunAnimation = {
  v: '5.5.7',
  fr: 30,
  ip: 0,
  op: 90,
  w: 100,
  h: 100,
  layers: [
    {
      ty: 4,
      nm: 'glow',
      ip: 0,
      op: 90,
      shapes: [
        {
          ty: 'el',
          s: { a: 0, k: [45, 45] },
          p: { a: 0, k: [50, 50] },
        },
        {
          ty: 'fl',
          c: { a: 0, k: [1, 0.85, 0.2, 0.2] },
        },
      ],
      ks: {
        s: {
          a: 1,
          k: [
            { t: 0, s: [100, 100], e: [115, 115] },
            { t: 45, s: [115, 115], e: [100, 100] },
            { t: 90, s: [100, 100] },
          ],
        },
      },
    },
    {
      ty: 4,
      nm: 'sun',
      ip: 0,
      op: 90,
      shapes: [
        {
          ty: 'el',
          s: { a: 0, k: [30, 30] },
          p: { a: 0, k: [50, 50] },
        },
        {
          ty: 'fl',
          c: { a: 0, k: [1, 0.84, 0, 1] },
        },
      ],
    },
  ],
};

const animationMap = {
  rain: rainAnimation,
  sun: sunAnimation,
  snow: rainAnimation, // reuse with color change
};

function WeatherAnimation({ type = 'sun', size = 64 }) {
  const data = animationMap[type];
  if (!data) return null;

  return (
    <Suspense fallback={<div style={{ width: size, height: size }} />}>
      <Lottie
        animationData={data}
        loop
        autoplay
        style={{ width: size, height: size }}
      />
    </Suspense>
  );
}

export default memo(WeatherAnimation);
