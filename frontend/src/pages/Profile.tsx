import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/Card';
import { Avatar } from '../components/ui/Avatar';
import { Loader2, User, Lock, Save } from 'lucide-react';
import { clsx } from 'clsx';

export function Profile() {
  const { profile, loading: authLoading, updateProfile, updatePassword, refreshProfile } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.display_name || '');
      setAvatarUrl(profile.avatar_url || '');
    }
  }, [profile]);

  if (authLoading) return <div className="flex items-center justify-center h-64"><Loader2 className="h-8 w-8 animate-spin text-midsommar-green" /></div>;
  if (!profile) return <div className="text-center py-12 text-gray-500">Ingen profil hittades</div>;

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    if (!displayName.trim() || displayName.trim().length < 2) {
      setError('Namnet måste vara minst 2 tecken');
      return;
    }
    setSaving(true);
    const { error } = await updateProfile({
      display_name: displayName.trim(),
      avatar_url: avatarUrl.trim() || null,
    });
    if (error) setError(error.message);
    else {
      setMessage('Profilen har uppdaterats!');
      refreshProfile();
    }
    setSaving(false);
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    if (newPassword !== confirmPassword) {
      setError('Lösenorden matchar inte');
      return;
    }
    if (newPassword.length < 6) {
      setError('Lösenordet måste vara minst 6 tecken');
      return;
    }
    setChangingPassword(true);
    const { error } = await updatePassword(newPassword);
    if (error) setError(error.message);
    else {
      setMessage('Lösenordet har ändrats!');
      setNewPassword('');
      setConfirmPassword('');
    }
    setChangingPassword(false);
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-midsommar-green-dark">Min profil</h1>
        <p className="text-gray-600">Hantera dina inställningar</p>
      </div>

      {message && (
        <div className="p-3 rounded-lg bg-green-50 border border-green-200 text-green-700 text-sm" role="status">
          {message}
        </div>
      )}
      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm" role="alert">
          {error}
        </div>
      )}

      <div className="flex flex-col items-center gap-4 py-6">
        <Avatar src={profile.avatar_url} name={profile.display_name} size="xl" />
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900">{profile.display_name}</h2>
          <p className="text-sm text-gray-500">{profile.email}</p>
          {profile.role === 'admin' && (
            <span className="inline-block mt-1 px-2 py-0.5 text-xs font-medium bg-midsommar-green/10 text-midsommar-green rounded-full">
              Admin
            </span>
          )}
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Uppdatera profil
          </CardTitle>
          <CardDescription>
            Ändra ditt visningsnamn och profilbild
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleUpdateProfile} className="space-y-4" noValidate>
            <Input
              label="Visningsnamn"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Ditt namn"
              required
              maxLength={50}
            />
            <Input
              label="Profilbild URL (valfritt)"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="https://..."
              type="url"
              helperText="Länk till en bild på nätet"
            />
            <Button type="submit" loading={saving}>
              <Save className="h-4 w-4" />
              Spara ändringar
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lock className="h-5 w-5" />
            Ändra lösenord
          </CardTitle>
          <CardDescription>
            Ange ett nytt lösenord för ditt konto
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleChangePassword} className="space-y-4" noValidate>
            <Input
              label="Nytt lösenord"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••••"
              required
              autoComplete="new-password"
            />
            <Input
              label="Bekräfta nytt lösenord"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              required
              autoComplete="new-password"
            />
            <Button type="submit" loading={changingPassword} variant="secondary">
              <Lock className="h-4 w-4" />
              Ändra lösenord
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}