import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Header from '../components/Header';
import DateRangePicker from '../components/DateRangePicker';
import ImageUpload from '../components/ImageUpload';
import { DateRange } from '../types';

export default function CreateListingPage() {
  const navigate = useNavigate();
  const { user, token } = useAuth();

  const [formData, setFormData] = useState({
    title: '',
    location: '',
    country: '',
    description: '',
    bedrooms: 1,
    amenities: '',
    hasCar: false,
    hasPetCare: false,
  });

  const [images, setImages] = useState<string[]>([]);
  const [primaryImage, setPrimaryImage] = useState('');
  const [dateRanges, setDateRanges] = useState<DateRange[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;

    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleImagesChange = (newImages: string[], newPrimaryImage: string) => {
    setImages(newImages);
    setPrimaryImage(newPrimaryImage);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (dateRanges.length === 0) {
      setError('Please add at least one availability period');
      return;
    }

    if (images.length === 0) {
      setError('Please add at least one property image');
      return;
    }

    setLoading(true);

    try {
      const amenitiesArray = formData.amenities
        .split(',')
        .map((a) => a.trim())
        .filter((a) => a);

      // Validate user has teacher info
      if (!user?.subject || !user?.gradeLevel) {
        setError('Please complete your teacher profile before creating a listing');
        navigate('/profile');
        return;
      }

      const listingData = {
        ...formData,
        bedrooms: Number(formData.bedrooms),
        amenities: amenitiesArray,
        availableDates: dateRanges,
        imageUrl: primaryImage,
        images: images,
        userId: user?.id,
        teacher: {
          name: user.name,
          subject: user.subject,
          gradeLevel: user.gradeLevel,
        },
        rating: 0,
        reviewCount: 0,
      };

      const response = await fetch('/.netlify/functions/listings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(listingData),
      });

      if (!response.ok) {
        throw new Error('Failed to create listing');
      }

      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create listing');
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
          <h1 className="text-3xl font-serif font-bold text-slate mb-6">Add New Property</h1>

          {error && (
            <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
              {error}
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
                    Property Title *
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    required
                    placeholder="e.g., Cozy Apartment in Downtown"
                    className="w-full px-4 py-2 border border-slate/20 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate mb-2">
                      City *
                    </label>
                    <input
                      type="text"
                      name="location"
                      value={formData.location}
                      onChange={handleChange}
                      required
                      placeholder="e.g., Barcelona"
                      className="w-full px-4 py-2 border border-slate/20 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate mb-2">
                      Country *
                    </label>
                    <input
                      type="text"
                      name="country"
                      value={formData.country}
                      onChange={handleChange}
                      required
                      placeholder="e.g., Spain"
                      className="w-full px-4 py-2 border border-slate/20 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate mb-2">
                    Description *
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    required
                    rows={4}
                    placeholder="Describe your property..."
                    className="w-full px-4 py-2 border border-slate/20 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  />
                </div>

                <ImageUpload
                  images={images}
                  primaryImage={primaryImage}
                  onChange={handleImagesChange}
                />
              </div>
            </div>

            {/* Property Details */}
            <div>
              <h2 className="text-xl font-serif font-semibold text-slate mb-4">Property Details</h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate mb-2">
                    Number of Bedrooms *
                  </label>
                  <input
                    type="number"
                    name="bedrooms"
                    value={formData.bedrooms}
                    onChange={handleChange}
                    required
                    min="1"
                    className="w-full px-4 py-2 border border-slate/20 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate mb-2">
                    Amenities (comma-separated)
                  </label>
                  <input
                    type="text"
                    name="amenities"
                    value={formData.amenities}
                    onChange={handleChange}
                    placeholder="WiFi, Kitchen, Washer, Dryer"
                    className="w-full px-4 py-2 border border-slate/20 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  />
                </div>

                <div className="space-y-2">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      name="hasCar"
                      checked={formData.hasCar}
                      onChange={handleChange}
                      className="w-4 h-4 text-primary border-slate/30 rounded focus:ring-primary"
                    />
                    <span className="text-sm font-medium text-slate">
                      Car/Driver Available
                    </span>
                  </label>

                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      name="hasPetCare"
                      checked={formData.hasPetCare}
                      onChange={handleChange}
                      className="w-4 h-4 text-primary border-slate/30 rounded focus:ring-primary"
                    />
                    <span className="text-sm font-medium text-slate">Pet Care Available</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Availability Calendar */}
            <div>
              <h2 className="text-xl font-serif font-semibold text-slate mb-4">Availability</h2>
              <DateRangePicker dateRanges={dateRanges} onChange={setDateRanges} />
            </div>

            {/* Submit Button */}
            <div className="pt-6 border-t border-slate/10">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-primary text-cream py-3 rounded-lg hover:bg-secondary transition font-semibold text-lg disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
              >
                {loading ? 'Creating...' : 'Create Property Listing'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
