<script setup lang="ts">
// TourDemo loops a tour over a small phone app: the big circle grows around
// each target in turn, the text follows, the matching stop in the code
// lights up and each move lands in the event log. A finger taps Next, and on
// the last stop taps the target itself, as a user would.
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

// Phone screen: 280 x 580. Shapes are [centre x, centre y, width, height, radius].
type Shape = [x: number, y: number, w: number, h: number, r: number]
interface Stop {
  line: string
  title: string
  text: string
  inner: Shape
  /** Outer circle: centre and radius. */
  outer: [x: number, y: number, r: number]
  /** Top of the text block. */
  textY: number
  /** Where the finger taps: the Next button, or the target. */
  tap: [x: number, y: number]
}

const stops: Stop[] = [
  {
    line: `{ view: search, title: 'Search' },`,
    title: 'Search',
    text: 'Find any message from here.',
    inner: [140, 104, 262, 52, 26],
    outer: [140, 150, 196],
    textY: 150,
    tap: [232, 236],
  },
  {
    line: `{ view: avatar, title: 'Your account' },`,
    title: 'Your account',
    text: 'Profile, notifications, sign out.',
    inner: [242, 56, 60, 60, 30],
    outer: [150, 110, 170],
    textY: 110,
    tap: [232, 196],
  },
  {
    line: `{ view: compose, title: 'Write' },`,
    title: 'Write',
    text: 'Start a new message.',
    inner: [236, 492, 64, 64, 32],
    outer: [150, 440, 168],
    textY: 352,
    tap: [232, 438],
  },
  {
    line: `{ view: stats, title: 'Stats' },`,
    title: 'Stats',
    text: 'See how your week went.',
    inner: [140, 556, 96, 40, 20],
    outer: [140, 490, 160],
    textY: 410,
    tap: [140, 556],
  },
]

const index = ref(0)
const running = ref(true)
const finger = ref<'off' | 'on' | 'press'>('off')
const log = ref<{ id: number; type: string; text: string }[]>([])

const stop = computed(() => stops[index.value])
const last = computed(() => index.value === stops.length - 1)
const shape = (s: Shape) => ({
  left: `${s[0] - s[2] / 2}px`,
  top: `${s[1] - s[3] / 2}px`,
  width: `${s[2]}px`,
  height: `${s[3]}px`,
  borderRadius: `${s[4]}px`,
})
const innerStyle = computed(() => shape(stop.value.inner))
const outerStyle = computed(() => {
  const [x, y, r] = stop.value.outer
  return { left: `${x - r}px`, top: `${y - r}px`, width: `${r * 2}px`, height: `${r * 2}px` }
})
const fingerStyle = computed(() => ({ left: `${stop.value.tap[0]}px`, top: `${stop.value.tap[1]}px` }))

let seq = 0
function event(type: string, text: string) {
  log.value.unshift({ id: seq++, type, text })
  if (log.value.length > 5) log.value.pop()
}

let timers: number[] = []
let alive = true
let visible = false
let looping = false
const wait = (ms: number) => new Promise<void>((r) => timers.push(window.setTimeout(r, ms)))

async function loop() {
  if (looping) return
  looping = true
  while (alive && visible) {
    running.value = true
    for (let i = 0; i < stops.length && alive; i++) {
      index.value = i
      event('onShow', String(i))
      await wait(1700)
      finger.value = 'on'
      await wait(700)
      finger.value = 'press'
      await wait(200)
      finger.value = 'off'
      event('onStep', String(i))
      await wait(150)
    }
    running.value = false
    event('onFinish', '')
    await wait(1800)
    index.value = 0
  }
  looping = false
}

const root = ref<HTMLElement>()
let io: IntersectionObserver | undefined
onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    index.value = 1
    event('onShow', '1')
    return
  }
  io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting
    if (visible) loop()
  })
  io.observe(root.value!)
})
onBeforeUnmount(() => {
  alive = false
  io?.disconnect()
  timers.forEach(clearTimeout)
})
</script>

<template>
  <div ref="root" class="tour-demo" aria-hidden="true">
    <div class="col">
      <div class="win">
        <div class="bar"><i /><i /><i /><span>home-page.ts</span></div>
        <pre class="code"><span class="ln"><span class="k">new</span> <span class="f">AppTour</span>([</span><span
          v-for="(s, i) in stops" :key="i" class="ln step" :class="{ on: running && i === index }">  {{ s.line }}</span><span class="ln">], handlers, { buttons: <span class="k">true</span> }).<span class="f">show</span>();</span></pre>
      </div>
      <div class="win">
        <div class="bar"><i /><i /><i /><span>handlers</span></div>
        <TransitionGroup tag="div" name="row" class="log">
          <div v-for="r in log" :key="r.id" class="row">
            <span class="tag" :data-type="r.type">{{ r.type }}</span>{{ r.text }}
          </div>
        </TransitionGroup>
      </div>
    </div>

    <div class="phone">
      <div class="screen">
        <div class="island" />
        <div class="status"><b>9:41</b><span /></div>
        <div class="app">
          <div class="h1">Inbox</div>
          <div class="avatar" :class="{ lit: running && index === 1 }">HW</div>
          <div class="search" :class="{ lit: running && index === 0 }">Search mail</div>
          <div class="card" style="top: 138px"><b>Welcome aboard</b><small>Tap a tour to see every feature.</small></div>
          <div class="card" style="top: 214px"><b>Design review</b><small>Thursday, 10:00 · 4 people</small></div>
          <div class="card" style="top: 290px"><b>Your week in numbers</b><small>12-day streak, 38 replies</small></div>
          <div class="card" style="top: 366px"><b>Invoice #2041</b><small>Paid, thank you!</small></div>
          <div class="fab" :class="{ lit: running && index === 2 }">+</div>
          <div class="tabs" />
          <span class="tab on" style="left: 0">Inbox</span>
          <span class="tab" :class="{ lit: running && index === 3 }" style="left: 93px">Stats</span>
          <span class="tab" style="left: 186px">Settings</span>
        </div>

        <div class="overlay" :class="{ hidden: !running }">
          <div class="outer" :style="outerStyle" />
          <div class="ripple" :style="innerStyle" :key="'r' + index" />
          <div class="inner" :style="innerStyle" />
          <Transition name="swap" mode="out-in">
            <div :key="index" class="text" :style="{ top: stop.textY + 'px' }">
              <b>{{ stop.title }}</b>
              <p>{{ stop.text }}</p>
              <div class="foot">
                <span>{{ index + 1 }} of {{ stops.length }}</span>
                <em v-if="!last">Skip</em>
                <em v-if="index > 0">Back</em>
                <u>{{ last ? 'Done' : 'Next' }}</u>
              </div>
            </div>
          </Transition>
        </div>
        <span class="finger" :class="finger" :style="fingerStyle" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.tour-demo {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 32px;
  align-items: center;
  max-width: 920px;
  margin: 0 auto;
  --ease: cubic-bezier(0.65, 0, 0.35, 1);
}
@media (max-width: 760px) {
  .tour-demo { grid-template-columns: 1fr; justify-items: center; }
  .col { width: 100%; order: 2; }
}
.col {
  display: grid;
  gap: 16px;
  grid-template-rows: auto 1fr;
}
.win {
  overflow: hidden;
  border-radius: 12px;
  background: #0a1510;
  color: #d6e8d8;
  box-shadow: 0 24px 60px -30px rgb(0 100 39 / 0.55), 0 0 0 1px rgb(255 255 255 / 0.04);
}
.bar {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 14px;
  background: #06100a;
  font: 12px var(--vp-font-family-mono);
  color: #698a72;
}
.bar i {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #1c3123;
}
.bar i:first-child { background: #4fb406; }
.bar span { margin-left: 8px; }
.code {
  margin: 0;
  padding: 14px 0;
  font: 13px/1.75 var(--vp-font-family-mono);
  white-space: pre;
  overflow: hidden;
}
.ln {
  display: block;
  padding: 0 18px;
  transition: background 0.35s, color 0.35s;
}
.step { color: #94b39c; }
.step.on {
  background: rgb(79 180 6 / 0.16);
  color: #c8ff7a;
  box-shadow: inset 3px 0 0 #4fb406;
}
.k { color: #c792ea; }
.f { color: #82aaff; }
.log {
  display: grid;
  gap: 6px;
  padding: 14px 18px;
  min-height: 150px;
  align-content: start;
  font: 12.5px var(--vp-font-family-mono);
  color: #94b39c;
}
.row { display: flex; gap: 10px; align-items: center; }
.tag {
  min-width: 70px;
  padding: 1px 8px;
  border-radius: 6px;
  text-align: center;
  background: #14241a;
  color: #a6c6ad;
}
.tag[data-type='onShow'] { background: rgb(79 180 6 / 0.18); color: #b4ee6a; }
.tag[data-type='onFinish'] { background: #4fb406; color: #002a10; }
.row-enter-active { transition: all 0.35s var(--ease); }
.row-enter-from { opacity: 0; transform: translateX(-8px); }
.row-leave-active { display: none; }

/* ------------------------------------------------------------ the phone */
.phone {
  padding: 10px;
  border-radius: 46px;
  background: #0a1510;
  box-shadow: 0 30px 70px -30px rgb(0 100 39 / 0.6), inset 0 0 0 2px #1c3123;
}
.screen {
  position: relative;
  width: 280px;
  height: 580px;
  overflow: hidden;
  border-radius: 36px;
  background: #f3f8f2;
  color: #1b1f27;
  font-size: 12.5px;
}
.island {
  position: absolute;
  z-index: 5;
  left: 50%;
  top: 9px;
  width: 84px;
  height: 24px;
  margin-left: -42px;
  border-radius: 12px;
  background: #000;
}
.status {
  position: absolute;
  z-index: 5;
  inset: 0 0 auto;
  display: flex;
  justify-content: space-between;
  padding: 13px 28px 0;
  font-size: 12px;
}
.status span { width: 20px; height: 9px; margin-top: 3px; border-radius: 3px; background: currentColor; }
.app > * { position: absolute; }
.h1 { left: 18px; top: 40px; font-size: 24px; font-weight: 800; color: #002a10; letter-spacing: -0.02em; }
.avatar {
  left: 222px;
  top: 36px;
  width: 40px;
  height: 40px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: #4fb406;
  color: #002a10;
  font-weight: 700;
}
.search {
  left: 18px;
  top: 88px;
  width: 244px;
  height: 32px;
  display: flex;
  align-items: center;
  padding: 0 12px;
  box-sizing: border-box;
  border: 1px solid #e2ebe3;
  border-radius: 10px;
  background: #fff;
  color: #9aa09a;
}
.card {
  left: 18px;
  width: 244px;
  height: 64px;
  display: grid;
  align-content: center;
  gap: 2px;
  padding: 0 12px;
  box-sizing: border-box;
  border: 1px solid #e2ebe3;
  border-radius: 12px;
  background: #fff;
}
.card small { color: #7b8178; font-size: 11px; }
.fab {
  left: 212px;
  top: 468px;
  width: 48px;
  height: 48px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: #2a8f00;
  color: #fff;
  font-size: 24px;
  box-shadow: 0 6px 14px rgb(0 100 39 / 0.35);
}
.tabs {
  inset: auto 0 0;
  height: 48px;
  border-top: 1px solid #e2ebe3;
  background: #fff;
}
.tab {
  top: 532px;
  width: 94px;
  height: 48px;
  padding-top: 16px;
  box-sizing: border-box;
  text-align: center;
  color: #7b8178;
  font-size: 11px;
}
.tab.on { color: #037a33; font-weight: 700; }
/* The target sits above the overlay, as the plugin draws it on top of the inner shape. */
.lit { z-index: 4; transition: z-index 0s 0.3s; }
.tab.lit { top: 536px; height: 40px; padding-top: 12px; }

/* --------------------------------------------------------- the overlay */
.overlay { position: absolute; inset: 0; z-index: 3; transition: opacity 0.4s; }
.overlay.hidden { opacity: 0; }
.overlay > * { position: absolute; }
.outer {
  border-radius: 50%;
  background: rgb(3 122 51 / 0.96);
  box-shadow: 0 16px 40px rgb(0 0 0 / 0.25);
  transition: all 0.6s var(--ease);
}
.inner {
  background: #fff;
  transition: all 0.6s var(--ease);
}
.ripple {
  border: 2px solid rgb(255 255 255 / 0.9);
  box-sizing: border-box;
  transition: all 0.6s var(--ease);
  animation: pulse 1.6s 0.5s ease-out infinite;
  opacity: 0;
}
@keyframes pulse {
  0% { transform: scale(1); opacity: 0.9; }
  100% { transform: scale(1.3); opacity: 0; }
}
.text { left: 22px; width: 236px; color: #fff; }
.text b { font-size: 17px; }
.text p { margin: 2px 0 10px; color: #c8ff7a; font-size: 12.5px; line-height: 1.4; }
.foot { display: flex; align-items: center; gap: 10px; font-size: 11.5px; }
.foot span { flex: 1; color: #b8e0bf; }
.foot em { font-style: normal; font-weight: 700; color: #c8ff7a; }
.foot u { text-decoration: none; padding: 5px 12px; border-radius: 99px; background: #fff; color: #037a33; font-weight: 700; }
.swap-enter-active { transition: opacity 0.3s 0.25s, transform 0.3s 0.25s; }
.swap-leave-active { transition: opacity 0.15s; }
.swap-enter-from { opacity: 0; transform: translateY(-6px); }
.swap-leave-to { opacity: 0; }

.finger {
  position: absolute;
  z-index: 6;
  width: 30px;
  height: 30px;
  margin: -15px 0 0 -15px;
  border-radius: 50%;
  background: rgb(255 255 255 / 0.55);
  border: 2px solid rgb(255 255 255 / 0.9);
  box-shadow: 0 2px 8px rgb(0 0 0 / 0.3);
  opacity: 0;
  transform: scale(1.4);
  transition: opacity 0.3s, transform 0.2s;
}
.finger.on { opacity: 1; transform: scale(1); }
.finger.press { opacity: 1; transform: scale(0.75); }

@media (prefers-reduced-motion: reduce) {
  .outer, .inner, .ripple, .finger, .ln { transition: none; animation: none; }
}
</style>
