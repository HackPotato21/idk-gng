import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useUserStore } from 'utils/userStore';
import { Send, ArrowLeft, MessageCircle } from 'lucide-react';
import brain from 'brain';

interface Message {
  id: number;
  sender_email: string;
  receiver_email: string;
  message: string;
  timestamp: string;
  is_read: boolean;
}

interface Conversation {
  contact_email: string;
  last_message_time: string;
}

export default function Chat() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, isAdmin } = useUserStore();
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Get selected member from URL params (for admin)
  const selectedMember = searchParams.get('member');
  
  // Determine who we're chatting with
  const otherUserEmail = isAdmin 
    ? (selectedMember || null) // Admin needs to select a member
    : 'admin123@texzo.com'; // Members always chat with admin

  useEffect(() => {
    if (!user) {
      navigate('/');
      return;
    }

    // Load conversations for admin, or messages for members
    if (isAdmin && !selectedMember) {
      loadConversations();
    } else if (otherUserEmail) {
      loadMessages();
      // Poll for new messages every 3 seconds
      const interval = setInterval(loadMessages, 3000);
      return () => clearInterval(interval);
    }
  }, [user, navigate, isAdmin, selectedMember]);

  useEffect(() => {
    // Scroll to bottom when messages change
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadConversations = async () => {
    if (!user) return;

    try {
      const response = await brain.get_conversations({ userEmail: user.email });
      const data = await response.json();
      setConversations(data);
    } catch (error) {
      console.error('Error loading conversations:', error);
    }
  };

  const loadMessages = async () => {
    if (!user || !otherUserEmail) return;

    try {
      const response = await brain.get_messages({
        user1_email: user.email,
        user2_email: otherUserEmail,
        limit: 100
      });
      const data = await response.json();
      setMessages(data);
    } catch (error) {
      console.error('Error loading messages:', error);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user || !otherUserEmail) return;

    setLoading(true);
    try {
      await brain.send_message({
        sender_email: user.email,
        receiver_email: otherUserEmail,
        message: newMessage
      });

      setNewMessage('');
      await loadMessages();
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  // Show conversation list for admin when no member is selected
  if (isAdmin && !selectedMember) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        {/* Header */}
        <header className="bg-card border-b border-border">
          <div className="max-w-4xl mx-auto px-6 py-4 flex items-center gap-4">
            <button
              onClick={() => navigate('/Dashboard')}
              className="p-2 hover:bg-background rounded-md transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-foreground" />
            </button>
            <div>
              <h1 className="text-xl font-semibold text-foreground">Team Chat</h1>
              <p className="text-sm text-muted-foreground">Select a member to view conversation</p>
            </div>
          </div>
        </header>

        {/* Conversation List */}
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-4xl mx-auto px-6 py-6">
            {conversations.length === 0 ? (
              <div className="text-center py-12">
                <MessageCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No conversations yet</p>
              </div>
            ) : (
              <div className="space-y-2">
                {conversations.map((conv) => (
                  <button
                    key={conv.contact_email}
                    onClick={() => navigate(`/Chat?member=${encodeURIComponent(conv.contact_email)}`)}
                    className="w-full p-4 bg-card border border-border rounded-lg hover:bg-accent transition-colors text-left"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-foreground">{conv.contact_email}</p>
                        <p className="text-sm text-muted-foreground">
                          Last message: {new Date(conv.last_message_time).toLocaleString()}
                        </p>
                      </div>
                      <ArrowLeft className="w-5 h-5 text-muted-foreground rotate-180" />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
    );
  }

  // Show chat interface
  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="bg-card border-b border-border">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center gap-4">
          <button
            onClick={() => isAdmin ? navigate('/Chat') : navigate('/Dashboard')}
            className="p-2 hover:bg-background rounded-md transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-foreground" />
          </button>
          <div>
            <h1 className="text-xl font-semibold text-foreground">
              {isAdmin ? `Chat with ${selectedMember}` : 'Chat with Admin'}
            </h1>
            <p className="text-sm text-muted-foreground">
              {isAdmin ? 'Communicate with team member' : 'Get help from administrators'}
            </p>
          </div>
        </div>
      </header>

      {/* Messages Area */}
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto px-6 py-6 space-y-4">
          {messages.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No messages yet. Start a conversation!</p>
            </div>
          ) : (
            messages.map((msg) => {
              const isSentByMe = msg.sender_email === user.email;
              return (
                <div
                  key={msg.id}
                  className={`flex ${isSentByMe ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[70%] rounded-lg px-4 py-2 ${
                      isSentByMe
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-card border border-border text-foreground'
                    }`}
                  >
                    <p className="text-sm">{msg.message}</p>
                    <p className={`text-xs mt-1 ${
                      isSentByMe ? 'text-primary-foreground/70' : 'text-muted-foreground'
                    }`}>
                      {new Date(msg.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Message Input */}
      <footer className="bg-card border-t border-border">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <form onSubmit={handleSendMessage} className="flex gap-2">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type your message..."
              className="flex-1 px-4 py-2.5 bg-background border border-input rounded-md text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !newMessage.trim()}
              className="px-6 py-2.5 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
              Send
            </button>
          </form>
        </div>
      </footer>
    </div>
  );
}
