import { useEffect } from 'react';
import { useAuth } from '../context/useAuth';
import { Link, useNavigate } from 'react-router-dom';
import './Page.css';

export default function Dashboard() {
    const { user, profile, loading, isTeacher } = useAuth();
    const navigate = useNavigate();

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

    if (!user) return null; // Let the useEffect handle redirection

    return (
        <div className="page-container">
            <div className="page-content">
                <h1>Dashboard</h1>
                <div className="welcome-banner" style={{
                    background: 'rgba(255,255,255,0.02)',
                    backdropFilter: 'blur(10px)',
                    padding: '2.5rem',
                    borderRadius: '24px',
                    border: '1px solid rgba(255,255,255,0.08)',
                    marginBottom: '3rem',
                    boxShadow: '0 20px 50px rgba(0,0,0,0.5)'
                }}>
                    <h2 style={{ fontSize: '2.5rem', fontWeight: 700 }}>Hello, {profile?.email || user.email}</h2>
                    <p style={{ color: 'var(--color-gray)', marginTop: '1rem', fontSize: '1.1rem', letterSpacing: '0.02em' }}>
                        Role: <span style={{ color: 'var(--color-yellow)', fontWeight: 600, textTransform: 'uppercase' }}>{profile?.role}</span> •
                        Field: <span style={{ color: '#fff', fontWeight: 600 }}>{profile?.field_of_study}</span>
                    </p>
                </div>

                <div className="features-grid" style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                    gap: '2rem'
                }}>
                    <Link to="/attendance" style={{ textDecoration: 'none', color: 'inherit' }}>
                        <div className="feature-card" style={{
                            padding: '2rem',
                            background: 'rgba(255,255,255,0.03)',
                            border: '1px solid rgba(255,255,255,0.05)',
                            borderRadius: '20px',
                            transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                            cursor: 'pointer',
                            height: '100%'
                        }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.transform = 'translateY(-10px)';
                                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)';
                                e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.05)';
                                e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                            }}
                        >
                            <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Attendance</h3>
                            <p style={{ color: 'var(--color-gray)', fontSize: '1rem', lineHeight: '1.5' }}>
                                {isTeacher ? 'Mark attendance for students.' : 'Track your attendance percentage.'}
                            </p>
                        </div>
                    </Link>

                    <Link to={isTeacher ? "/teacher/upload" : "/resources"} style={{ textDecoration: 'none', color: 'inherit' }}>
                        <div className="feature-card" style={{
                            padding: '2rem',
                            background: 'rgba(255,255,255,0.03)',
                            border: '1px solid rgba(255,255,255,0.05)',
                            borderRadius: '20px',
                            transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                            cursor: 'pointer',
                            height: '100%'
                        }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.transform = 'translateY(-10px)';
                                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)';
                                e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.05)';
                                e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                            }}
                        >
                            <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Resources</h3>
                            <p style={{ color: 'var(--color-gray)', fontSize: '1rem', lineHeight: '1.5' }}>
                                {isTeacher ? 'Upload notes and assignments.' : 'Download study materials.'}
                            </p>
                        </div>
                    </Link>
                </div>
            </div>
        </div>
    );
}
