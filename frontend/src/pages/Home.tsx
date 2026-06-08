import { Link } from 'react-router-dom';
import { Music, Image, Trophy, Flower2, Calendar, Users, Heart, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Card, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { useState, useEffect } from 'react';

function getMidsummerDate(): Date {
  // Midsummer Eve is the Friday between June 19-25
  const year = new Date().getFullYear();
  for (let d = 19; d <= 25; d++) {
    const date = new Date(year, 5, d); // June is month 5
    if (date.getDay() === 5) return date; // Friday
  }
  return new Date(year, 5, 20); // fallback
}

function CountdownTimer() {
  const [timeLeft, setTimeLeft] = useState('');
  
  useEffect(() => {
    const update = () => {
      const now = new Date().getTime();
      const target = getMidsummerDate().getTime();
      const diff = target - now;
      
      if (diff <= 0) {
        setTimeLeft('Det är midsommar!');
        return;
      }
      
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      
      setTimeLeft(`${days} dagar, ${hours}h ${minutes}m ${seconds}s`);
    };
    
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);
  
  return timeLeft;
}

const features = [
  { icon: Music, title: 'Visbok', desc: 'Sjung tillsammans! Lägg till, redigera och sjung era favoritvisor.', path: '/songs', color: '#2D7D32' },
  { icon: Image, title: 'Fotogalleri', desc: 'Ladda upp bilder, gilla och kommentera. Dela minnen från firandet.', path: '/photos', color: '#F9A825' },
  { icon: Trophy, title: 'Topplista', desc: 'Se vem som har mest gillade bilder och vinna ära och heder.', path: '/leaderboard', color: '#EAB308' },
  { icon: Flower2, title: 'Midsommarjakt', desc: 'Kul utmaningar: bästa kransen, roligaste dansen, flest snapsvisor.', path: '/scavenger', color: '#EC4899' },
] as const;

export function Home() {
  const { user, loading } = useAuth();
  const countdown = CountdownTimer();

  if (loading) return <div style={{textAlign: 'center', padding: '2rem'}}>Laddar...</div>;

  return (
    <div style={{maxWidth: '1200px', margin: '0 auto', padding: '1rem'}}>
      <section style={{textAlign: 'center', marginBottom: '2rem'}}>
        <h1 style={{fontSize: '2rem', fontWeight: 'bold', color: '#1B5E20'}}>
          Välkommen till MidsommarHosFelle! 🌸
        </h1>
        <p style={{fontSize: '1.125rem', color: '#4B5563', maxWidth: '672px', margin: '0 auto'}}>
          Era gemensamma verktyg för ett oförglömligt midsommarfirande. 
          Sjung visor, dela bilder, tävla i roliga utmaningar och skapa minnen tillsammans.
        </p>
        {!user && (
          <div style={{display: 'flex', flexDirection: 'column', gap: '1rem', justifyContent: 'center', marginTop: '1.5rem'}}>
            <Link to="/login" style={{textDecoration: 'none'}}>
              <Button size="lg">Logga in</Button>
            </Link>
            <Link to="/register" style={{textDecoration: 'none'}}>
              <Button variant="outline" size="lg">Skapa konto</Button>
            </Link>
          </div>
        )}
      </section>

      <section style={{backgroundColor: 'white', borderRadius: '0.75rem', padding: '1.5rem', marginBottom: '2rem', textAlign: 'center'}}>
        <h2 style={{fontSize: '1.25rem', fontWeight: 'bold', color: '#1B5E20', marginBottom: '1rem'}}>
          Dagar kvar till midsommar
        </h2>
        <p style={{fontSize: '2rem', fontWeight: 'bold', color: '#2D7D32'}}>
          {countdown}
        </p>
      </section>

      <section style={{marginBottom: '2rem'}}>
        <h2 style={{fontSize: '1.5rem', fontWeight: 'bold', color: '#1B5E20', textAlign: 'center', marginBottom: '1.5rem'}}>
          Vad kan ni göra här?
        </h2>
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem'}}>
          {features.map(({ icon: Icon, title, desc, path, color }) => (
            <Link key={path} to={path} style={{textDecoration: 'none', color: 'inherit'}}>
              <Card style={{height: '100%', cursor: 'pointer'}}>
                <CardContent style={{padding: '1.5rem', textAlign: 'center', height: '100%', display: 'flex', flexDirection: 'column'}}>
                  <div style={{display: 'inline-flex', alignItems: 'center', justifyContent: 'center', height: '3.5rem', width: '3.5rem', borderRadius: '0.75rem', marginBottom: '1rem', backgroundColor: color}}>
                    <Icon style={{height: '1.75rem', width: '1.75rem', color: 'white'}} />
                  </div>
                  <h3 style={{fontSize: '1.125rem', fontWeight: '600', color: '#111827', marginBottom: '0.5rem'}}>{title}</h3>
                  <p style={{fontSize: '0.875rem', color: '#4B5563', flex: '1'}}>{desc}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <section style={{textAlign: 'center'}}>
        <Link to="/scavenger" style={{textDecoration: 'none'}}>
          <Button variant="secondary" size="lg">Starta midsommarjakten →</Button>
        </Link>
      </section>
    </div>
  );
}