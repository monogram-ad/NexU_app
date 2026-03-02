import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import './Auth.css';

export default function Auth() {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('student');
    const [fieldOfStudy, setFieldOfStudy] = useState('AIML');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { signIn, signUp } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            if (isLogin) {
                await signIn(email, password);
            } else {
                await signUp(email, password, role, fieldOfStudy);
            }
            navigate('/dashboard');
        } catch (err) {
            setError(err.message || 'An error occurred during authentication');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-container">
                <div className="auth-card">
                    <div className="auth-header">
                        <h1>{isLogin ? 'Welcome Back' : 'Join Nexu'}</h1>
                        <p>{isLogin ? 'Login to your account' : 'Create your student or teacher profile'}</p>
                    </div>

                    <form onSubmit={handleSubmit} className="auth-form">
                        <div className="form-group">
                            <label>Email Address</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                placeholder="name@example.com"
                            />
                        </div>

                        <div className="form-group">
                            <label>Password</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                placeholder="••••••••"
                            />
                        </div>

                        {!isLogin && (
                            <>
                                <div className="form-group">
                                    <label>I am a...</label>
                                    <div className="role-selector">
                                        <button
                                            type="button"
                                            className={role === 'student' ? 'active' : ''}
                                            onClick={() => setRole('student')}
                                        >
                                            Student
                                        </button>
                                        <button
                                            type="button"
                                            className={role === 'teacher' ? 'active' : ''}
                                            onClick={() => setRole('teacher')}
                                        >
                                            Teacher
                                        </button>
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label>Field of Study</label>
                                    <select
                                        value={fieldOfStudy}
                                        onChange={(e) => setFieldOfStudy(e.target.value)}
                                    >
                                        <option value="AIML">BTech AIML</option>
                                        <option value="IIOT">BTech IIOT</option>
                                        <option value="CSE">BTech CSE</option>
                                    </select>
                                </div>
                            </>
                        )}

                        {error && <div className="auth-error">{error}</div>}

                        <button type="submit" className="auth-submit" disabled={loading}>
                            {loading ? 'Processing...' : (isLogin ? 'Sign In' : 'Create Account')}
                        </button>
                    </form>

                    <div className="auth-footer">
                        <button onClick={() => setIsLogin(!isLogin)} className="toggle-auth">
                            {isLogin ? "Don't have an account? Sign Up" : "Already have an account? Login"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
