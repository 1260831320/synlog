import type { Directive } from 'vue'

type RevealValue = number | { delay?: number }

let observer: IntersectionObserver | null = null

function resolveDelay(value: RevealValue | undefined) {
  if (typeof value === 'number') {
    return value
  }

  if (typeof value === 'object' && value && typeof value.delay === 'number') {
    return value.delay
  }

  return 0
}

function shouldReduceMotion() {
  return typeof document !== 'undefined' && document.documentElement.classList.contains('reduced-motion')
}

function getObserver() {
  if (observer || typeof IntersectionObserver === 'undefined') {
    return observer
  }

  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return
        }

        const element = entry.target as HTMLElement
        element.classList.add('is-visible')
        observer?.unobserve(element)
      })
    },
    {
      threshold: 0.18,
      rootMargin: '0px 0px -10% 0px',
    },
  )

  return observer
}

export function initializeMotionPreferences() {
  if (typeof window === 'undefined') {
    return
  }

  const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  const syncClassNames = () => {
    const root = document.documentElement
    root.classList.toggle('reduced-motion', mediaQuery.matches)
    root.classList.toggle('motion-ready', !mediaQuery.matches)
  }

  syncClassNames()

  if (typeof mediaQuery.addEventListener === 'function') {
    mediaQuery.addEventListener('change', syncClassNames)
  } else if ('addListener' in mediaQuery) {
    mediaQuery.addListener(syncClassNames)
  }
}

export const revealDirective: Directive<HTMLElement, RevealValue> = {
  mounted(el, binding) {
    el.setAttribute('data-reveal', '')
    el.style.setProperty('--reveal-delay', `${resolveDelay(binding.value)}ms`)

    if (shouldReduceMotion()) {
      el.classList.add('is-visible')
      return
    }

    const instance = getObserver()

    if (!instance) {
      el.classList.add('is-visible')
      return
    }

    requestAnimationFrame(() => instance.observe(el))
  },
  unmounted(el) {
    observer?.unobserve(el)
  },
}
