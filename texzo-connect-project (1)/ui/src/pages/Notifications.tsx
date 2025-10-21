import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUserStore } from 'utils/userStore';
import { Bell, ArrowLeft, Image as ImageIcon } from 'lucide-react';
import brain from 'brain';

interface Notification {
  id: number;
  title: string;
  content: string;
  image_url: string | null;
  sender_email: string;
  target_users: string;
  created_at: string;
  is_read: boolean | null;
}

export default function Notifications() {
  const navigate = useNavigate();
  const { user, isAdmin } = useUserStore();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  // Admin form state
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [targetUsers, setTargetUsers] = useState('@everyone');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/');
      return;
    }

    loadNotifications();
  }, [user, navigate]);

  const loadNotifications = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const response = isAdmin 
        ? await brain.get_all_notifications()
        : await brain.get_user_notifications({ userEmail: user.email });
      const data = await response.json();
      setNotifications(data);
    } catch (error) {
      console.error('Error loading notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !title.trim() || !content.trim()) return;

    setSending(true);
    try {
      await brain.create_notification({
        title,
        content,
        image_url: imageUrl || null,
        sender_email: user.email,
        target_users: targetUsers
      });

      // Reset form
      setTitle('');
      setContent('');
      setImageUrl('');
      setTargetUsers('@everyone');

      // Reload notifications
      await loadNotifications();
    } catch (error) {
      console.error('Error sending notification:', error);
    } finally {
      setSending(false);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center gap-4">
          <button
            onClick={() => navigate('/Dashboard')}
            className="p-2 hover:bg-background rounded-md transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-foreground" />
          </button>
          <div>
            <h1 className="text-xl font-semibold text-foreground">
              {isAdmin ? 'Manage Notifications' : 'Notifications'}
            </h1>
            <p className="text-sm text-muted-foreground">
              {isAdmin ? 'Send notifications to team members' : 'Your notifications'}
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        {/* Admin: Send Notification Form */}
        {isAdmin && (
          <div className="bg-card border border-border rounded-lg p-6 mb-8">
            <h2 className="text-lg font-medium text-foreground mb-4">Send Notification</h2>
            <form onSubmit={handleSendNotification} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Notification title"
                  className="w-full px-4 py-2.5 bg-background border border-input rounded-md text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Content
                </label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Notification content"
                  rows={4}
                  className="w-full px-4 py-2.5 bg-background border border-input rounded-md text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Image URL (optional)
                </label>
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://example.com/image.jpg"
                  className="w-full px-4 py-2.5 bg-background border border-input rounded-md text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Target Users
                </label>
                <input
                  type="text"
                  value={targetUsers}
                  onChange={(e) => setTargetUsers(e.target.value)}
                  placeholder="@everyone or email1@texzo.com, email2@texzo.com"
                  className="w-full px-4 py-2.5 bg-background border border-input rounded-md text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  required
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Use @everyone to send to all users, or specify emails separated by commas
                </p>
              </div>

              <button
                type="submit"
                disabled={sending}
                className="w-full bg-primary text-primary-foreground font-medium py-2.5 rounded-md hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {sending ? 'Sending...' : 'Send Notification'}
              </button>
            </form>
          </div>
        )}

        {/* Notifications List */}
        <div className="space-y-4">
          <h2 className="text-lg font-medium text-foreground">
            {isAdmin ? 'All Notifications' : 'Your Notifications'}
          </h2>

          {loading ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">Loading notifications...</p>
            </div>
          ) : notifications.length === 0 ? (
            <div className="bg-card border border-border rounded-lg p-8 text-center">
              <Bell className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No notifications yet</p>
            </div>
          ) : (
            notifications.map((notification) => (
              <div
                key={notification.id}
                className="bg-card border border-border rounded-lg p-6"
              >
                <div className="flex items-start gap-4">
                  {notification.image_url && (
                    <img
                      src={notification.image_url}
                      alt="Notification"
                      className="w-24 h-24 object-cover rounded-md"
                    />
                  )}
                  <div className="flex-1">
                    <h3 className="text-lg font-medium text-foreground mb-1">
                      {notification.title}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-3">
                      {notification.content}
                    </p>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span>From: {notification.sender_email}</span>
                      <span>To: {notification.target_users}</span>
                      <span>{new Date(notification.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
