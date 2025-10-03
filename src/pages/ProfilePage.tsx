import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Header from '../components/Header';

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, token } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    gradeLevel: '',
    school: '',
    bio: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        subject: user.subject || '',
        gradeLevel: user.gradeLevel || '',
        school: user.school || '',
        bio: user.bio || '',
      });
    }
  }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await fetch('/.netlify/functions/auth', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error('Failed to update profile');
      }

      setSuccess('Profile updated successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream">
      <Header />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-6">
          <button
            onClick={() => navigate('/dashboard')}
            className="text-primary hover:text-secondary flex items-center gap-2 font-medium"
          >
            ← Back to Dashboard
          </button>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-8 border border-primary/10">
          <h1 className="text-3xl font-serif font-bold text-slate mb-2">My Profile</h1>
          <p className="text-slate/70 mb-6">Update your information to help connect with other teachers</p>

          {error && (
            <div className="mb-6 p-4 bg-primary/10 border border-primary/30 text-primary rounded-lg">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-6 p-4 bg-secondary/10 border border-secondary/30 text-secondary rounded-lg">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Information */}
            <div>
              <h2 className="text-xl font-serif font-semibold text-slate mb-4">
                Basic Information
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate mb-2">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2 border border-slate/20 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary bg-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate mb-2">
                    Email *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    disabled
                    className="w-full px-4 py-2 border border-slate/20 rounded-lg bg-slate/5 cursor-not-allowed text-slate/60"
                  />
                  <p className="text-xs text-slate/60 mt-1">Email cannot be changed</p>
                </div>
              </div>
            </div>

            {/* Teacher Information */}
            <div>
              <h2 className="text-xl font-serif font-semibold text-slate mb-4">
                Teacher Information
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate mb-2">
                    Subject(s) Taught *
                  </label>
                  <input
                    type="text"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    required
                    placeholder="e.g., Mathematics, Science"
                    className="w-full px-4 py-2 border border-slate/20 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary bg-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate mb-2">
                    Grade Level *
                  </label>
                  <select
                    name="gradeLevel"
                    value={formData.gradeLevel}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2 border border-slate/20 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary bg-white text-slate"
                  >
                    <option value="">Select grade level</option>
                    <option value="Elementary">Elementary</option>
                    <option value="Middle School">Middle School</option>
                    <option value="High School">High School</option>
                    <option value="College/University">College/University</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate mb-2">
                    School/Institution
                  </label>
                  <input
                    type="text"
                    name="school"
                    value={formData.school}
                    onChange={handleChange}
                    placeholder="e.g., Springfield High School"
                    className="w-full px-4 py-2 border border-slate/20 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary bg-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate mb-2">
                    Bio
                  </label>
                  <textarea
                    name="bio"
                    value={formData.bio}
                    onChange={handleChange}
                    rows={4}
                    placeholder="Tell us about yourself and your teaching experience..."
                    className="w-full px-4 py-2 border border-slate/20 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary bg-white"
                  />
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-6 border-t border-slate/10">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-primary text-cream py-3 rounded-lg hover:bg-secondary transition font-semibold text-lg disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
              >
                {loading ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
