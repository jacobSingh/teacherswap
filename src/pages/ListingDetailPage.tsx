import { useParams, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { mockListings } from '../utils/mockData';

export default function ListingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const listing = mockListings.find((l) => l.id === id);

  if (!listing) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-4xl mx-auto px-4 py-12">
          <p className="text-center text-gray-600">Listing not found</p>
        </div>
      </div>
    );
  }

  const handleRequestSwap = async () => {
    // This will be connected to the API
    alert('Swap request sent! (Demo)');
  };

  const handleSendMessage = async () => {
    // This will navigate to messages
    navigate('/messages');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-primary hover:text-secondary mb-6 font-medium"
        >
          ← Back to listings
        </button>

        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <img
            src={listing.imageUrl}
            alt={listing.title}
            className="w-full h-96 object-cover"
          />

          <div className="p-8">
            <div className="mb-6">
              <div className="flex justify-between items-start mb-2">
                <h1 className="text-3xl font-bold text-gray-900">{listing.title}</h1>
                <div className="flex items-center gap-1">
                  <svg className="w-5 h-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                  <span className="text-lg font-medium">{listing.rating}</span>
                  <span className="text-gray-500">({listing.reviewCount} reviews)</span>
                </div>
              </div>
              <p className="text-gray-600 text-lg">{listing.description}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <h3 className="text-xl font-semibold mb-3">Property Details</h3>
                <ul className="space-y-2 text-gray-700">
                  <li>• {listing.bedrooms} Bedrooms</li>
                  <li>• {listing.amenities.join(', ')}</li>
                  {listing.hasCar && (
                    <li className="flex items-center gap-2">
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M8 4a3 3 0 00-3 3v4a5 5 0 0010 0V7a3 3 0 00-3-3H8zm5 7a1 1 0 11-2 0 1 1 0 012 0zm-4 0a1 1 0 11-2 0 1 1 0 012 0z" clipRule="evenodd" />
                      </svg>
                      Car/Driver Available
                    </li>
                  )}
                </ul>
              </div>

              <div>
                <h3 className="text-xl font-semibold mb-3">About the Teacher</h3>
                <ul className="space-y-2 text-gray-700">
                  <li>• Name: {listing.teacher.name}</li>
                  <li>• Subject: {listing.teacher.subject}</li>
                  <li>• Grade Level: {listing.teacher.gradeLevel}</li>
                </ul>
              </div>
            </div>

            <div className="mb-6">
              <h3 className="text-xl font-semibold mb-3">Available Dates</h3>
              <div className="flex flex-wrap gap-3">
                {listing.availableDates.map((range, index) => {
                  const start = new Date(range.startDate).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  });
                  const end = new Date(range.endDate).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  });
                  return (
                    <span
                      key={index}
                      className="flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-lg"
                    >
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                      </svg>
                      {start} - {end}
                    </span>
                  );
                })}
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={handleRequestSwap}
                className="flex-1 bg-primary text-white py-3 px-6 rounded-lg hover:bg-secondary transition font-semibold text-lg"
              >
                Request Swap
              </button>
              <button
                onClick={handleSendMessage}
                className="flex-1 bg-white text-primary border-2 border-primary py-3 px-6 rounded-lg hover:bg-blue-50 transition font-semibold text-lg"
              >
                Send Message
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
