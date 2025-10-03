import type { Handler, HandlerEvent } from '@netlify/functions';

interface SwapRequest {
  id: string;
  requesterId: string;
  listingId: string;
  status: 'pending' | 'accepted' | 'rejected';
  message: string;
  createdAt: string;
  updatedAt: string;
}

// In-memory storage (replace with database in production)
let swapRequests: SwapRequest[] = [];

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
    const path = event.path.replace('/.netlify/functions/swaps', '');
    const pathParts = path.split('/').filter(Boolean);

    // GET /swaps - Get all swap requests
    if (event.httpMethod === 'GET' && pathParts.length === 0) {
      const { userId, listingId, status } = event.queryStringParameters || {};

      let filteredRequests = [...swapRequests];

      if (userId) {
        filteredRequests = filteredRequests.filter((r) => r.requesterId === userId);
      }

      if (listingId) {
        filteredRequests = filteredRequests.filter((r) => r.listingId === listingId);
      }

      if (status) {
        filteredRequests = filteredRequests.filter((r) => r.status === status);
      }

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ swapRequests: filteredRequests }),
      };
    }

    // GET /swaps/:id - Get single swap request
    if (event.httpMethod === 'GET' && pathParts.length === 1) {
      const id = pathParts[0];
      const swapRequest = swapRequests.find((r) => r.id === id);

      if (!swapRequest) {
        return {
          statusCode: 404,
          headers,
          body: JSON.stringify({ error: 'Swap request not found' }),
        };
      }

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ swapRequest }),
      };
    }

    // POST /swaps - Create swap request
    if (event.httpMethod === 'POST') {
      if (!event.body) {
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({ error: 'Request body is required' }),
        };
      }

      const { requesterId, listingId, message } = JSON.parse(event.body);

      if (!requesterId || !listingId) {
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({ error: 'requesterId and listingId are required' }),
        };
      }

      const newSwapRequest: SwapRequest = {
        id: String(swapRequests.length + 1),
        requesterId,
        listingId,
        status: 'pending',
        message: message || '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      swapRequests.push(newSwapRequest);

      return {
        statusCode: 201,
        headers,
        body: JSON.stringify({ swapRequest: newSwapRequest }),
      };
    }

    // PUT /swaps/:id - Update swap request (accept/reject)
    if (event.httpMethod === 'PUT' && pathParts.length === 1) {
      const id = pathParts[0];
      const index = swapRequests.findIndex((r) => r.id === id);

      if (index === -1) {
        return {
          statusCode: 404,
          headers,
          body: JSON.stringify({ error: 'Swap request not found' }),
        };
      }

      if (!event.body) {
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({ error: 'Request body is required' }),
        };
      }

      const { status } = JSON.parse(event.body);

      if (!status || !['accepted', 'rejected'].includes(status)) {
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({ error: 'Valid status (accepted/rejected) is required' }),
        };
      }

      swapRequests[index] = {
        ...swapRequests[index],
        status,
        updatedAt: new Date().toISOString(),
      };

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ swapRequest: swapRequests[index] }),
      };
    }

    // DELETE /swaps/:id - Delete swap request
    if (event.httpMethod === 'DELETE' && pathParts.length === 1) {
      const id = pathParts[0];
      const index = swapRequests.findIndex((r) => r.id === id);

      if (index === -1) {
        return {
          statusCode: 404,
          headers,
          body: JSON.stringify({ error: 'Swap request not found' }),
        };
      }

      swapRequests.splice(index, 1);

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ message: 'Swap request deleted successfully' }),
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
