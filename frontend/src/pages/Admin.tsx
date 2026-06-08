import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { Profile } from '../types/database';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/Card';
import { Modal } from '../components/ui/Modal';
import { Avatar } from '../components/ui/Avatar';
import { Loader2, Users, Trash2, Shield, CheckCircle, XCircle, Plus, Flower2 } from 'lucide-react';
import { clsx } from 'clsx';

export function Admin() {
  const { profile, loading: authLoading } = useAuth();
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddUser, setShowAddUser] = useState(false);
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [newUserName, setNewUserName] = useState('');
  const [addingUser, setAddingUser] = useState(false);
  const [addUserError, setAddUserError] = useState('');
  const [pendingApprovals, setPendingApprovals] = useState<any[]>([]);

  useEffect(() => {
    if (profile?.role === 'admin') {
      fetchUsers();
      fetchPendingApprovals();
    }
  }, [profile]);

  const fetchUsers = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('display_name');
    if (error) console.error('Fel vid hämtning:', error);
    else setUsers(data || []);
    setLoading(false);
  };

  const fetchPendingApprovals = async () => {
    const { data, error } = await supabase
      .from('user_scavenger_progress')
      .select('*, scavenger_items(*)')
      .eq('approved', false);
    if (error) console.error('Fel vid hämtning:', error);
    else setPendingApprovals(data || []);
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddUserError('');
    if (!newUserEmail || !newUserPassword || !newUserName) {
      setAddUserError('Alla fält krävs');
      return;
    }
    if (newUserPassword.length < 6) {
      setAddUserError('Lösenordet måste vara minst 6 tecken');
      return;
    }
    setAddingUser(true);

    const { data, error } = await supabase.auth.admin.createUser({
      email: newUserEmail,
      password: newUserPassword,
      email_confirm: true,
    });

    if (error) {
      setAddUserError(error.message);
    } else if (data.user) {
      await supabase.from('profiles').insert({
        id: data.user.id,
        email: newUserEmail,
        display_name: newUserName,
        role: 'user',
      });
      setShowAddUser(false);
      setNewUserEmail('');
      setNewUserPassword('');
      setNewUserName('');
      fetchUsers();
    }
    setAddingUser(false);
  };

  const handleDeleteUser = async (userId: string) => {
    if (!window.confirm('Radera denna användare? Detta går inte att ångra.')) return;
    const { error } = await supabase.auth.admin.deleteUser(userId);
    if (error) alert(error.message);
    else fetchUsers();
  };

  const handleToggleAdmin = async (userId: string, currentRole: string) => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    const { error } = await supabase
      .from('profiles')
      .update({ role: newRole })
      .eq('id', userId);
    if (error) alert(error.message);
    else fetchUsers();
  };

  const handleApproveScavenger = async (progressId: string) => {
    const { error } = await supabase
      .from('user_scavenger_progress')
      .update({ approved: true })
      .eq('id', progressId);
    if (error) alert(error.message);
    else fetchPendingApprovals();
  };

  const handleRejectScavenger = async (progressId: string) => {
    const { error } = await supabase
      .from('user_scavenger_progress')
      .delete()
      .eq('id', progressId);
    if (error) alert(error.message);
    else fetchPendingApprovals();
  };

  if (authLoading) return <div className="flex items-center justify-center h-64"><Loader2 className="h-8 w-8 animate-spin text-midsommar-green" /></div>;
  if (profile?.role !== 'admin') return <div className="text-center py-12 text-gray-500">Ingen behörighet</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-midsommar-green-dark">Admin panel 🔧</h1>
          <p className="text-gray-600">Hantera användare och godkännanden</p>
        </div>
        <Button onClick={() => setShowAddUser(true)}>
          <Plus className="h-4 w-4" />
          Lägg till användare
        </Button>
      </div>

      {pendingApprovals.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Väntar på godkännande ({pendingApprovals.length})</CardTitle>
            <CardDescription>Godkänn eller avvisa inlämningar för midsommarjakten</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {pendingApprovals.map(item => (
              <div key={item.id} className="flex items-center gap-4 p-3 bg-yellow-50 rounded-lg">
                <Avatar name={item.user_id} size="sm" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{item.user_id}</p>
                  <p className="text-xs text-gray-500">{item.scavenger_items?.title} - {item.scavenger_items?.points} poäng</p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleApproveScavenger(item.id)}>
                    <CheckCircle className="h-3.5 w-3.5" />
                    Godkänn
                  </Button>
                  <Button variant="danger" size="sm" onClick={() => handleRejectScavenger(item.id)}>
                    <XCircle className="h-3.5 w-3.5" />
                    Avvisa
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Användare ({users.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-midsommar-green" />
            </div>
          ) : (
            <div className="space-y-3">
              {users.map(user => (
                <div key={user.id} className="flex items-center gap-4 p-3 hover:bg-gray-50 rounded-lg">
                  <Avatar src={user.avatar_url} name={user.display_name} />
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{user.display_name}</p>
                    <p className="text-sm text-gray-500">{user.email}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {user.role === 'admin' && (
                      <span className="px-2 py-0.5 text-xs font-medium bg-midsommar-green/10 text-midsommar-green rounded-full flex items-center gap-1">
                        <Shield className="h-3 w-3" />
                        Admin
                      </span>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleToggleAdmin(user.id, user.role)}
                    >
                      {user.role === 'admin' ? 'Ta bort admin' : 'Gör till admin'}
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => handleDeleteUser(user.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Modal isOpen={showAddUser} onClose={() => { setShowAddUser(false); setAddUserError(''); }} title="Lägg till användare" size="md">
        <form onSubmit={handleAddUser} className="space-y-4">
          <Input
            label="Visningsnamn"
            value={newUserName}
            onChange={(e) => setNewUserName(e.target.value)}
            placeholder="Användarens namn"
            required
          />
          <Input
            label="E-post"
            type="email"
            value={newUserEmail}
            onChange={(e) => setNewUserEmail(e.target.value)}
            placeholder="user@email.se"
            required
          />
          <Input
            label="Lösenord"
            type="password"
            value={newUserPassword}
            onChange={(e) => setNewUserPassword(e.target.value)}
            placeholder="Minst 6 tecken"
            required
          />
          {addUserError && <p className="text-sm text-red-600" role="alert">{addUserError}</p>}
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => { setShowAddUser(false); setAddUserError(''); }}>
              Avbryt
            </Button>
            <Button type="submit" loading={addingUser}>
              Lägg till
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}