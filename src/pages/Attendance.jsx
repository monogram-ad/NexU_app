import { useEffect, useState } from 'react';
import { useAuth } from '../context/useAuth';
import { Navigate } from 'react-router-dom';
import './Page.css';
import { supabase } from '../lib/supabaseClient';

export default function Attendance() {
    const { user, profile, loading: authLoading, isTeacher, isStudent } = useAuth();
    const [students, setStudents] = useState([]);
    const [attendanceRecords, setAttendanceRecords] = useState([]);
    const [selectedStudents, setSelectedStudents] = useState({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');

    async function fetchStudents() {
        setLoading(true);
        const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('role', 'student')
            .eq('field_of_study', profile.field_of_study);

        if (error) {
            setMessage('Error fetching students: ' + error.message);
            setStudents([]);
            setLoading(false);
            return;
        }

        setStudents(data ?? []);
        setLoading(false);
    }

    async function fetchStudentAttendance() {
        setLoading(true);
        const { data, error } = await supabase
            .from('attendance')
            .select('*')
            .eq('student_id', user.id)
            .order('date', { ascending: false });

        if (error) {
            setMessage('Error fetching attendance: ' + error.message);
            setAttendanceRecords([]);
            setLoading(false);
            return;
        }

        setAttendanceRecords(data ?? []);
        setLoading(false);
    }

    useEffect(() => {
        if (user && profile) {
            if (isTeacher) {
                fetchStudents();
            } else if (isStudent) {
                fetchStudentAttendance();
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user, profile, isTeacher, isStudent]);

    const handleCheckboxChange = (studentId) => {
        setSelectedStudents(prev => ({
            ...prev,
            [studentId]: !prev[studentId]
        }));
    };

    const saveAttendance = async () => {
        setSaving(true);
        const today = new Date().toISOString().split('T')[0];

        const records = students.map(student => ({
            student_id: student.id,
            date: today,
            status: selectedStudents[student.id] ? 'present' : 'absent',
            marked_by: user.id
        }));

        const { error } = await supabase
            .from('attendance')
            .insert(records);

        if (error) {
            setMessage('Error saving attendance: ' + error.message);
        } else {
            setMessage('Attendance saved successfully for ' + today);
        }
        setSaving(false);
    };

    if (authLoading || loading) return <div className="page-container">Loading...</div>;
    if (!user) return <Navigate to="/login" />;

    // STUDENT VIEW
    if (isStudent) {
        const totalClasses = attendanceRecords.length;
        const attendedClasses = attendanceRecords.filter(r => r.status === 'present').length;
        const percentage = totalClasses > 0 ? ((attendedClasses / totalClasses) * 100).toFixed(1) : 0;

        return (
            <div className="page-container">
                <div className="page-content">
                    <h1>My Attendance</h1>
                    <div className="stats-card" style={{
                        background: 'rgba(255,255,255,0.03)',
                        padding: '3rem',
                        borderRadius: '20px',
                        textAlign: 'center',
                        border: '1px solid rgba(255,255,255,0.1)',
                        marginBottom: '2rem'
                    }}>
                        <div style={{ fontSize: '4rem', fontWeight: 800, color: percentage >= 75 ? '#4CAF50' : '#ff6a41' }}>
                            {percentage}%
                        </div>
                        <p style={{ color: 'var(--color-gray)', textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: '1rem' }}>
                            Overall Attendance
                        </p>
                        <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'center', gap: '2rem' }}>
                            <div>
                                <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{attendedClasses}</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--color-gray)' }}>Present</div>
                            </div>
                            <div style={{ width: '1px', background: 'rgba(255,255,255,0.1)' }}></div>
                            <div>
                                <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{totalClasses}</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--color-gray)' }}>Total</div>
                            </div>
                        </div>
                    </div>

                    <div className="attendance-list">
                        <h2>Recent History</h2>
                        <div style={{ marginTop: '1rem' }}>
                            {attendanceRecords.slice().reverse().map(record => (
                                <div key={record.id} style={{
                                    padding: '1rem',
                                    borderBottom: '1px solid rgba(255,255,255,0.05)',
                                    display: 'flex',
                                    justifyContent: 'space-between'
                                }}>
                                    <span>{record.date}</span>
                                    <span style={{ color: record.status === 'present' ? '#4CAF50' : '#ff6a41', fontWeight: 600 }}>
                                        {record.status.toUpperCase()}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // TEACHER VIEW
    return (
        <div className="page-container">
            <div className="page-content">
                <h1>Mark Attendance</h1>
                <p style={{ color: 'var(--color-gray)', marginBottom: '2rem' }}>
                    Field: {profile.field_of_study} | Date: {new Date().toLocaleDateString()}
                </p>

                <div className="attendance-table" style={{ background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                    {students.map(student => (
                        <div key={student.id} style={{
                            padding: '1rem 1.5rem',
                            borderBottom: '1px solid rgba(255,255,255,0.05)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between'
                        }}>
                            <div>
                                <div style={{ fontWeight: 600 }}>{student.email}</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--color-gray)' }}>ID: {student.id.split('-')[0]}</div>
                            </div>
                            <input
                                type="checkbox"
                                checked={!!selectedStudents[student.id]}
                                onChange={() => handleCheckboxChange(student.id)}
                                style={{ width: '24px', height: '24px', cursor: 'pointer' }}
                            />
                        </div>
                    ))}
                </div>

                {message && <div style={{ marginTop: '1rem', color: message.includes('Error') ? '#ff6a41' : '#4CAF50' }}>{message}</div>}

                <button
                    onClick={saveAttendance}
                    disabled={saving || students.length === 0}
                    className="auth-submit"
                    style={{ marginTop: '2rem', maxWidth: '300px' }}
                >
                    {saving ? 'Saving...' : 'Save Attendance'}
                </button>
            </div>
        </div>
    );
}
