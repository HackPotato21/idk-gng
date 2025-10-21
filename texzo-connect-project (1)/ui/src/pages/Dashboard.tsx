import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useUserStore } from 'utils/userStore';
import { LogOut, MessageSquare, Bell, Award } from 'lucide-react';

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, isAdmin, logout } = useUserStore();

  // Redirect to login if not authenticated
  React.useEffect(() => {
    if (!user) {
      navigate('/');
    }
  }, [user, navigate]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">
              TexZo Groups
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              {isAdmin ? 'Administrator Panel' : 'Member Portal'}
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 py-8">
        {/* User Info Card */}
        <div className="bg-card border border-border rounded-lg p-6 mb-6">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-xl font-medium text-foreground mb-1">
                Welcome, {user.name}!
              </h2>
              <p className="text-sm text-muted-foreground">{user.email}</p>
            </div>
            <div className="flex items-center gap-2 bg-primary/10 px-3 py-1.5 rounded-md">
              <Award className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">
                {user.ranking}
              </span>
            </div>
          </div>
        </div>

        {/* Feature Grid */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Chat Card */}
          <div 
            onClick={() => navigate('/Chat')}
            className="bg-card border border-border rounded-lg p-6 hover:shadow-md transition-shadow cursor-pointer"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-primary/10 rounded-lg">
                <MessageSquare className="w-5 h-5 text-primary" />
              </div>
              <h3 className="text-lg font-medium text-foreground">Chat</h3>
            </div>
            <p className="text-sm text-muted-foreground">
              {isAdmin
                ? 'Communicate with all team members'
                : 'Chat with administrators'}
            </p>
          </div>

          {/* Notifications Card */}
          <div 
            onClick={() => navigate('/Notifications')}
            className="bg-card border border-border rounded-lg p-6 hover:shadow-md transition-shadow cursor-pointer"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Bell className="w-5 h-5 text-primary" />
              </div>
              <h3 className="text-lg font-medium text-foreground">Notifications</h3>
            </div>
            <p className="text-sm text-muted-foreground">
              {isAdmin
                ? 'Send notifications to team members'
                : 'View your notifications'}
            </p>
          </div>

          {/* Admin Only: Manage Rankings */}
          {isAdmin && (
            <div 
              onClick={() => navigate('/Admin')}
              className="bg-card border border-border rounded-lg p-6 hover:shadow-md transition-shadow cursor-pointer"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Award className="w-4 h-5 text-primary" />
                </div>
                <h3 className="text-lg font-medium text-foreground">Admin Panel</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                Manage team members and assign rankings
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
