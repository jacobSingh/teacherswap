import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Header from '../components/Header';

const MOCK_ACCOUNTS = [
  {
    email: 'sarah@example.com',
    password: 'password123',
    name: 'Sarah Martinez',
    subject: 'Mathematics',
    gradeLevel: 'High School',
    location: 'Barcelona, Spain',
  },
];

export default function SignInPage() {
  const navigate = useNavigate();
  const { signin, signup, user } = useAuth();
  const [showMockAccounts, setShowMockAccounts] = useState(true);
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Redirect if already logged in
  if (user) {
    navigate('/dashboard');
    return null;
  }

  const handleMockLogin = async (account: typeof MOCK_ACCOUNTS[0]) => {
    setError('');
    setLoading(true);

    try {
      await signin(account.email, account.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isSignUp) {
        await signup(email, password, name);
      } else {
        await signin(email, password);
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream">
      <Header />

      <div className="max-w-md mx-auto px-4 py-12">
        <div className="bg-white rounded-lg shadow-lg p-8 border border-primary/10">
          <h1 className="text-3xl font-serif font-bold text-slate mb-6 text-center">
            {isSignUp ? 'Create Account' : 'Sign In'}
          </h1>

          {error && (
            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
              {error}
            </div>
          )}

          {/* Mock Accounts Section */}
          {showMockAccounts && !isSignUp && (
            <div className="mb-6">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-semibold text-slate">Quick Dev Login</h2>
                <button
                  onClick={() => setShowMockAccounts(false)}
                  className="text-xs text-slate/60 hover:text-slate"
                >
                  Hide
                </button>
              </div>
              <div className="space-y-2">
                {MOCK_ACCOUNTS.map((account, index) => (
                  <button
                    key={index}
                    onClick={() => handleMockLogin(account)}
                    disabled={loading}
                    className="w-full text-left p-4 border-2 border-slate/20 rounded-lg hover:border-primary hover:bg-primary/5 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <div className="font-semibold text-slate">{account.name}</div>
                    <div className="text-sm text-slate/70">{account.email}</div>
                    <div className="text-xs text-slate/60 mt-1">
                      {account.subject} • {account.gradeLevel} • {account.location}
                    </div>
                  </button>
                ))}
              </div>
              <div className="mt-3 text-center">
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-slate/20"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-white text-slate/60">or sign in manually</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {!showMockAccounts && !isSignUp && (
            <button
              onClick={() => setShowMockAccounts(true)}
              className="w-full mb-4 text-sm text-primary hover:text-secondary"
            >
              Show mock accounts
            </button>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignUp && (
              <div>
                <label className="block text-sm font-medium text-slate mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full px-4 py-2 border border-slate/20 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-2 border border-slate/20 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate mb-2">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-4 py-2 border border-slate/20 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary text-cream py-3 rounded-lg hover:bg-secondary transition font-semibold text-lg disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
            >
              {loading ? 'Please wait...' : isSignUp ? 'Create Account' : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => setIsSignUp(!isSignUp)}
              className="text-primary hover:text-secondary font-medium"
            >
              {isSignUp
                ? 'Already have an account? Sign in'
                : "Don't have an account? Sign up"}
            </button>
          </div>

          {isSignUp && (
            <div className="mt-6 p-4 bg-secondary/10 rounded-lg border border-secondary/20">
              <p className="text-sm text-slate font-medium mb-2">
                Teacher Information (Optional)
              </p>
              <p className="text-xs text-slate/70">
                Add your teaching details in your profile to help match with other educators
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
