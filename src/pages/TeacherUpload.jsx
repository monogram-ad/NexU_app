import { useState } from 'react';
import { useAuth } from '../context/useAuth';
import { Navigate } from 'react-router-dom';
import './Page.css';
import { resourceApi } from '../lib/localBase';

const MAX_UPLOAD_BYTES = 12 * 1024 * 1024;

export default function TeacherUpload() {
    const { user, loading: authLoading, isTeacher } = useAuth();
    const [title, setTitle] = useState('');
    const [type, setType] = useState('note');
    const [deadline, setDeadline] = useState('');
    const [field, setField] = useState('AIML');
    const [file, setFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [message, setMessage] = useState({ text: '', type: '' });

    if (authLoading) return <div className="page-container">Loading...</div>;
    if (!user) return <Navigate to="/login" />;
    if (!isTeacher) return <Navigate to="/resources" />;

    const uploadResource = async (fileToUpload, chosenField, publicUrl) => {
        await resourceApi.create({
            title: title || fileToUpload.name,
            file_url: publicUrl,
            type,
            deadline: type === 'assignment' ? deadline : null,
            teacher_id: user.id,
            field_of_study: chosenField,
        });
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!file) return setMessage({ text: 'Please select a file', type: 'error' });
        if (type === 'assignment' && !deadline) {
            return setMessage({ text: 'Please set assignment deadline', type: 'error' });
        }

        setUploading(true);
        setMessage({ text: 'Uploading...', type: 'info' });

        try {
            if (file.type !== 'application/pdf') {
                throw new Error('Only PDF uploads are allowed');
            }
            if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
                throw new Error('PDF file size must be under 12MB');
            }
            const chosenField = field;
            const publicUrl = await resourceApi.uploadPdf(file);

            await uploadResource(file, chosenField, publicUrl);
            alert(`Uploaded successfully to ${chosenField}!`);

            setMessage({ text: 'Resource uploaded successfully!', type: 'success' });
            setTitle('');
            setFile(null);
            setDeadline('');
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

                    {type === 'assignment' && (
                        <div className="form-group">
                            <label>Deadline</label>
                            <input
                                type="date"
                                value={deadline}
                                onChange={(e) => setDeadline(e.target.value)}
                                required
                            />
                        </div>
                    )}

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
