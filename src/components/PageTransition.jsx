import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import './Loader.css';

export default function PageTransition({ children }) {
    const [isAnimating, setIsAnimating] = useState(false);
    const [displayChildren, setDisplayChildren] = useState(children);
    const location = useLocation();

    useEffect(() => {
        // When the route changes, start the loading animation
        setIsAnimating(true);

        // Simulate a brief loading/transition delay for visual effect
        const transitionTimer = setTimeout(() => {
            window.scrollTo(0, 0); // Reset scroll position for the new page
            setDisplayChildren(children); // Swap the DOM content

            // Add a tiny delay to ensure DOM is ready before fading out loader
            setTimeout(() => {
                setIsAnimating(false);
            }, 50);
        }, 1000); // 1-second exact loading time to show off the animation

        return () => clearTimeout(transitionTimer);
    }, [location.pathname]);

    return (
        <>
            {isAnimating && (
                <div className="loader-container">
                    <div className="loader"></div>
                </div>
            )}

            {/* Hide the old content immediately when animating so it doesn't bleed through */}
            <div style={{ opacity: isAnimating ? 0 : 1, transition: 'opacity 0.4s ease' }}>
                {displayChildren}
            </div>
        </>
    );
}
