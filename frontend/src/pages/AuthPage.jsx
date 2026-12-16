import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';

export default function AuthPage() {
    const [isLogin, setIsLogin] = useState(true);
    const [form, setForm] = useState({ name: '', email: '', password: '' });
    const [error, setError] = useState('');
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const endpoint = isLogin ? '/auth/login' : '/auth/register';
            const { data } = await api.post(endpoint, form);
            login(data.user, data.token);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Authentication failed');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
            <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md w-full max-w-md space-y-4">
                <h2 className="text-2xl font-bold text-center">{isLogin ? 'Login' : 'Create Account'}</h2>
                {error && <p className="text-red-500 text-sm text-center">{error}</p>}
                {!isLogin && (
                    <input
                        type="text" placeholder="Full Name" required
                        className="w-full border p-2 rounded"
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                )}
                <input
                    type="email" placeholder="Email" required
                    className="w-full border p-2 rounded"
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
                <input
                    type="password" placeholder="Password" required
                    className="w-full border p-2 rounded"
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
                <button className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700">
                    {isLogin ? 'Sign In' : 'Register'}
                </button>
                <p className="text-sm text-center text-gray-600 cursor-pointer" onClick={() => setIsLogin(!isLogin)}>
                    {isLogin ? "Don't have an account? Register" : 'Already have an account? Login'}
                </p>
            </form>
        </div>
    );
}
