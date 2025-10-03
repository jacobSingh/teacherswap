import type { Handler, HandlerEvent } from '@netlify/functions';

interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  listingId?: string;
  content: string;
  read: boolean;
  createdAt: string;
}

interface User {
  id: string;
  email: string;
  password: string;
  name: string;
  subject?: string;
  gradeLevel?: string;
  school?: string;
  bio?: string;
  createdAt: string;
}

interface Session {
  userId: string;
  token: string;
  expiresAt: string;
}

// In-memory storage (replace with database in production)
let messages: Message[] = [
  {
    id: '1',
    senderId: 'user1',
    receiverId: 'user2',
    listingId: '2',
    content: "Hi! I'd love to discuss the Barcelona swap...",
    read: false,
    createdAt: '2025-02-01T10:30:00Z',
  },
  {
    id: '2',
    senderId: 'user2',
    receiverId: 'user1',
    listingId: '1',
    content: 'Thanks for your interest in Tokyo!',
    read: true,
    createdAt: '2025-01-31T14:20:00Z',
  },
];

// Shared state with auth function (in production, use database)
declare global {
  var users: User[];
  var sessions: Session[];
}

if (!global.users) {
  global.users = [
    {
      id: 'user1',
      email: 'sarah@example.com',
      password: 'password123',
      name: 'Sarah Martinez',
      subject: 'Mathematics',
      gradeLevel: 'High School',
      createdAt: '2025-01-01T00:00:00Z',
    },
  ];
}

if (!global.sessions) {
  global.sessions = [];
}

function getUserFromToken(authHeader: string | undefined): User | null {
  if (!authHeader) return null;
  const token = authHeader.replace('Bearer ', '');
  const session = global.sessions.find(
    (s) => s.token === token && new Date(s.expiresAt) > new Date()
  );
  if (!session) return null;
  return global.users.find((u) => u.id === session.userId) || null;
}

function formatTimestamp(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffHours < 1) return 'Just now';
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  return date.toLocaleDateString();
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
    const authHeader = event.headers.authorization || event.headers.Authorization;
    const currentUser = getUserFromToken(authHeader);

    if (!currentUser) {
      return {
        statusCode: 401,
        headers,
        body: JSON.stringify({ error: 'Unauthorized' }),
      };
    }

    const { otherUserId } = event.queryStringParameters || {};

    // GET /messages - Get threads or conversation messages
    if (event.httpMethod === 'GET') {
      if (otherUserId) {
        // Get messages for specific conversation
        const conversationMessages = messages
          .filter(
            (m) =>
              (m.senderId === currentUser.id && m.receiverId === otherUserId) ||
              (m.senderId === otherUserId && m.receiverId === currentUser.id)
          )
          .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

        return {
          statusCode: 200,
          headers,
          body: JSON.stringify({ messages: conversationMessages }),
        };
      } else {
        // Get all threads
        const userMessages = messages.filter(
          (m) => m.senderId === currentUser.id || m.receiverId === currentUser.id
        );

        // Group by conversation partner
        const threadsMap = new Map<string, Message[]>();

        userMessages.forEach((msg) => {
          const partnerId =
            msg.senderId === currentUser.id ? msg.receiverId : msg.senderId;
          if (!threadsMap.has(partnerId)) {
            threadsMap.set(partnerId, []);
          }
          threadsMap.get(partnerId)!.push(msg);
        });

        const threads = Array.from(threadsMap.entries()).map(([partnerId, msgs]) => {
          const sortedMsgs = msgs.sort(
            (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
          const lastMsg = sortedMsgs[0];
          const partner = global.users.find((u) => u.id === partnerId);

          return {
            otherUserId: partnerId,
            otherUserName: partner?.name || 'Unknown User',
            lastMessage: lastMsg.content,
            timestamp: formatTimestamp(lastMsg.createdAt),
            unread: msgs.some((m) => !m.read && m.receiverId === currentUser.id),
          };
        });

        return {
          statusCode: 200,
          headers,
          body: JSON.stringify({ threads }),
        };
      }
    }

    // POST /messages - Send a message
    if (event.httpMethod === 'POST') {
      if (!event.body) {
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({ error: 'Request body is required' }),
        };
      }

      const { receiverId, listingId, content } = JSON.parse(event.body);

      if (!receiverId || !content) {
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({ error: 'receiverId and content are required' }),
        };
      }

      const newMessage: Message = {
        id: String(messages.length + 1),
        senderId: currentUser.id,
        receiverId,
        listingId,
        content,
        read: false,
        createdAt: new Date().toISOString(),
      };

      messages.push(newMessage);

      return {
        statusCode: 201,
        headers,
        body: JSON.stringify({ message: newMessage }),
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
