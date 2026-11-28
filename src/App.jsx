import { useEffect, useState } from 'react'
import { MotionConfig } from 'framer-motion'
import { startPointer } from './lib/pointer'
import { scrollToId, startSmoothScroll } from './lib/scroll'
import Background from './components/layout/Background'
import Footer from './components/layout/Footer'
import Loader from './components/layout/Loader'
import Navbar from './components/layout/Navbar'
import Hero from './components/hero/Hero'
import About from './components/sections/About'
import Journey from './components/sections/Journey'
import Skills from './components/sections/Skills'
import Projects from './components/sections/Projects'
import Contact from './components/sections/Contact'
import BackToTop from './components/widgets/BackToTop'
import ChatWidget from './components/widgets/ChatWidget'
import Cursor from './components/widgets/Cursor'

export default function App() {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    startPointer()
    startSmoothScroll()
  }, [])

  // Opening the page at an address like /#projects: go there once the loading screen lifts.
  useEffect(() => {
    if (!ready) return
    const id = window.location.hash.slice(1)
    if (id && document.getElementById(id)) scrollToId(id, { immediate: true })
  }, [ready])

  return (
    <MotionConfig reducedMotion="user">
      <Loader onDone={() => setReady(true)} />
      <Background />

      <a
        href="#about"
        onClick={(event) => {
          event.preventDefault()
          scrollToId('about')
        }}
        className="fixed left-4 top-4 z-[100] -translate-y-24 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-bg transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>

      <Navbar ready={ready} />
      <main>
        <Hero ready={ready} />
        <About />
        <Journey />
        <Skills />
        <Projects />
        <Contact />
      </main>
      <Footer />

      <BackToTop />
      <ChatWidget />
      <Cursor />
    </MotionConfig>
  )
}
