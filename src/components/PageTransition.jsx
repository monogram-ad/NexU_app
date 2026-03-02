import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import './Loader.css';

export default function PageTransition({ children }) {
    const location = useLocation();

    useEffect(() => {
        // Scroll to top immediately on route change
        window.scrollTo(0, 0);
    }, [location.pathname]);

    return (
        <>
            <div key={location.pathname} className="loader-container route-transition-loader">
                <div className="loader"></div>
            </div>
            {children}
        </>
    );
}
