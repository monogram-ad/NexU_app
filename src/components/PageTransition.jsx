import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import './Loader.css';

export default function PageTransition({ children }) {
    const [isAnimating, setIsAnimating] = useState(false);
    const location = useLocation();

    useEffect(() => {
        // Start animation and scroll to top immediately on route change
        setIsAnimating(true);
        window.scrollTo(0, 0);

        // Keep the loader visible for 1 second, then fade out
        const transitionTimer = setTimeout(() => {
            setIsAnimating(false);
        }, 1000);

        return () => clearTimeout(transitionTimer);
    }, [location.pathname]);

    return (
        <>
            {isAnimating && (
                <div className="loader-container">
                    <div className="loader"></div>
                </div>
            )}

            {/* Render the new children immediately, they will be hidden under the loader */}
            <div style={{ opacity: isAnimating ? 0 : 1, transition: 'opacity 0.4s ease' }}>
                {children}
            </div>
        </>
    );
}
