import type { Handler, HandlerEvent } from '@netlify/functions';
import jwt from 'jsonwebtoken';
import { getDatabase } from './lib/db';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-key';

interface DateRange {
  startDate: string;
  endDate: string;
}

interface ListingDocument {
  _id?: any;
  location: string;
  country: string;
  imageUrl: string;
  images?: string[];
  title: string;
  description: string;
  rating: number;
  reviewCount: number;
  bedrooms: number;
  amenities: string[];
  hasCar: boolean;
  hasPetCare: boolean;
  teacher: {
    name: string;
    subject: string;
    gradeLevel: string;
  };
  availableDates: DateRange[];
  userId: string;
  createdAt: Date;
}

export const handler: Handler = async (event: HandlerEvent) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Content-Type': 'application/json',
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers, body: '' };
  }

  try {
    const db = await getDatabase();
    const listingsCollection = db.collection<ListingDocument>('listings');
    const path = event.path.replace('/.netlify/functions/listings', '');
    const pathParts = path.split('/').filter(Boolean);

    // GET /listings - Get all listings
    if (event.httpMethod === 'GET' && pathParts.length === 0) {
      const listings = await listingsCollection.find({}).toArray();

      const listingsResponse = listings.map(listing => ({
        id: listing._id.toString(),
        location: listing.location,
        country: listing.country,
        imageUrl: listing.imageUrl,
        images: listing.images || [],
        title: listing.title,
        description: listing.description,
        rating: listing.rating,
        reviewCount: listing.reviewCount,
        bedrooms: listing.bedrooms,
        amenities: listing.amenities,
        hasCar: listing.hasCar,
        hasPetCare: listing.hasPetCare,
        teacher: listing.teacher,
        availableDates: listing.availableDates,
        userId: listing.userId,
        createdAt: listing.createdAt.toISOString(),
      }));

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ listings: listingsResponse }),
      };
    }

    // GET /listings/:id - Get single listing
    if (event.httpMethod === 'GET' && pathParts.length === 1) {
      const { ObjectId } = await import('mongodb');
      const listing = await listingsCollection.findOne({ _id: new ObjectId(pathParts[0]) });

      if (!listing) {
        return {
          statusCode: 404,
          headers,
          body: JSON.stringify({ error: 'Listing not found' }),
        };
      }

      const listingResponse = {
        id: listing._id.toString(),
        location: listing.location,
        country: listing.country,
        imageUrl: listing.imageUrl,
        images: listing.images || [],
        title: listing.title,
        description: listing.description,
        rating: listing.rating,
        reviewCount: listing.reviewCount,
        bedrooms: listing.bedrooms,
        amenities: listing.amenities,
        hasCar: listing.hasCar,
        hasPetCare: listing.hasPetCare,
        teacher: listing.teacher,
        availableDates: listing.availableDates,
        userId: listing.userId,
        createdAt: listing.createdAt.toISOString(),
      };

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ listing: listingResponse }),
      };
    }

    // POST /listings - Create listing (requires auth)
    if (event.httpMethod === 'POST') {
      const authHeader = event.headers.authorization || event.headers.Authorization;
      if (!authHeader) {
        return {
          statusCode: 401,
          headers,
          body: JSON.stringify({ error: 'Authorization header required' }),
        };
      }

      const token = authHeader.replace('Bearer ', '');

      try {
        const decoded = jwt.verify(token, JWT_SECRET) as { userId: string; email: string };

        if (!event.body) {
          return {
            statusCode: 400,
            headers,
            body: JSON.stringify({ error: 'Request body is required' }),
          };
        }

        const listingData = JSON.parse(event.body);

        const newListing: ListingDocument = {
          ...listingData,
          userId: decoded.userId,
          rating: 0,
          reviewCount: 0,
          createdAt: new Date(),
        };

        const result = await listingsCollection.insertOne(newListing);
        const listingId = result.insertedId.toString();

        return {
          statusCode: 201,
          headers,
          body: JSON.stringify({
            listing: {
              ...newListing,
              id: listingId,
              createdAt: newListing.createdAt.toISOString(),
            },
          }),
        };
      } catch (err) {
        return {
          statusCode: 401,
          headers,
          body: JSON.stringify({ error: 'Invalid or expired token' }),
        };
      }
    }

    // PUT /listings/:id - Update listing (requires auth)
    if (event.httpMethod === 'PUT' && pathParts.length === 1) {
      const authHeader = event.headers.authorization || event.headers.Authorization;
      if (!authHeader) {
        return {
          statusCode: 401,
          headers,
          body: JSON.stringify({ error: 'Authorization header required' }),
        };
      }

      const token = authHeader.replace('Bearer ', '');

      try {
        const decoded = jwt.verify(token, JWT_SECRET) as { userId: string; email: string };
        const { ObjectId } = await import('mongodb');
        const listingId = pathParts[0];

        // Check if listing exists and belongs to user
        const existingListing = await listingsCollection.findOne({ _id: new ObjectId(listingId) });
        if (!existingListing) {
          return {
            statusCode: 404,
            headers,
            body: JSON.stringify({ error: 'Listing not found' }),
          };
        }

        if (existingListing.userId !== decoded.userId) {
          return {
            statusCode: 403,
            headers,
            body: JSON.stringify({ error: 'Not authorized to update this listing' }),
          };
        }

        if (!event.body) {
          return {
            statusCode: 400,
            headers,
            body: JSON.stringify({ error: 'Request body is required' }),
          };
        }

        const updateData = JSON.parse(event.body);

        const result = await listingsCollection.findOneAndUpdate(
          { _id: new ObjectId(listingId) },
          { $set: updateData },
          { returnDocument: 'after' }
        );

        if (!result) {
          return {
            statusCode: 404,
            headers,
            body: JSON.stringify({ error: 'Listing not found' }),
          };
        }

        const listingResponse = {
          id: result._id.toString(),
          location: result.location,
          country: result.country,
          imageUrl: result.imageUrl,
          images: result.images || [],
          title: result.title,
          description: result.description,
          rating: result.rating,
          reviewCount: result.reviewCount,
          bedrooms: result.bedrooms,
          amenities: result.amenities,
          hasCar: result.hasCar,
          hasPetCare: result.hasPetCare,
          teacher: result.teacher,
          availableDates: result.availableDates,
          userId: result.userId,
          createdAt: result.createdAt.toISOString(),
        };

        return {
          statusCode: 200,
          headers,
          body: JSON.stringify({ listing: listingResponse }),
        };
      } catch (err) {
        return {
          statusCode: 401,
          headers,
          body: JSON.stringify({ error: 'Invalid or expired token' }),
        };
      }
    }

    // DELETE /listings/:id - Delete listing (requires auth)
    if (event.httpMethod === 'DELETE' && pathParts.length === 1) {
      const authHeader = event.headers.authorization || event.headers.Authorization;
      if (!authHeader) {
        return {
          statusCode: 401,
          headers,
          body: JSON.stringify({ error: 'Authorization header required' }),
        };
      }

      const token = authHeader.replace('Bearer ', '');

      try {
        const decoded = jwt.verify(token, JWT_SECRET) as { userId: string; email: string };
        const { ObjectId } = await import('mongodb');
        const listingId = pathParts[0];

        // Check if listing exists and belongs to user
        const existingListing = await listingsCollection.findOne({ _id: new ObjectId(listingId) });
        if (!existingListing) {
          return {
            statusCode: 404,
            headers,
            body: JSON.stringify({ error: 'Listing not found' }),
          };
        }

        if (existingListing.userId !== decoded.userId) {
          return {
            statusCode: 403,
            headers,
            body: JSON.stringify({ error: 'Not authorized to delete this listing' }),
          };
        }

        await listingsCollection.deleteOne({ _id: new ObjectId(listingId) });

        return {
          statusCode: 200,
          headers,
          body: JSON.stringify({ message: 'Listing deleted successfully' }),
        };
      } catch (err) {
        return {
          statusCode: 401,
          headers,
          body: JSON.stringify({ error: 'Invalid or expired token' }),
        };
      }
    }

    return {
      statusCode: 404,
      headers,
      body: JSON.stringify({ error: 'Endpoint not found' }),
    };
  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      }),
    };
  }
};
