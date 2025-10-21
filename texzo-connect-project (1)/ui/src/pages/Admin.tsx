import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUserStore } from 'utils/userStore';
import { Award, ArrowLeft, Users, Download } from 'lucide-react';
import brain from 'brain';

interface User {
  email: string;
  name: string;
  ranking: string;
}

export default function Admin() {
  const navigate = useNavigate();
  const { user, isAdmin } = useUserStore();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingUser, setEditingUser] = useState<string | null>(null);
  const [newRanking, setNewRanking] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/');
      return;
    }

    if (!isAdmin) {
      navigate('/Dashboard');
      return;
    }

    loadUsers();
  }, [user, isAdmin, navigate]);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const response = await brain.get_all_users();
      const data = await response.json();
      setUsers(data);
    } catch (error) {
      console.error('Error loading users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateRanking = async (userEmail: string) => {
    if (!newRanking.trim()) return;

    setUpdating(true);
    try {
      await brain.update_user_ranking({
        user_email: userEmail,
        ranking: newRanking
      });

      // Reload users
      await loadUsers();
      setEditingUser(null);
      setNewRanking('');
    } catch (error) {
      console.error('Error updating ranking:', error);
    } finally {
      setUpdating(false);
    }
  };

  const handleDownloadAllFiles = async () => {
    try {
      const response = await brain.download_all_files();
      const blob = await response.blob();
      
      // Create a download link and trigger it
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'texzo-connect-project.zip';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Error downloading files:', error);
      alert('Failed to download files. Please try again.');
    }
  };

  if (!user || !isAdmin) return null;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/Dashboard')}
              className="p-2 hover:bg-background rounded-md transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-foreground" />
            </button>
            <div>
              <h1 className="text-xl font-semibold text-foreground">
                Admin Panel
              </h1>
              <p className="text-sm text-muted-foreground">
                Manage team members and rankings
              </p>
            </div>
          </div>
          <button
            onClick={handleDownloadAllFiles}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span className="text-sm font-medium">Download All Files</span>
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="bg-card border border-border rounded-lg p-6">
          <div className="flex items-center gap-2 mb-6">
            <Users className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-medium text-foreground">Team Members</h2>
          </div>

          {loading ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">Loading users...</p>
            </div>
          ) : users.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No users found</p>
            </div>
          ) : (
            <div className="space-y-4">
              {users.map((u) => (
                <div
                  key={u.email}
                  className="flex items-center justify-between p-4 bg-background rounded-md border border-border"
                >
                  <div className="flex-1">
                    <h3 className="font-medium text-foreground">{u.name}</h3>
                    <p className="text-sm text-muted-foreground">{u.email}</p>
                  </div>

                  <div className="flex items-center gap-4">
                    {editingUser === u.email ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={newRanking}
                          onChange={(e) => setNewRanking(e.target.value)}
                          placeholder="New ranking"
                          className="px-3 py-1.5 bg-card border border-input rounded-md text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                        />
                        <button
                          onClick={() => handleUpdateRanking(u.email)}
                          disabled={updating}
                          className="px-3 py-1.5 bg-primary text-primary-foreground text-sm rounded-md hover:bg-primary/90 transition-colors disabled:opacity-50"
                        >
                          {updating ? 'Saving...' : 'Save'}
                        </button>
                        <button
                          onClick={() => {
                            setEditingUser(null);
                            setNewRanking('');
                          }}
                          className="px-3 py-1.5 bg-background text-foreground text-sm rounded-md border border-border hover:bg-muted transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center gap-2 bg-primary/10 px-3 py-1.5 rounded-md">
                          <Award className="w-4 h-4 text-primary" />
                          <span className="text-sm font-medium text-primary">
                            {u.ranking}
                          </span>
                        </div>
                        <button
                          onClick={() => {
                            setEditingUser(u.email);
                            setNewRanking(u.ranking);
                          }}
                          className="px-3 py-1.5 bg-background text-foreground text-sm rounded-md border border-border hover:bg-muted transition-colors"
                        >
                          Edit Ranking
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
