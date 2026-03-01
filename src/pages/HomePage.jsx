import Hero from '../components/Hero';
import StickySection from '../components/StickySection';

export default function HomePage() {
    return (
        <>
            <Hero />
            <StickySection />
            <footer style={{
                padding: '20vh 0',
                textAlign: 'center',
                backgroundColor: 'var(--color-black)', // Changed from #111 to match the main theme
                borderTop: 'none' // Removed the #333 border to remove the separation line
            }}>
                <h2>Still in development</h2>
                <p style={{ color: 'var(--color-gray)', marginTop: '20px' }}>And will be updated in the future.</p>
            </footer>
        </>
    );
}
