import { Suspense, lazy, useEffect } from 'react';
import Lenis from '@studio-freight/lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import './App.css';
import CardNav from './components/CardNav';
import PageTransition from './components/PageTransition';
import ScrollCanvas from './components/ScrollCanvas';
import HomePage from './pages/HomePage';

const NAV_ITEMS = [
  {
    label: 'The Problem',
    bgColor: '#0D0716',
    textColor: '#fff',
    links: [
      { label: 'Why Nexu?', ariaLabel: 'Why Nexu', href: '/problem' },
    ]
  },
  {
    label: 'Features',
    bgColor: '#170D27',
    textColor: '#fff',
    links: [
      { label: 'Core Features', ariaLabel: 'Core Features', href: '/features' },
    ]
  },
  {
    label: 'Tech Stack',
    bgColor: '#271E37',
    textColor: '#fff',
    links: [
      { label: 'Our Stack', ariaLabel: 'Our Tech Stack', href: '/tech' },
    ]
  }
];

const ProblemPage = lazy(() => import('./pages/ProblemPage'));
const FeaturesPage = lazy(() => import('./pages/FeaturesPage'));
const TechPage = lazy(() => import('./pages/TechPage'));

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

    const tickerCallback = (time) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tickerCallback);

    gsap.ticker.lagSmoothing(0);

    return () => {
      lenis.destroy();
      gsap.ticker.remove(tickerCallback);
    };
  }, []);

  return (
    <Router>
      <PageTransition>
        <div className="app-container">
          <div className="app-content">
            <CardNav
              items={NAV_ITEMS}
              baseColor="#000000"
              menuColor="#fff"
              buttonBgColor="#fff"
              buttonTextColor="#000"
              ease="power3.out"
            />
            <Suspense
              fallback={
                <div className="loader-container" aria-hidden="true">
                  <div className="loader" />
                </div>
              }
            >
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/problem" element={<ProblemPage />} />
                <Route path="/features" element={<FeaturesPage />} />
                <Route path="/tech" element={<TechPage />} />
              </Routes>
            </Suspense>
          </div>
        </div>
      </PageTransition>
    </Router>
  );
}

export default App;
