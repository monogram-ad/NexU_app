
import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './Hero.css';

gsap.registerPlugin(ScrollTrigger);

export default function Hero() {
    const containerRef = useRef(null);
    const videoRef = useRef(null);
    const textRef = useRef(null);
    const whiteSlideRef = useRef(null);
    const subtitleRef = useRef(null);

    useLayoutEffect(() => {
        let ctx = gsap.context(() => {

            // Pin the hero section and animate the white slide and subtitle
            const tl = gsap.timeline({
                scrollTrigger: {
                    trigger: containerRef.current,
                    start: 'top top',
                    end: '+=200%', // Increased scroll distance for sequential animation
                    scrub: 1,
                    pin: true,
                }
            });

            // Rescale and fade the ORCHIDS text (the "maximize" effect)
            tl.to(textRef.current,
                { scale: 1.4, opacity: 0, ease: 'power2.in' }, // Reduced scale from 2 to 1.4
                0
            );

            // Parallax the video slightly in the background
            tl.to(videoRef.current, { yPercent: 20, ease: 'none' }, 0);

            // Move the white slide up from the bottom to cover everything
            tl.fromTo(whiteSlideRef.current,
                { yPercent: 100 },
                { yPercent: 0, ease: 'power2.inOut' },
                0.2 // Starts a bit after the text begins to scale
            );

            // Fade and slide the subtitle in AFTER the white background is covering the scene
            tl.fromTo(subtitleRef.current,
                { opacity: 0, y: 30 },
                { opacity: 1, y: 0, ease: 'power2.out' },
                0.8 // Delays until the white slide is well on screen
            );

        }, containerRef);
        return () => ctx.revert();
    }, []);

    return (
        <div className="hero-container" ref={containerRef}>
            <video
                ref={videoRef}
                className="hero-video"
                autoPlay
                muted
                loop
                playsInline
                src="https://assets.codepen.io/3364/fluid-cube.mp4"
            />
            <div className="hero-overlay"></div>

            <div className="white-slide" ref={whiteSlideRef}>
                <div className="hero-subtitle-container" ref={subtitleRef}>
                    <p className="hero-subtitle">redefining communication and tracking for students</p>
                </div>
            </div>

            <div className="hero-content" ref={textRef}>
                <h1 style={{ fontSize: 'clamp(3rem, 15vw, 15rem)' }}>ORCHIDS</h1>
            </div>
        </div>
    );
}

