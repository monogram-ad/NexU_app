import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/useAuth';
import { Navigate } from 'react-router-dom';
import { GoDownload, GoUpload } from 'react-icons/go';
import './Page.css';
import { supabase } from '../lib/supabaseClient';

export default function Resources() {
    const { user, profile, loading: authLoading, profileError } = useAuth();
    const [resources, setResources] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(null); // resource ID being uploaded to
    const [resourcesError, setResourcesError] = useState('');

    const fetchResources = useCallback(async () => {
        setLoading(true);
        setResourcesError('');
        const { data, error } = await supabase
            .from('resources')
            .select('*')
            .eq('field_of_study', profile.field_of_study)
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error fetching resources:', error);
            setResources([]);
            setResourcesError(error.message || 'Failed to fetch resources.');
            setLoading(false);
            return;
        }

        setResources(data ?? []);
        setLoading(false);
    }, [profile?.field_of_study]);

    useEffect(() => {
        if (user && profile?.field_of_study) {
            fetchResources();
        }
    }, [user, profile?.field_of_study, fetchResources]);

    const handleSubmission = async (resourceId, file) => {
        if (!file) return;
        setUploading(resourceId);

        try {
            const submissionPath = `submissions/${user.id}/${resourceId}/${Date.now()}_${file.name}`;
            const { error: uploadError } = await supabase.storage
                .from('college-files')
                .upload(submissionPath, file, { upsert: false });

            if (uploadError) throw uploadError;
            alert('Assignment submitted successfully!');
        } catch (err) {
            alert('Error: ' + err.message);
        } finally {
            setUploading(null);
        }
    };

    if (authLoading) return <div className="page-container">Loading...</div>;
    if (!user) return <Navigate to="/login" />;
    if (profileError) return <div className="page-container">{profileError}</div>;
    if (!profile) return <div className="page-container">Loading profile...</div>;
    if (loading) return <div className="page-container">Loading...</div>;

    return (
        <div className="page-container">
            <div className="page-content">
                <h1>Resource Feed</h1>
                <p style={{ color: 'var(--color-gray)', marginBottom: '2rem' }}>
                    Materials for {profile.field_of_study} students.
                </p>
                {resourcesError && (
                    <div style={{ color: 'var(--color-orange)', marginBottom: '1rem' }}>
                        {resourcesError}
                    </div>
                )}

                <div className="resources-list" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    {resources.length === 0 ? (
                        <p>No resources available yet.</p>
                    ) : (
                        resources.map(res => (
                            <div key={res.id} className="tech-highlight" style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                padding: '1.5rem',
                                background: 'rgba(255,255,255,0.02)',
                                border: '1px solid rgba(255,255,255,0.1)',
                                borderRadius: '12px'
                            }}>
                                <div>
                                    <div style={{
                                        display: 'inline-block',
                                        padding: '0.2rem 0.5rem',
                                        borderRadius: '4px',
                                        fontSize: '0.7rem',
                                        fontWeight: 700,
                                        textTransform: 'uppercase',
                                        background: res.type === 'note' ? '#4CAF50' : '#ff6a41',
                                        marginBottom: '0.5rem'
                                    }}>
                                        {res.type}
                                    </div>
                                    <h3 style={{ margin: 0 }}>{res.title}</h3>
                                    <p style={{ color: 'var(--color-gray)', fontSize: '0.8rem', marginTop: '0.2rem' }}>
                                        Uploaded: {new Date(res.created_at).toLocaleDateString()}
                                    </p>
                                </div>

                                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                                    <a
                                        href={res.file_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="card-nav-cta-button"
                                        style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none' }}
                                        onClick={(e) => {
                                            // Some browsers/in-app webviews ignore target="_blank".
                                            // Prevent same-tab navigation (which resets app state) and open explicitly.
                                            e.preventDefault();
                                            window.open(res.file_url, '_blank', 'noopener,noreferrer');
                                        }}
                                    >
                                        <GoDownload /> Download
                                    </a>

                                    {res.type === 'assignment' && (
                                        <label className="card-nav-cta-button" style={{
                                            backgroundColor: '#fff',
                                            color: '#000',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '0.5rem',
                                            cursor: 'pointer'
                                        }}>
                                            <GoUpload /> {uploading === res.id ? 'Submitting...' : 'Submit'}
                                            <input
                                                type="file"
                                                hidden
                                                onChange={(e) => handleSubmission(res.id, e.target.files[0])}
                                                disabled={uploading === res.id}
                                            />
                                        </label>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
