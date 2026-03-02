import { useEffect } from 'react';
import Lenis from '@studio-freight/lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import Header from './components/Header';
import PageTransition from './components/PageTransition';
import Threads from './components/Threads';
import HomePage from './pages/HomePage';
import ProblemPage from './pages/ProblemPage';
import FeaturesPage from './pages/FeaturesPage';
import TechPage from './pages/TechPage';

gsap.registerPlugin(ScrollTrigger);

function App() {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      direction: 'vertical',
      gestureDirection: 'vertical',
      smooth: true,
      mouseMultiplier: 1,
      smoothTouch: false,
      touchMultiplier: 2,
      infinite: false,
    });

    lenis.on('scroll', ScrollTrigger.update);

    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });

    gsap.ticker.lagSmoothing(0);

    return () => {
      lenis.destroy();
      gsap.ticker.remove(lenis.raf);
    };
  }, []);

  return (
    <Router>
      <PageTransition>
        <div className="app-container" style={{ position: 'relative' }}>
          <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', zIndex: 0, pointerEvents: 'none' }}>
            <Threads
              amplitude={1}
              distance={0.6}
              enableMouseInteraction={true}
              color={[0.3, 0.15, 1.0]} /* Deep purple threads to match theme */
            />
          </div>

          <div style={{ position: 'relative', zIndex: 1 }}>
            <Header />
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/problem" element={<ProblemPage />} />
              <Route path="/features" element={<FeaturesPage />} />
              <Route path="/tech" element={<TechPage />} />
            </Routes>
          </div>
        </div>
      </PageTransition>
    </Router>
  );
}

export default App;
