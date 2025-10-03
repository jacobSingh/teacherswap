import { Listing } from '../types';
import { useNavigate } from 'react-router-dom';

interface ListingCardProps {
  listing: Listing;
}

export default function ListingCard({ listing }: ListingCardProps) {
  const navigate = useNavigate();

  return (
    <div
      className="bg-white rounded-lg shadow-md overflow-hidden cursor-pointer hover:shadow-xl transition-all border border-primary/10 hover:border-primary/30"
      onClick={() => navigate(`/listing/${listing.id}`)}
    >
      <div className="relative">
        <img
          src={listing.imageUrl}
          alt={listing.title}
          className="w-full h-48 object-cover"
        />
        <button
          className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm rounded-full p-2 hover:bg-white transition"
          onClick={(e) => {
            e.stopPropagation();
            // Handle favorite toggle
          }}
        >
          <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        </button>
      </div>

      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-serif font-semibold text-slate">{listing.title}</h3>
          <div className="flex items-center gap-1">
            <svg className="w-4 h-4 text-sun-yellow" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
            <span className="text-sm font-medium text-slate">{listing.rating}</span>
            <span className="text-sm text-slate/60">({listing.reviewCount})</span>
          </div>
        </div>

        <p className="text-sm text-slate/70 mb-3 line-clamp-2">{listing.description}</p>

        <div className="flex items-center gap-3 mb-3 text-sm text-slate/80">
          <span>{listing.bedrooms} bed</span>
          {listing.hasCar && (
            <div className="flex items-center gap-1">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8 4a3 3 0 00-3 3v4a5 5 0 0010 0V7a3 3 0 00-3-3H8zm5 7a1 1 0 11-2 0 1 1 0 012 0zm-4 0a1 1 0 11-2 0 1 1 0 012 0z" clipRule="evenodd" />
              </svg>
              <span>Car</span>
            </div>
          )}
          {listing.hasPetCare && <span>🐾 Pet Care</span>}
        </div>

        <div className="border-t border-slate/10 pt-3 mb-3">
          <p className="text-sm font-medium text-slate">Teacher: {listing.teacher.name}</p>
          <p className="text-sm text-slate/70">
            {listing.teacher.subject} • {listing.teacher.gradeLevel}
          </p>
        </div>

        <div className="flex flex-wrap gap-2 mb-3">
          {listing.availableDates.slice(0, 2).map((range, index) => {
            const start = new Date(range.startDate).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
            });
            const end = new Date(range.endDate).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
            });
            return (
              <span
                key={index}
                className="px-3 py-1 bg-primary/10 text-primary text-xs rounded-full font-medium"
              >
                {start} - {end}
              </span>
            );
          })}
          {listing.availableDates.length > 2 && (
            <span className="px-3 py-1 bg-secondary/10 text-secondary text-xs rounded-full font-medium">
              +{listing.availableDates.length - 2} more
            </span>
          )}
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/listing/${listing.id}`);
          }}
          className="w-full bg-primary text-cream py-2 rounded-lg hover:bg-secondary transition font-medium"
        >
          View Details
        </button>
      </div>
    </div>
  );
}
