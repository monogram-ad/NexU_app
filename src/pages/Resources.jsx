import { useMemo, useState } from 'react';
import { useAuth } from '../context/useAuth';
import { Navigate } from 'react-router-dom';
import { GoDownload } from 'react-icons/go';
import { useQuery } from '@tanstack/react-query';
import './Page.css';
import { resourceApi } from '../lib/localBase';

const toLocalDateKey = (dateLike = new Date()) => {
    const d = dateLike instanceof Date ? dateLike : new Date(dateLike);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
};

export default function Resources() {
    const { user, profile, loading: authLoading, profileError } = useAuth();
    const [calendarMonth, setCalendarMonth] = useState(new Date());
    const [hoveredDate, setHoveredDate] = useState('');

    const resourcesQuery = useQuery({
        queryKey: ['resources', profile?.field_of_study],
        enabled: !!user && !!profile?.field_of_study,
        queryFn: async () => {
            return await resourceApi.listByField(profile.field_of_study);
        },
    });

    const resources = resourcesQuery.data ?? [];
    const resourcesError = resourcesQuery.error?.message || '';
    const notes = resources.filter((res) => res.type === 'note');
    const assignments = resources.filter((res) => res.type === 'assignment');
    const deadlineMap = useMemo(() => {
        const map = new Map();
        assignments.forEach((item) => {
            if (!item.deadline) return;
            map.set(item.deadline, (map.get(item.deadline) || 0) + 1);
        });
        return map;
    }, [assignments]);

    const deadlineResourcesMap = useMemo(() => {
        const map = new Map();
        assignments.forEach((item) => {
            if (!item.deadline) return;
            if (!map.has(item.deadline)) map.set(item.deadline, []);
            map.get(item.deadline).push(item);
        });
        return map;
    }, [assignments]);

    const calendarDays = useMemo(() => {
        const year = calendarMonth.getFullYear();
        const month = calendarMonth.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const startPadding = firstDay.getDay();

        const cells = [];
        for (let i = 0; i < startPadding; i += 1) cells.push(null);
        for (let d = 1; d <= lastDay.getDate(); d += 1) {
            const date = new Date(year, month, d);
            const iso = toLocalDateKey(date);
            cells.push({ day: d, iso, count: deadlineMap.get(iso) || 0 });
        }
        return cells;
    }, [calendarMonth, deadlineMap]);

    const handleDownload = async (resource) => {
        const url = resource.file_url;
        if (!url) return;
        const safeName = `${(resource.title || 'resource').replace(/[^a-z0-9_-]/gi, '_')}.pdf`;
        try {
            if (url.startsWith('data:')) {
                const res = await fetch(url);
                const blob = await res.blob();
                const objectUrl = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = objectUrl;
                link.download = safeName;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                URL.revokeObjectURL(objectUrl);
                return;
            }

            const link = document.createElement('a');
            link.href = url;
            link.download = safeName;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch {
            window.open(url, '_blank', 'noopener,noreferrer');
        }
    };

    if (authLoading) return <div className="page-container">Loading...</div>;
    if (!user) return <Navigate to="/login" />;
    if (profileError) return <div className="page-container">{profileError}</div>;
    if (!profile) return <div className="page-container">Loading profile...</div>;
    if (profile.role === 'teacher') return <Navigate to="/teacher/upload" />;
    if (resourcesQuery.isLoading) return <div className="page-container">Loading...</div>;

    return (
        <div className="page-container">
            <div className="page-content">
                <h1>Resource Feed</h1>
                {resourcesQuery.isFetching && !resourcesQuery.isLoading && (
                    <p style={{ color: 'var(--color-gray)', marginBottom: '0.8rem', fontSize: '0.9rem' }}>
                        Refreshing...
                    </p>
                )}
                <p style={{ color: 'var(--color-gray)', marginBottom: '2rem' }}>
                    Materials for {profile.field_of_study} students.
                </p>
                {resourcesError && (
                    <div style={{ color: 'var(--color-orange)', marginBottom: '1rem' }}>
                        {resourcesError}
                    </div>
                )}

                <div className="resources-list" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    {resources.length === 0 ? <p>No resources available yet.</p> : null}

                    <section>
                        <h2 style={{ marginBottom: '0.8rem' }}>Notes</h2>
                        {notes.length === 0 ? (
                            <p style={{ color: 'var(--color-gray)' }}>No notes uploaded yet.</p>
                        ) : (
                            notes.map((res) => (
                                <div key={res.id} className="tech-highlight" style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    padding: '1.5rem',
                                    background: 'rgba(255,255,255,0.02)',
                                    border: '1px solid rgba(255,255,255,0.1)',
                                    borderRadius: '12px',
                                    marginBottom: '0.8rem'
                                }}>
                                    <div>
                                        <div style={{
                                            display: 'inline-block',
                                            padding: '0.2rem 0.5rem',
                                            borderRadius: '4px',
                                            fontSize: '0.7rem',
                                            fontWeight: 700,
                                            textTransform: 'uppercase',
                                            background: '#4CAF50',
                                            marginBottom: '0.5rem'
                                        }}>
                                            Note
                                        </div>
                                        <h3 style={{ margin: 0 }}>{res.title}</h3>
                                        <p style={{ color: 'var(--color-gray)', fontSize: '0.8rem', marginTop: '0.2rem' }}>
                                            Uploaded: {new Date(res.created_at).toLocaleDateString()}
                                        </p>
                                    </div>
                                    <button
                                        className="card-nav-cta-button"
                                        style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                                        onClick={() => handleDownload(res)}
                                    >
                                        <GoDownload /> Download
                                    </button>
                                </div>
                            ))
                        )}
                    </section>

                    <section>
                        <h2 style={{ marginBottom: '0.8rem' }}>Assignments</h2>
                        {assignments.length > 0 && (
                            <div className="tech-highlight" style={{ marginBottom: '0.8rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.8rem' }}>
                                    <h3 style={{ margin: 0 }}>Deadline Calendar</h3>
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        <button
                                            className="card-nav-cta-button"
                                            style={{ height: '36px', background: 'rgba(255,255,255,0.12)', color: '#fff' }}
                                            onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1))}
                                        >
                                            Prev
                                        </button>
                                        <button
                                            className="card-nav-cta-button"
                                            style={{ height: '36px', background: 'rgba(255,255,255,0.12)', color: '#fff' }}
                                            onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1))}
                                        >
                                            Next
                                        </button>
                                    </div>
                                </div>
                                <p style={{ color: 'var(--color-gray)', marginTop: 0 }}>
                                    {calendarMonth.toLocaleString(undefined, { month: 'long', year: 'numeric' })}
                                </p>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: '0.45rem' }}>
                                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                                        <div key={d} style={{ color: 'var(--color-gray)', fontSize: '0.82rem', textTransform: 'uppercase' }}>{d}</div>
                                    ))}
                                    {calendarDays.map((cell, idx) => (
                                        <div
                                            key={`${cell?.iso || 'empty'}-${idx}`}
                                            style={{
                                                minHeight: '66px',
                                                border: '1px solid rgba(255,255,255,0.08)',
                                                borderRadius: '10px',
                                                padding: '0.45rem',
                                                background: cell?.count ? 'rgba(255, 106, 65, 0.22)' : 'rgba(255,255,255,0.02)',
                                                position: 'relative',
                                            }}
                                            onMouseEnter={() => {
                                                if (cell?.count) setHoveredDate(cell.iso);
                                            }}
                                            onMouseLeave={() => setHoveredDate('')}
                                        >
                                            {cell ? (
                                                <>
                                                    <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{cell.day}</div>
                                                    {cell.count > 0 ? (
                                                        <div style={{ fontSize: '0.75rem', marginTop: '0.25rem' }}>
                                                            {cell.count} deadline{cell.count > 1 ? 's' : ''}
                                                        </div>
                                                    ) : null}
                                                    {hoveredDate === cell.iso && (
                                                        <div style={{
                                                            position: 'absolute',
                                                            left: '0.4rem',
                                                            top: 'calc(100% + 6px)',
                                                            zIndex: 30,
                                                            width: '220px',
                                                            background: '#0b0b0b',
                                                            border: '1px solid rgba(255,255,255,0.2)',
                                                            borderRadius: '10px',
                                                            padding: '0.55rem',
                                                            boxShadow: '0 16px 30px rgba(0,0,0,0.45)',
                                                        }}>
                                                            <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--color-gray)', marginBottom: '0.35rem' }}>
                                                                Due on {cell.iso}
                                                            </div>
                                                            {(deadlineResourcesMap.get(cell.iso) || []).map((resItem) => (
                                                                <button
                                                                    key={resItem.id}
                                                                    className="card-nav-cta-button"
                                                                    style={{
                                                                        width: '100%',
                                                                        marginBottom: '0.35rem',
                                                                        height: '34px',
                                                                        background: 'rgba(255,255,255,0.12)',
                                                                        color: '#fff',
                                                                        textAlign: 'left',
                                                                        justifyContent: 'flex-start',
                                                                        padding: '0 0.55rem',
                                                                    }}
                                                                    onClick={() => handleDownload(resItem)}
                                                                >
                                                                    {resItem.title}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    )}
                                                </>
                                            ) : null}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                        {assignments.length === 0 ? (
                            <p style={{ color: 'var(--color-gray)' }}>No assignments uploaded yet.</p>
                        ) : (
                            assignments.map((res) => {
                                const today = toLocalDateKey(new Date());
                                const isOverdue = !!res.deadline && res.deadline < today;
                                return (
                                    <div key={res.id} className="tech-highlight" style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        padding: '1.5rem',
                                        background: 'rgba(255,255,255,0.02)',
                                        border: '1px solid rgba(255,255,255,0.1)',
                                        borderRadius: '12px',
                                        marginBottom: '0.8rem'
                                    }}>
                                        <div>
                                            <div style={{
                                                display: 'inline-block',
                                                padding: '0.2rem 0.5rem',
                                                borderRadius: '4px',
                                                fontSize: '0.7rem',
                                                fontWeight: 700,
                                                textTransform: 'uppercase',
                                                background: '#ff6a41',
                                                marginBottom: '0.5rem'
                                            }}>
                                                Assignment
                                            </div>
                                            <h3 style={{ margin: 0 }}>{res.title}</h3>
                                            <p style={{ color: 'var(--color-gray)', fontSize: '0.8rem', marginTop: '0.2rem' }}>
                                                Deadline: {res.deadline || 'Not set'} {isOverdue ? '• Overdue' : ''}
                                            </p>
                                        </div>

                                        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                                            <button
                                                className="card-nav-cta-button"
                                                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                                                onClick={() => handleDownload(res)}
                                            >
                                                <GoDownload /> Download
                                            </button>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </section>
                </div>
            </div>
        </div>
    );
}
