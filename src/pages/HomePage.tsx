import { useState, useMemo } from 'react';
import Header from '../components/Header';
import ListingCard from '../components/ListingCard';
import { mockListings } from '../utils/mockData';

export default function HomePage() {
  const [location, setLocation] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const handleReset = () => {
    setLocation('');
    setStartDate('');
    setEndDate('');
  };

  // Filter listings based on search criteria
  const filteredListings = useMemo(() => {
    return mockListings.filter((listing) => {
      // Filter by location
      if (location) {
        const searchLower = location.toLowerCase();
        const matchesLocation =
          listing.location.toLowerCase().includes(searchLower) ||
          listing.country.toLowerCase().includes(searchLower) ||
          listing.title.toLowerCase().includes(searchLower);

        if (!matchesLocation) return false;
      }

      // Filter by dates - check if search dates overlap with any available periods
      if (startDate && endDate) {
        const searchStart = new Date(startDate);
        const searchEnd = new Date(endDate);

        const hasDateMatch = listing.availableDates.some((range) => {
          const availStart = new Date(range.startDate);
          const availEnd = new Date(range.endDate);

          // Check if date ranges overlap
          // Ranges overlap if: searchStart <= availEnd AND searchEnd >= availStart
          return searchStart <= availEnd && searchEnd >= availStart;
        });

        if (!hasDateMatch) return false;
      }

      return true;
    });
  }, [location, startDate, endDate]);

  return (
    <div className="min-h-screen bg-cream">
      <Header />

      {/* Hero Banner */}
      <div className="bg-gradient-to-br from-primary/10 to-secondary/10 py-12 border-b border-primary/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-center text-4xl md:text-5xl font-serif font-bold text-slate mb-4">
            Your summer adventure starts here
          </h1>
          <p className="text-center text-slate/80 text-lg mb-8">
            A trusted network of teachers worldwide • Save thousands • Live like a local
          </p>

          <div className="bg-white rounded-lg shadow-xl p-6 border border-primary/10">
            <h2 className="text-2xl font-serif font-semibold text-slate mb-4">Find Your Perfect Swap</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-slate mb-2">
                  Location
                </label>
                <input
                  type="text"
                  placeholder="City, Country, or Anywhere"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-4 py-2 border border-slate/20 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary bg-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate mb-2">
                  Start Date
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  onClick={(e) => e.currentTarget.showPicker?.()}
                  className="w-full px-4 py-2 border border-slate/20 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary bg-white cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate mb-2">
                  End Date
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  onClick={(e) => e.currentTarget.showPicker?.()}
                  className="w-full px-4 py-2 border border-slate/20 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary bg-white cursor-pointer"
                />
              </div>
            </div>

            {(location || startDate || endDate) && (
              <button
                onClick={handleReset}
                className="w-full bg-slate/10 text-slate py-2 px-4 rounded-lg hover:bg-slate/20 transition font-medium"
              >
                Clear Filters
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Listings Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {filteredListings.length > 0 ? (
          <>
            <div className="mb-4 text-gray-600">
              Showing {filteredListings.length} {filteredListings.length === 1 ? 'listing' : 'listings'}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredListings.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          </>
        ) : (
          <div className="text-center py-12">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <h3 className="mt-2 text-lg font-medium text-gray-900">No listings found</h3>
            <p className="mt-1 text-gray-500">Try adjusting your search criteria</p>
          </div>
        )}
      </div>

      {/* Footer Badge */}
      <div className="fixed bottom-4 right-4">
        <a
          href="https://app.emergent.sh/?utm_source=emergent-badge"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-lg hover:shadow-xl transition border border-primary/20"
        >
          <svg className="w-5 h-5 text-primary" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5z" />
          </svg>
          <p className="text-sm font-medium text-slate">Made with Emergent</p>
        </a>
      </div>
    </div>
  );
}
