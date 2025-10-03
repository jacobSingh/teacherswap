import type { Handler, HandlerEvent } from '@netlify/functions';

interface Match {
  id: string;
  userId1: string;
  userId2: string;
  listing1Id: string;
  listing2Id: string;
  score: number;
  createdAt: string;
}

interface Listing {
  id: string;
  userId: string;
  location: string;
  availableDates: string[];
}

// In-memory storage (replace with database in production)
let matches: Match[] = [];

// Mock function to calculate match score
function calculateMatchScore(
  user1Listings: Listing[],
  user2Listings: Listing[]
): number {
  // Simple scoring algorithm:
  // - Same location: +30 points
  // - Overlapping dates: +40 points
  // - Base compatibility: +30 points

  let score = 30; // Base compatibility

  // Check for location matches
  const locations1 = user1Listings.map((l) => l.location);
  const locations2 = user2Listings.map((l) => l.location);
  const locationMatch = locations1.some((loc) => locations2.includes(loc));
  if (locationMatch) score += 30;

  // Check for date overlaps
  const dates1 = user1Listings.flatMap((l) => l.availableDates);
  const dates2 = user2Listings.flatMap((l) => l.availableDates);
  const dateOverlap = dates1.some((date) => dates2.includes(date));
  if (dateOverlap) score += 40;

  return Math.min(score, 100);
}

export const handler: Handler = async (event: HandlerEvent) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
    'Content-Type': 'application/json',
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers, body: '' };
  }

  try {
    const path = event.path.replace('/.netlify/functions/matches', '');
    const pathParts = path.split('/').filter(Boolean);

    // GET /matches - Get all matches for a user
    if (event.httpMethod === 'GET' && pathParts.length === 0) {
      const { userId } = event.queryStringParameters || {};

      if (!userId) {
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({ error: 'userId is required' }),
        };
      }

      const userMatches = matches.filter(
        (m) => m.userId1 === userId || m.userId2 === userId
      );

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ matches: userMatches }),
      };
    }

    // POST /matches/generate - Generate matches for a user
    if (path === '/generate' && event.httpMethod === 'POST') {
      if (!event.body) {
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({ error: 'Request body is required' }),
        };
      }

      const { userId, userListings, allListings } = JSON.parse(event.body);

      if (!userId || !userListings || !allListings) {
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({
            error: 'userId, userListings, and allListings are required',
          }),
        };
      }

      // Group listings by user
      const listingsByUser = new Map<string, Listing[]>();
      allListings.forEach((listing: Listing) => {
        if (listing.userId !== userId) {
          if (!listingsByUser.has(listing.userId)) {
            listingsByUser.set(listing.userId, []);
          }
          listingsByUser.get(listing.userId)!.push(listing);
        }
      });

      // Generate matches
      const generatedMatches: Match[] = [];

      listingsByUser.forEach((otherUserListings, otherUserId) => {
        const score = calculateMatchScore(userListings, otherUserListings);

        if (score >= 60) {
          // Only create matches with score >= 60%
          const match: Match = {
            id: `${userId}-${otherUserId}-${Date.now()}`,
            userId1: userId,
            userId2: otherUserId,
            listing1Id: userListings[0]?.id || '',
            listing2Id: otherUserListings[0]?.id || '',
            score,
            createdAt: new Date().toISOString(),
          };

          // Check if match already exists
          const existingMatch = matches.find(
            (m) =>
              (m.userId1 === userId && m.userId2 === otherUserId) ||
              (m.userId1 === otherUserId && m.userId2 === userId)
          );

          if (!existingMatch) {
            matches.push(match);
            generatedMatches.push(match);
          }
        }
      });

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
          matches: generatedMatches,
          message: `Generated ${generatedMatches.length} new matches`,
        }),
      };
    }

    // DELETE /matches/:id - Delete a match
    if (event.httpMethod === 'DELETE' && pathParts.length === 1) {
      const id = pathParts[0];
      const index = matches.findIndex((m) => m.id === id);

      if (index === -1) {
        return {
          statusCode: 404,
          headers,
          body: JSON.stringify({ error: 'Match not found' }),
        };
      }

      matches.splice(index, 1);

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ message: 'Match deleted successfully' }),
      };
    }

    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: 'Method not allowed' }),
    };
  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Internal server error' }),
    };
  }
};
