import { useState } from 'react';
import { useAuth } from '../context/useAuth';
import { Navigate } from 'react-router-dom';
import './Page.css';
import { supabase } from '../lib/supabaseClient';

export default function TeacherUpload() {
    const { user, loading: authLoading, isTeacher } = useAuth();
    const [title, setTitle] = useState('');
    const [type, setType] = useState('note');
    const [field, setField] = useState('AIML');
    const [file, setFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [message, setMessage] = useState({ text: '', type: '' });

    if (authLoading) return <div className="page-container">Loading...</div>;
    if (!user) return <Navigate to="/login" />;
    if (!isTeacher) return <Navigate to="/resources" />;

    const uploadResource = async (fileToUpload, chosenField, publicUrl) => {
        const { error } = await supabase
            .from('resources')
            .insert([{
                title: title || fileToUpload.name,
                file_url: publicUrl,
                type,
                teacher_id: user.id,
                field_of_study: chosenField,
            }]);

        if (error) throw error;
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!file) return setMessage({ text: 'Please select a file', type: 'error' });

        setUploading(true);
        setMessage({ text: 'Uploading...', type: 'info' });

        try {
            const chosenField = field;

            const filePath = `${chosenField}/${user.id}/${Date.now()}_${file.name}`;
            const { data: storageData, error: uploadError } = await supabase.storage
                .from('college-files')
                .upload(filePath, file, { upsert: false });

            if (uploadError) throw uploadError;

            const publicUrl = supabase.storage
                .from('college-files')
                .getPublicUrl(storageData.path).data.publicUrl;

            await uploadResource(file, chosenField, publicUrl);
            alert(`Uploaded successfully to ${chosenField}!`);

            setMessage({ text: 'Resource uploaded successfully!', type: 'success' });
            setTitle('');
            setFile(null);
            e.target.reset();
        } catch (err) {
            setMessage({ text: err.message, type: 'error' });
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="page-container">
            <div className="page-content">
                <h1>Upload Resource</h1>
                <p style={{ color: 'var(--color-gray)', marginBottom: '2rem' }}>
                    Share notes or assignments with your students.
                </p>

                <form onSubmit={handleUpload} className="auth-form" style={{ maxWidth: '600px' }}>
                    <div className="form-group">
                        <label>Resource Title</label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                            placeholder="e.g. Unit 1: Introduction to Neural Networks"
                        />
                    </div>

                    <div className="form-group">
                        <label>Type</label>
                        <select value={type} onChange={(e) => setType(e.target.value)}>
                            <option value="note">Note (PDF)</option>
                            <option value="assignment">Assignment</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Field of Study</label>
                        <select value={field} onChange={(e) => setField(e.target.value)}>
                            <option value="AIML">BTech AIML</option>
                            <option value="IIOT">BTech IIOT</option>
                            <option value="CSE">BTech CSE</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label>PDF File</label>
                        <input
                            type="file"
                            accept=".pdf"
                            onChange={(e) => setFile(e.target.files[0])}
                            required
                        />
                    </div>

                    {message.text && (
                        <div className={`auth-error ${message.type === 'success' ? 'success-msg' : ''}`}
                            style={{
                                borderColor: message.type === 'success' ? '#4CAF50' : 'var(--color-orange)',
                                color: message.type === 'success' ? '#4CAF50' : 'var(--color-orange)',
                                background: message.type === 'success' ? 'rgba(76, 175, 80, 0.1)' : 'rgba(255, 106, 65, 0.1)'
                            }}>
                            {message.text}
                        </div>
                    )}

                    <button type="submit" className="auth-submit" disabled={uploading}>
                        {uploading ? 'Uploading...' : 'Publish Resource'}
                    </button>
                </form>
            </div>
        </div>
    );
}
