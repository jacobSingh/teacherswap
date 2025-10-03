import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Header from '../components/Header';
import { Message } from '../types';

interface MessageThread {
  otherUserId: string;
  otherUserName: string;
  lastMessage: string;
  timestamp: string;
  unread: boolean;
}

interface MessageWithUser extends Message {
  senderName?: string;
}

export default function MessagesPage() {
  const { user, token } = useAuth();
  const [threads, setThreads] = useState<MessageThread[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [messages, setMessages] = useState<MessageWithUser[]>([]);
  const [messageText, setMessageText] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user && token) {
      fetchThreads();
    }
  }, [user, token]);

  useEffect(() => {
    if (selectedUserId && token) {
      fetchMessages(selectedUserId);
    }
  }, [selectedUserId, token]);

  const fetchThreads = async () => {
    try {
      const response = await fetch('/.netlify/functions/messages', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setThreads(data.threads || []);
      }
    } catch (error) {
      console.error('Failed to fetch threads:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (otherUserId: string) => {
    try {
      const response = await fetch(
        `/.netlify/functions/messages?otherUserId=${otherUserId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setMessages(data.messages || []);
      }
    } catch (error) {
      console.error('Failed to fetch messages:', error);
    }
  };

  const handleSendMessage = async () => {
    if (!messageText.trim() || !selectedUserId) return;

    try {
      const response = await fetch('/.netlify/functions/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          receiverId: selectedUserId,
          content: messageText,
        }),
      });

      if (response.ok) {
        setMessageText('');
        fetchMessages(selectedUserId);
        fetchThreads();
      }
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  };

  const formatTimestamp = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffHours < 1) return 'Just now';
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Messages</h1>

        {loading ? (
          <div className="text-center py-12">Loading messages...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-[600px]">
            {/* Message Threads List */}
            <div className="bg-white rounded-lg shadow-md overflow-y-auto">
              {threads.length > 0 ? (
                threads.map((thread) => (
                  <div
                    key={thread.otherUserId}
                    onClick={() => setSelectedUserId(thread.otherUserId)}
                    className={`p-4 border-b cursor-pointer hover:bg-gray-50 transition ${
                      selectedUserId === thread.otherUserId ? 'bg-blue-50' : ''
                    } ${thread.unread ? 'bg-blue-50' : ''}`}
                  >
                    <div className="flex justify-between items-start mb-1">
                      <h3 className="font-semibold text-gray-900">{thread.otherUserName}</h3>
                      <span className="text-xs text-gray-500">{thread.timestamp}</span>
                    </div>
                    <p className="text-sm text-gray-600 truncate">{thread.lastMessage}</p>
                    {thread.unread && (
                      <span className="inline-block mt-1 w-2 h-2 bg-primary rounded-full"></span>
                    )}
                  </div>
                ))
              ) : (
                <div className="p-4 text-center text-gray-500">No messages yet</div>
              )}
            </div>

            {/* Message Thread View */}
            <div className="md:col-span-2 bg-white rounded-lg shadow-md flex flex-col">
              {selectedUserId ? (
                <>
                  <div className="p-4 border-b">
                    <h2 className="text-xl font-semibold text-gray-900">
                      {threads.find((t) => t.otherUserId === selectedUserId)?.otherUserName}
                    </h2>
                  </div>

                  <div className="flex-1 p-4 overflow-y-auto">
                    <div className="space-y-4">
                      {messages.map((message) => (
                        <div
                          key={message.id}
                          className={`flex ${
                            message.senderId === user?.id ? 'justify-end' : 'justify-start'
                          }`}
                        >
                          <div
                            className={`rounded-lg p-3 max-w-xs ${
                              message.senderId === user?.id
                                ? 'bg-primary text-white'
                                : 'bg-gray-100 text-gray-900'
                            }`}
                          >
                            <p className="text-sm">{message.content}</p>
                            <span
                              className={`text-xs mt-1 block ${
                                message.senderId === user?.id ? 'text-blue-100' : 'text-gray-500'
                              }`}
                            >
                              {formatTime(message.createdAt)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="p-4 border-t">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={messageText}
                        onChange={(e) => setMessageText(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                        placeholder="Type a message..."
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                      />
                      <button
                        onClick={handleSendMessage}
                        className="bg-primary text-white px-6 py-2 rounded-lg hover:bg-secondary transition font-medium"
                      >
                        Send
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center text-gray-500">
                  Select a conversation to view messages
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
