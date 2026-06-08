import { Link } from 'react-router-dom';
import { Music, Image, Trophy, Flower2, Calendar, Users, Heart, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Card, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { clsx } from 'clsx';

const features = [
  { icon: Music, title: 'Visbok', desc: 'Sjung tillsammans! Lägg till, redigera och sjung era favoritvisor.', path: '/songs', color: 'bg-midsommar-green' },
  { icon: Image, title: 'Fotogalleri', desc: 'Ladda upp bilder, gilla och kommentera. Dela minnen från firandet.', path: '/photos', color: 'bg-midsommar-yellow' },
  { icon: Trophy, title: 'Topplista', desc: 'Se vem som har mest gillade bilder och vinna ära och heder.', path: '/leaderboard', color: 'bg-yellow-500' },
  { icon: Flower2, title: 'Midsommarjakt', desc: 'Kul utmaningar: bästa kransen, roligaste dansen, flest snapsvisor.', path: '/scavenger', color: 'bg-pink-500' },
] as const;

const stats = [
  { icon: Calendar, label: 'Dagar kvar', value: '—', note: 'Räknas ner till midsommarafton' },
  { icon: Users, label: 'Deltagare', value: '—', note: 'Alla som är inbjudna' },
  { icon: Heart, label: 'Gillningar', value: '—', note: 'Totalt i fotogalleriet' },
  { icon: Sparkles, label: 'Sånger', value: '—', note: 'I visboken' },
];

export function Home() {
  const { user, loading } = useAuth();

  if (loading) return null;

  return (
    <div className="space-y-8">
      <section className="text-center space-y-4">
        <h1 className="text-3xl sm:text-4xl font-bold text-midsommar-green-dark">
          Välkommen till MidsommarHosFelle! 🌸
        </h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Era gemensamma verktyg för ett oförglömligt midsommarfirande. 
          Sjung visor, dela bilder, tävla i roliga utmaningar och skapa minnen tillsammans.
        </p>
        {!user && (
          <div className="flex flex-col sm:flex-row gap-4 justify-center mt-6">
            <Link to="/login">
              <Button size="lg" className="w-full sm:w-auto">
                Logga in
              </Button>
            </Link>
            <Link to="/register">
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                Skapa konto
              </Button>
            </Link>
          </div>
        )}
      </section>

      <section aria-labelledby="features-heading">
        <h2 id="features-heading" className="text-2xl font-bold text-midsommar-green-dark text-center mb-6">
          Vad kan ni göra här?
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {features.map(({ icon: Icon, title, desc, path, color }) => (
            <Link key={path} to={path}>
              <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer group">
                <CardContent className="p-6 text-center h-full flex flex-col">
                  <div className={clsx('inline-flex items-center justify-center h-14 w-14 rounded-xl mb-4', color, 'group-hover:scale-105 transition-transform')}>
                    <Icon className="h-7 w-7 text-white" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
                  <p className="text-sm text-gray-600 flex-1">{desc}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="stats-heading" className="bg-white rounded-xl p-6">
        <h2 id="stats-heading" className="text-xl font-bold text-midsommar-green-dark text-center mb-6">
          Midsommar-statistik
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
          {stats.map(({ icon: Icon, label, value, note }) => (
            <div key={label} className="text-center">
              <div className="inline-flex items-center justify-center h-12 w-12 rounded-xl bg-midsommar-green/10 text-midsommar-green mb-3">
                <Icon className="h-6 w-6" aria-hidden="true" />
              </div>
              <p className="text-2xl font-bold text-midsommar-green-dark">{value}</p>
              <p className="text-xs text-gray-500">{label}</p>
              <p className="text-xs text-gray-400">{note}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="text-center">
        <Link to="/scavenger">
          <Button variant="secondary" size="lg" className="group">
            <Sparkles className="h-5 w-5" />
            Starta midsommarjakten
            <span className="inline-block group-hover:translate-x-1 transition-transform">→</span>
          </Button>
        </Link>
      </section>
    </div>
  );
}