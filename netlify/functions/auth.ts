import type { Handler, HandlerEvent } from '@netlify/functions';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getDatabase } from './lib/db';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-key';

interface UserDocument {
  _id?: any;
  email: string;
  password: string;
  name: string;
  subject?: string;
  gradeLevel?: string;
  school?: string;
  bio?: string;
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
    const usersCollection = db.collection<UserDocument>('users');
    const path = event.path.replace('/.netlify/functions/auth', '');

    // POST /auth/signup
    if (path === '/signup' && event.httpMethod === 'POST') {
      if (!event.body) {
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({ error: 'Request body is required' }),
        };
      }

      const { email, password, name, subject, gradeLevel, school, bio } = JSON.parse(event.body);

      if (!email || !password || !name) {
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({ error: 'Email, password, and name are required' }),
        };
      }

      // Check if user already exists
      const existingUser = await usersCollection.findOne({ email });
      if (existingUser) {
        return {
          statusCode: 409,
          headers,
          body: JSON.stringify({ error: 'User already exists' }),
        };
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      const newUser: UserDocument = {
        email,
        password: hashedPassword,
        name,
        subject,
        gradeLevel,
        school,
        bio,
        createdAt: new Date(),
      };

      const result = await usersCollection.insertOne(newUser);
      const userId = result.insertedId.toString();

      // Create JWT token
      const token = jwt.sign({ userId, email }, JWT_SECRET, { expiresIn: '7d' });

      const userResponse = {
        id: userId,
        email,
        name,
        subject,
        gradeLevel,
        school,
        bio,
      };

      return {
        statusCode: 201,
        headers,
        body: JSON.stringify({ user: userResponse, token }),
      };
    }

    // POST /auth/signin
    if (path === '/signin' && event.httpMethod === 'POST') {
      if (!event.body) {
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({ error: 'Request body is required' }),
        };
      }

      const { email, password } = JSON.parse(event.body);

      if (!email || !password) {
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({ error: 'Email and password are required' }),
        };
      }

      const user = await usersCollection.findOne({ email });

      if (!user) {
        return {
          statusCode: 401,
          headers,
          body: JSON.stringify({ error: 'Invalid credentials' }),
        };
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return {
          statusCode: 401,
          headers,
          body: JSON.stringify({ error: 'Invalid credentials' }),
        };
      }

      // Create JWT token
      const userId = user._id.toString();
      const token = jwt.sign({ userId, email }, JWT_SECRET, { expiresIn: '7d' });

      const userResponse = {
        id: userId,
        email: user.email,
        name: user.name,
        subject: user.subject,
        gradeLevel: user.gradeLevel,
        school: user.school,
        bio: user.bio,
      };

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ user: userResponse, token }),
      };
    }

    // GET /auth/me - Get current user
    if (path === '/me' && event.httpMethod === 'GET') {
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
        const user = await usersCollection.findOne({ _id: new ObjectId(decoded.userId) });

        if (!user) {
          return {
            statusCode: 404,
            headers,
            body: JSON.stringify({ error: 'User not found' }),
          };
        }

        const userResponse = {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
          subject: user.subject,
          gradeLevel: user.gradeLevel,
          school: user.school,
          bio: user.bio,
        };

        return {
          statusCode: 200,
          headers,
          body: JSON.stringify({ user: userResponse }),
        };
      } catch (err) {
        return {
          statusCode: 401,
          headers,
          body: JSON.stringify({ error: 'Invalid or expired token' }),
        };
      }
    }

    // PUT /auth - Update user profile
    if (event.httpMethod === 'PUT') {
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

        const { name, subject, gradeLevel, school, bio } = JSON.parse(event.body);

        const { ObjectId } = await import('mongodb');
        const result = await usersCollection.findOneAndUpdate(
          { _id: new ObjectId(decoded.userId) },
          {
            $set: {
              ...(name && { name }),
              subject,
              gradeLevel,
              school,
              bio,
            },
          },
          { returnDocument: 'after' }
        );

        if (!result) {
          return {
            statusCode: 404,
            headers,
            body: JSON.stringify({ error: 'User not found' }),
          };
        }

        const userResponse = {
          id: result._id.toString(),
          email: result.email,
          name: result.name,
          subject: result.subject,
          gradeLevel: result.gradeLevel,
          school: result.school,
          bio: result.bio,
        };

        return {
          statusCode: 200,
          headers,
          body: JSON.stringify({ user: userResponse }),
        };
      } catch (err) {
        return {
          statusCode: 401,
          headers,
          body: JSON.stringify({ error: 'Invalid or expired token' }),
        };
      }
    }

    // POST /auth/signout
    if (path === '/signout' && event.httpMethod === 'POST') {
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ message: 'Signed out successfully' }),
      };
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
