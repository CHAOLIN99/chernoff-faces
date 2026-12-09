import { About } from './components/About'
import { Explorer } from './components/explorer/Explorer'
import { FaceLab } from './components/FaceLab'
import { Game } from './components/game/Game'
import { Hero } from './components/Hero'

const REPO_URL = 'https://github.com/CHAOLIN99/chernoff-faces'

export function App() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <nav className="nav" aria-label="Sections">
        <a className="brand" href="#top">
          <span aria-hidden>☺</span> Chernoff Faces
        </a>
        <div className="nav-links">
          <a href="#play">Play</a>
          <a href="#lab">Lab</a>
          <a href="#explore">Your data</a>
          <a href="#about">About</a>
          <a href={REPO_URL}>GitHub</a>
        </div>
      </nav>
      <div id="top" />
      <Hero />
      <main id="main">
        <Game />
        <FaceLab />
        <Explorer />
        <About />
      </main>
      <footer className="footer">
        <p>
          MIT licensed · <a href={REPO_URL}>Source on GitHub</a>
        </p>
      </footer>
    </>
  )
}
