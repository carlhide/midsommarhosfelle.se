import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Flower2, Eye, EyeOff, Loader2, User, Mail, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/Card';

export function Register() {
  const { signUp, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Lösenorden matchar inte');
      return;
    }

    if (password.length < 6) {
      setError('Lösenordet måste vara minst 6 tecken');
      return;
    }

    if (displayName.trim().length < 2) {
      setError('Namnet måste vara minst 2 tecken');
      return;
    }

    setLoading(true);

    const { error } = await signUp(email.trim(), password, displayName.trim());
    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }
    navigate('/');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-midsommar-cream px-4 py-12">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="inline-flex items-center justify-center h-14 w-14 rounded-xl bg-midsommar-green mb-4 mx-auto">
            <Flower2 className="h-8 w-8 text-white" />
          </div>
          <CardTitle className="text-2xl">Skapa ditt konto</CardTitle>
          <CardDescription>
            Gå med i MidsommarHosFelle och börja fira
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <Input
              label="Visningsnamn"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Ditt namn"
              required
              autoComplete="name"
              maxLength={50}
              disabled={loading}
              helperText="Detta namnet syns för alla deltagare"
            />
            <Input
              label="E-post"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="din@email.se"
              required
              autoComplete="email"
              disabled={loading}
            />
            <div className="relative">
              <Input
                label="Lösenord"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minst 6 tecken"
                required
                autoComplete="new-password"
                disabled={loading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-[38px] text-gray-400 hover:text-gray-600"
                aria-label={showPassword ? 'Dölj lösenord' : 'Visa lösenord'}
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
            <Input
              label="Bekräfta lösenord"
              type={showPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              required
              autoComplete="new-password"
              disabled={loading}
            />

            {error && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm" role="alert">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full" size="lg" loading={loading || authLoading}>
              Skapa konto
            </Button>
          </form>
        </CardContent>
        <CardFooter className="justify-center gap-2">
          <span className="text-sm text-gray-500">Har redan konto?</span>
          <Link to="/login" className="text-sm font-medium text-midsommar-green hover:underline">
            Logga in
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}