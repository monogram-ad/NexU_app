import { useEffect } from 'react';
import { useAuth } from '../context/useAuth';
import { Link, useNavigate } from 'react-router-dom';
import SpotlightCard from '../components/SpotlightCard';
import './Page.css';

function FeatureCard({ title, desc, to, spotlightColor }) {
    return (
        <Link to={to} style={{ textDecoration: 'none', color: 'inherit' }}>
            <SpotlightCard className="feature-card" spotlightColor={spotlightColor}>
                <h3 style={{ fontSize: '1.45rem', marginBottom: '0.5rem' }}>{title}</h3>
                <p style={{ color: 'var(--color-gray)', fontSize: '1rem', lineHeight: '1.5' }}>{desc}</p>
            </SpotlightCard>
        </Link>
    );
}

export default function Dashboard() {
    const { user, profile, loading, isTeacher } = useAuth();
    const navigate = useNavigate();
    const displayName = profile?.username || user?.username || (profile?.email || user?.email || 'User').split('@')[0];

    useEffect(() => {
        if (!loading && !user) {
            navigate('/login');
        }
    }, [user, loading, navigate]);

    if (loading) return <div className="page-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <div style={{ textAlign: 'center' }}>
            <h2>Loading Your Nexu...</h2>
            <p style={{ color: 'var(--color-gray)', marginTop: '1rem' }}>Hang tight!</p>
        </div>
    </div>;

    if (!user) return null;

    return (
        <div className="page-container">
            <div className="page-content" style={{ maxWidth: '1100px' }}>
                <h1>Dashboard</h1>
                <div className="welcome-banner" style={{
                    background: 'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.02))',
                    padding: '2rem',
                    borderRadius: '24px',
                    border: '1px solid rgba(255,255,255,0.12)',
                    marginBottom: '2rem',
                    boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
                    display: 'grid',
                    gridTemplateColumns: '1.2fr 1fr',
                    gap: '1rem',
                    alignItems: 'center'
                }}>
                    <div>
                        <p style={{ margin: 0, color: 'var(--color-gray)', letterSpacing: '0.08em', textTransform: 'uppercase', fontSize: '0.8rem' }}>Nexu ERP Panel</p>
                        <h2 style={{ fontSize: '2.2rem', fontWeight: 700, marginTop: '0.5rem' }}>{displayName}</h2>
                        <p style={{ color: 'var(--color-gray)', marginTop: '0.4rem', fontSize: '1rem', letterSpacing: '0.02em' }}>
                            {profile?.email || user.email}
                        </p>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                        <div style={{ fontSize: '0.82rem', color: 'var(--color-gray)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Role</div>
                        <div style={{ fontWeight: 700, fontSize: '1.05rem', textTransform: 'uppercase', color: 'var(--color-yellow)' }}>{profile?.role}</div>
                        {profile?.role === 'student' && (
                            <>
                                <div style={{ fontSize: '0.82rem', color: 'var(--color-gray)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Branch</div>
                                <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>{profile?.field_of_study}</div>
                            </>
                        )}
                    </div>
                </div>

                <h2 style={{ marginTop: 0 }}>Core Modules</h2>
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                    gap: '1.2rem'
                }}>
                    <FeatureCard
                        title="Real-Time Attendance"
                        desc={isTeacher ? 'Mark subject-wise attendance and track student status.' : 'Track your attendance percentage subject-wise.'}
                        to="/attendance"
                        spotlightColor="rgba(255, 170, 0, 0.23)"
                    />
                    <FeatureCard
                        title="Exams & Resources"
                        desc={isTeacher ? 'Upload notes/assignments for each branch.' : 'Access branch-wise notes, assignments, and exam resources.'}
                        to={isTeacher ? '/teacher/upload' : '/resources'}
                        spotlightColor="rgba(0, 229, 255, 0.22)"
                    />
                    <FeatureCard
                        title="Matrix Protocol"
                        desc="Official communication channels for announcements, faculty desk, and project groups."
                        to="/matrix"
                        spotlightColor="rgba(255, 0, 132, 0.2)"
                    />
                </div>
            </div>
        </div>
    );
}
