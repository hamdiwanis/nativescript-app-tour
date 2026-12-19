import DefaultTheme from 'vitepress/theme'
import { h, onMounted, watch, nextTick } from 'vue'
import { useRoute } from 'vitepress'
import HeroLogo from './HeroLogo.vue'
import TourDemo from './TourDemo.vue'
import './custom.css'

// reveal fades home-page blocks in as they scroll into view.
let io: IntersectionObserver | undefined
function reveal() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  io?.disconnect()
  io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('at-in')
          io!.unobserve(e.target)
        }
      }
    },
    { rootMargin: '0px 0px -8% 0px' },
  )
  document
    .querySelectorAll('.VPFeatures .item, .at-home h2, .at-home .at-lead, .at-step, .at-compare > div, .tour-demo, .at-shots figure')
    .forEach((el, i) => {
      el.classList.add('at-reveal')
      ;(el as HTMLElement).style.setProperty('--at-delay', `${(i % 3) * 80}ms`)
      io!.observe(el)
    })
}

export default {
  extends: DefaultTheme,
  Layout: () => h(DefaultTheme.Layout, null, { 'home-hero-image': () => h(HeroLogo) }),
  enhanceApp({ app }) {
    app.component('TourDemo', TourDemo)
  },
  setup() {
    const route = useRoute()
    const draw = () => nextTick(reveal)
    onMounted(draw)
    watch(() => route.path, draw)
  },
}
