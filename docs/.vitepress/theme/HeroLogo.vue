<script setup lang="ts">
// The logo drawn inline so it can move: the guide's flag waves from the pole,
// and a spotlight ring pulses out from behind the shield, like a tour step.
// Wave keyframes keep the same path commands so SVG can tween between them.
const flag = [
  'M134 104 C 116 99, 94 109, 72 104 L 86 123 L 72 142 C 94 147, 116 137, 134 142 Z',
  'M134 104 C 116 111, 94 97, 74 106 L 87 124 L 74 144 C 94 135, 116 149, 134 142 Z',
  'M134 104 C 116 99, 94 109, 72 104 L 86 123 L 72 142 C 94 147, 116 137, 134 142 Z',
].join(';')
</script>

<template>
  <div class="hero-logo" aria-hidden="true">
    <span class="ring" />
    <span class="ring r2" />
    <svg viewBox="0 0 400 440" class="mark">
      <path d="M200 22 382 84 354 340 200 424 46 340 18 84Z" fill="#84bd00" />
      <path d="M200 22 382 84 354 340 200 424Z" fill="#628200" />
      <path d="M18 84 200 22 382 84 380 100 200 39 20 100Z" fill="#e3f99c" />
      <g fill="#314a00">
        <path :d="flag.split(';')[0]">
          <animate attributeName="d" dur="2.6s" repeatCount="indefinite" :values="flag" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" />
        </path>
        <rect x="127" y="104" width="9" height="250" rx="4.5" />
        <circle cx="201" cy="146" r="21" />
        <rect x="128" y="172" width="80" height="20" rx="10" />
        <rect x="174" y="170" width="54" height="98" rx="18" />
        <path d="M222 180l30 34-26 34" fill="none" stroke="#314a00" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" />
        <rect x="174" y="250" width="23" height="106" rx="11.5" />
        <rect x="205" y="250" width="23" height="106" rx="11.5" />
      </g>
    </svg>
  </div>
</template>

<style scoped>
.hero-logo {
  position: relative;
  display: grid;
  place-items: center;
  width: 320px;
  height: 320px;
}
@media (min-width: 640px) {
  .hero-logo { width: 360px; height: 360px; }
}
.mark {
  position: relative;
  z-index: 1;
  width: 62%;
  filter: drop-shadow(0 18px 36px rgb(49 74 0 / 0.35));
  animation: float 6s ease-in-out infinite;
}
.ring {
  position: absolute;
  width: 74%;
  aspect-ratio: 1;
  border-radius: 50%;
  border: 3px solid #84bd00;
  opacity: 0;
  animation: pulse 3.2s cubic-bezier(0.2, 0.8, 0.2, 1) infinite;
}
.ring.r2 { animation-delay: 1.6s; }
@keyframes pulse {
  0% { transform: scale(0.7); opacity: 0.7; }
  100% { transform: scale(1.25); opacity: 0; }
}
@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-8px); }
}
@media (prefers-reduced-motion: reduce) {
  .mark, .ring { animation: none; }
  .ring { display: none; }
}
</style>
