<script setup lang="ts">
// The logo drawn inline so the compass can move: the needle swings to a new
// heading, overshoots and settles like a real compass, the way a tour points
// to one step after another, then comes back to the logo's own heading (45°).
// Same geometry as logo.svg.
</script>

<template>
  <div class="hero-logo" aria-hidden="true">
    <span class="ring" />
    <span class="ring r2" />
    <svg viewBox="0 0 400 400" class="mark">
        <defs>
          <linearGradient id="hl-left" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#8ee21f"/>
            <stop offset="0.55" stop-color="#4fb406"/>
            <stop offset="1" stop-color="#2a8f00"/>
          </linearGradient>
          <linearGradient id="hl-right" x1="1" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#16a04a"/>
            <stop offset="0.5" stop-color="#037a33"/>
            <stop offset="1" stop-color="#006427"/>
          </linearGradient>
          <radialGradient id="hl-dial" cx="0.35" cy="0.3" r="0.8">
            <stop offset="0" stop-color="#ffffff" stop-opacity="0.18"/>
            <stop offset="1" stop-color="#000000" stop-opacity="0.12"/>
          </radialGradient>
          <linearGradient id="hl-ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#f4f6f2"/>
            <stop offset="0.5" stop-color="#b9c0b6"/>
            <stop offset="1" stop-color="#eef1ec"/>
          </linearGradient>
          <clipPath id="hl-box"><rect x="6" y="6" width="388" height="388" rx="92"/></clipPath>
          <clipPath id="hl-dial-clip"><circle cx="200" cy="200" r="146"/></clipPath>
        </defs>

        <!-- rounded box, split light / dark down the middle -->
        <g clip-path="url(#hl-box)">
          <rect x="6" y="6" width="194" height="388" fill="url(#hl-left)"/>
          <rect x="200" y="6" width="194" height="388" fill="url(#hl-right)"/>
        </g>
        <rect x="7" y="7" width="386" height="386" rx="91" fill="none" stroke="#c8ff7a" stroke-opacity="0.45" stroke-width="2"/>

        <!-- dial -->
        <g clip-path="url(#hl-dial-clip)">
          <rect x="54" y="54" width="146" height="292" fill="#3aa300"/>
          <rect x="200" y="54" width="146" height="292" fill="#047532"/>
          <circle cx="200" cy="200" r="146" fill="url(#hl-dial)"/>
        </g>
        <circle cx="200" cy="200" r="146" fill="none" stroke="url(#hl-ring)" stroke-width="4"/>

        <!-- needle: drawn pointing north, turned by CSS around the pivot -->
        <g class="needle">
        <g transform="translate(200 200)">
          <path d="M0 -129 32 0 0 0Z" fill="#d9ded6"/>
          <path d="M0 -129 -32 0 0 0Z" fill="#ffffff"/>
          <path d="M0 129 32 0 0 0Z" fill="#b8e0bf"/>
          <path d="M0 129 -32 0 0 0Z" fill="#e2f4e3"/>
          <circle r="13" fill="#dfe3dc"/>
          <circle r="9" fill="#0a8a3a"/>
          <circle cx="-2.5" cy="-2.5" r="3" fill="#5fd07f" opacity="0.7"/>
        </g>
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
  overflow: visible;
  filter: drop-shadow(0 18px 36px rgb(0 70 25 / 0.35));
  animation: float 6s ease-in-out infinite;
}
.needle {
  transform-box: view-box;
  transform-origin: 200px 200px;
  transform: rotate(45deg);
  filter: drop-shadow(0 3px 3px rgb(0 40 10 / 0.35));
  animation: compass 9s ease-in-out infinite;
}
/* Each move: swing past the new heading, then a damped wobble onto it. */
@keyframes compass {
  0%, 10% { transform: rotate(45deg); }
  15% { transform: rotate(178deg); }
  18% { transform: rotate(146deg); }
  21% { transform: rotate(165deg); }
  24% { transform: rotate(157deg); }
  27%, 40% { transform: rotate(160deg); }
  45% { transform: rotate(-92deg); }
  48% { transform: rotate(-58deg); }
  51% { transform: rotate(-77deg); }
  54% { transform: rotate(-68deg); }
  57%, 70% { transform: rotate(-70deg); }
  76% { transform: rotate(62deg); }
  79% { transform: rotate(38deg); }
  82% { transform: rotate(49deg); }
  85% { transform: rotate(43deg); }
  88%, 100% { transform: rotate(45deg); }
}
.ring {
  position: absolute;
  width: 74%;
  aspect-ratio: 1;
  border-radius: 23%; /* the logo box: rx 92 of 400 */
  border: 3px solid #4fb406;
  opacity: 0;
  animation: pulse 3s cubic-bezier(0.2, 0.8, 0.2, 1) infinite;
}
.ring.r2 { animation-delay: 1.5s; }
@keyframes pulse {
  0% { transform: scale(0.7); opacity: 0.7; }
  100% { transform: scale(1.25); opacity: 0; }
}
@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-8px); }
}
@media (prefers-reduced-motion: reduce) {
  .mark, .needle, .ring { animation: none; }
  .ring { display: none; }
}
</style>
