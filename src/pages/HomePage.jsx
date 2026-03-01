import Hero from '../components/Hero';
import StickySection from '../components/StickySection';

export default function HomePage() {
    return (
        <>
            <Hero />
            <div style={{ height: '30vh', backgroundColor: 'var(--color-black)' }}></div>
            <StickySection />
            <div style={{ height: '30vh', backgroundColor: 'var(--color-black)' }}></div>
            <footer style={{
                padding: '20vh 0',
                textAlign: 'center',
                backgroundColor: '#111',
                borderTop: '1px solid #333'
            }}>
                <h2>Still in development</h2>
                <p style={{ color: 'var(--color-gray)', marginTop: '20px' }}>And will be updated in the future.</p>
            </footer>
        </>
    );
}
