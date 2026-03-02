import { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { AuthContext } from './AuthContextInstance';

export const AuthProvider = ({ children }) => {
    const [session, setSession] = useState(null);
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [profileError, setProfileError] = useState('');

    const fetchProfile = async (userId) => {
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', userId)
                .single();

            if (error) {
                setProfile(null);
                setProfileError(error.message || 'Failed to load profile');
                return;
            }

            setProfile(data ?? null);
            setProfileError('');
        } catch (err) {
            console.error('Error fetching profile:', err);
            setProfile(null);
            setProfileError(err?.message || 'Unexpected error fetching profile');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let active = true;

        supabase.auth.getSession().then(({ data: { session: initialSession } }) => {
            if (!active) return;
            setSession(initialSession);
            if (initialSession?.user) {
                fetchProfile(initialSession.user.id);
            } else {
                setLoading(false);
            }
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            async (event, currentSession) => {
                console.log('Auth event:', event);
                setSession(currentSession);

                if (!currentSession?.user) {
                    setProfile(null);
                    setProfileError('');
                    setLoading(false);
                    return;
                }

                await fetchProfile(currentSession.user.id);
            }
        );

        const handleBeforeUnload = () => {
            // Best-effort: browsers may not wait for async completion.
            try {
                supabase.auth.signOut();
            } catch (err) {
                console.error('Error signing out on unload:', err);
            }
        };

        window.addEventListener('beforeunload', handleBeforeUnload);

        return () => {
            active = false;
            subscription.unsubscribe();
            window.removeEventListener('beforeunload', handleBeforeUnload);
        };
    }, []);

    const signUp = useCallback(async (email, password, role, fieldOfStudy) => {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;

        if (data.user) {
            const { error: profileInsertError } = await supabase
                .from('profiles')
                .insert({
                    id: data.user.id,
                    role,
                    field_of_study: fieldOfStudy,
                    email,
                });
            if (profileInsertError) throw profileInsertError;
            await fetchProfile(data.user.id);
        }

        return data;
    }, []);

    const signIn = useCallback(async (email, password) => {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        return data;
    }, []);

    const signOut = useCallback(async () => {
        try {
            await supabase.auth.signOut();
        } finally {
            setSession(null);
            setProfile(null);
            setProfileError('');
            setLoading(false);
        }
    }, []);

    const value = useMemo(() => ({
        session,
        user: session?.user ?? null,
        profile,
        profileError,
        loading,
        signUp,
        signIn,
        signOut,
        isTeacher: profile?.role === 'teacher',
        isStudent: profile?.role === 'student',
    }), [session, profile, profileError, loading, signUp, signIn, signOut]);

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};
