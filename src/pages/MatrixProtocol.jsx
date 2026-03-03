import { useEffect, useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../context/useAuth';
import { channelApi } from '../lib/localBase';
import './Page.css';

export default function MatrixProtocol() {
    const { user, profile, loading: authLoading, profileError } = useAuth();
    const queryClient = useQueryClient();
    const [selectedChannelId, setSelectedChannelId] = useState('');
    const [draft, setDraft] = useState('');
    const [postError, setPostError] = useState('');

    const channelsQuery = useQuery({
        queryKey: ['channels'],
        enabled: !!user,
        queryFn: async () => channelApi.listChannels(),
    });

    useEffect(() => {
        if (!selectedChannelId && channelsQuery.data?.length) {
            setSelectedChannelId(channelsQuery.data[0].id);
        }
    }, [selectedChannelId, channelsQuery.data]);

    const messagesQuery = useQuery({
        queryKey: ['channel-messages', selectedChannelId],
        enabled: !!user && !!selectedChannelId,
        queryFn: async () => channelApi.listMessages(selectedChannelId),
    });

    const postMessage = useMutation({
        mutationFn: async () => {
            await channelApi.postMessage(selectedChannelId, {
                sender_id: user.id,
                sender_email: profile?.email || user.email,
                body: draft.trim(),
            });
        },
        onError: (error, _variables) => {
            setPostError(error?.message || 'Failed to send message. Please try again.');
        },
        onSuccess: () => {
            setPostError('');
            setDraft('');
            queryClient.invalidateQueries({ queryKey: ['channel-messages', selectedChannelId] });
        },
    });

    const channels = channelsQuery.data ?? [];
    const messages = messagesQuery.data ?? [];
    const activeChannelName = useMemo(() => channels.find((c) => c.id === selectedChannelId)?.name || 'Channel', [channels, selectedChannelId]);

    if (authLoading) return <div className="page-container">Loading...</div>;
    if (!user) return <Navigate to="/login" />;
    if (profileError) return <div className="page-container">{profileError}</div>;

    return (
        <div className="page-container">
            <div className="page-content" style={{ maxWidth: '1100px' }}>
                <h1>Matrix Protocol</h1>
                <p style={{ color: 'var(--color-gray)', marginBottom: '1.2rem' }}>
                    Official encrypted-style communication channels for announcements, faculty desk, and project groups.
                </p>

                <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '1rem' }}>
                    <aside className="tech-highlight" style={{ height: 'fit-content' }}>
                        <h2 style={{ marginTop: 0 }}>Channels</h2>
                        {channels.map((channel) => (
                            <button
                                key={channel.id}
                                className="card-nav-cta-button"
                                style={{
                                    width: '100%',
                                    marginBottom: '0.6rem',
                                    background: selectedChannelId === channel.id ? '#fff' : 'rgba(255,255,255,0.1)',
                                    color: selectedChannelId === channel.id ? '#000' : '#fff',
                                    height: '42px'
                                }}
                                onClick={() => setSelectedChannelId(channel.id)}
                            >
                                {channel.name}
                            </button>
                        ))}
                    </aside>

                    <section className="tech-highlight" style={{ minHeight: '460px', display: 'flex', flexDirection: 'column' }}>
                        <h2 style={{ marginTop: 0 }}>{activeChannelName}</h2>
                        <div style={{ flex: 1, overflowY: 'auto', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', padding: '0.8rem' }}>
                            {messagesQuery.isLoading ? <p>Loading messages...</p> : messages.length === 0 ? <p>No messages yet.</p> : messages.map((message) => (
                                <div key={message.id} style={{ marginBottom: '0.8rem', paddingBottom: '0.8rem', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                                    <div style={{ fontSize: '0.82rem', color: 'var(--color-gray)' }}>{message.sender_email} • {new Date(message.created_at).toLocaleString()}</div>
                                    <div style={{ marginTop: '0.22rem', lineHeight: 1.45 }}>{message.body}</div>
                                </div>
                            ))}
                        </div>

                        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.8rem' }}>
                            <input
                                value={draft}
                                onChange={(e) => {
                                    setDraft(e.target.value);
                                    if (postError) setPostError('');
                                }}
                                placeholder="Write an official update..."
                            />
                            <button
                                className="auth-submit"
                                style={{ maxWidth: '160px' }}
                                onClick={() => postMessage.mutate()}
                                disabled={!selectedChannelId || !draft.trim() || postMessage.isPending}
                            >
                                {postMessage.isPending ? 'Sending...' : 'Send'}
                            </button>
                        </div>
                        {postError && <p style={{ color: '#ff8b8b', marginTop: '0.6rem' }}>{postError}</p>}
                    </section>
                </div>
            </div>
        </div>
    );
}
