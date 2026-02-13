import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, Mail, Lock } from 'lucide-react';

export function Signup() {
    const { signup } = useAuth();
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            await signup(email, password);
            navigate('/dashboard');
        } catch (err: any) {
            setError('Could not create account');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen bg-black text-white items-center justify-center p-4">
            <div className="w-full max-w-md bg-secondary/30 backdrop-blur-xl border border-white/5 p-8 rounded-lg shadow-2xl">
                <div className="flex flex-col items-center mb-8">
                    <div className="w-12 h-12 bg-accent rounded-lg flex items-center justify-center mb-4 shadow-[0_0_20px_var(--accent)]">
                        <ShieldAlert className="text-white w-7 h-7" />
                    </div>
                    <h1 className="text-2xl font-bold tracking-tight">Create SentinelAI Account</h1>
                    <p className="text-sm text-muted-foreground mt-2">Join the Threat Defense Network</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {error && (
                        <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-2 rounded text-sm text-center">
                            {error}
                        </div>
                    )}

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300">Email Address</label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                className="w-full bg-black/40 border border-white/10 rounded-md py-2.5 pl-10 pr-3 text-sm focus:border-accent outline-none transition-colors"
                                placeholder="analyst@soc.corp"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300">Password</label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                className="w-full bg-black/40 border border-white/10 rounded-md py-2.5 pl-10 pr-3 text-sm focus:border-accent outline-none transition-colors"
                                placeholder="••••••••"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-accent hover:bg-accent/90 text-white font-bold py-2.5 rounded-md transition-all flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed mt-6"
                    >
                        {loading ? 'Creating Account...' : 'Sign Up'}
                    </button>
                </form>

                <div className="mt-6 text-center text-xs text-muted-foreground">
                    Already have an account? <a href="/login" className="text-accent hover:underline">Sign In</a>
                </div>
            </div>
        </div>
    );
}
