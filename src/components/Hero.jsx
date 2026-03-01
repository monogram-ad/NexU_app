import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import './Hero.css';

export default function Hero() {
    const containerRef = useRef(null);
    const textRef = useRef(null);
    const videoRef = useRef(null);

    useEffect(() => {
        let ctx = gsap.context(() => {
            // Parallax text and video
            gsap.to(textRef.current, {
                scrollTrigger: {
                    trigger: containerRef.current,
                    start: 'top top',
                    end: 'bottom top',
                    scrub: true,
                },
                y: '50%',
                scale: 1.5,
                ease: 'none'
            });

            gsap.to(videoRef.current, {
                scrollTrigger: {
                    trigger: containerRef.current,
                    start: 'top top',
                    end: 'bottom top',
                    scrub: true,
                },
                y: '20%',
                ease: 'none'
            });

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
            <div className="hero-text" ref={textRef}>
                <h1 style={{ fontSize: 'clamp(3rem, 15vw, 15rem)' }}>ORCHIDS</h1>
            </div>
        </div>
    );
}
