import Header from '../components/Header';
import { mockListings } from '../utils/mockData';
import { useNavigate } from 'react-router-dom';

export default function MatchesPage() {
  const navigate = useNavigate();

  // Mock matches - top 3 listings as suggested matches
  const matches = mockListings.slice(0, 3);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Your Matches</h1>

        <div className="space-y-6">
          {matches.map((listing) => (
            <div
              key={listing.id}
              className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition cursor-pointer"
              onClick={() => navigate(`/listing/${listing.id}`)}
            >
              <div className="flex gap-6">
                <img
                  src={listing.imageUrl}
                  alt={listing.title}
                  className="w-48 h-32 object-cover rounded-lg"
                />
                <div className="flex-1">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-semibold text-gray-900">{listing.title}</h3>
                    <div className="flex items-center gap-1">
                      <svg className="w-5 h-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                      <span className="font-medium">{listing.rating}</span>
                    </div>
                  </div>

                  <p className="text-gray-600 mb-3">{listing.description}</p>

                  <div className="mb-3">
                    <p className="text-sm font-medium text-gray-900">
                      Teacher: {listing.teacher.name}
                    </p>
                    <p className="text-sm text-gray-600">
                      {listing.teacher.subject} • {listing.teacher.gradeLevel}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 bg-green-100 text-green-700 text-sm rounded-full font-medium">
                      95% Match
                    </span>
                    <span className="text-sm text-gray-600">
                      Based on your preferences and availability
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
