import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { LeaderboardEntry } from '../types/database';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Avatar } from '../components/ui/Avatar';
import { Trophy, Medal, Award, Loader2 } from 'lucide-react';
import { clsx } from 'clsx';

export function Leaderboard() {
  const { profile, loading: authLoading } = useAuth();
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'photos' | 'likes' | 'scavenger'>('likes');

  useEffect(() => {
    if (profile) fetchLeaderboard();
  }, [profile, activeTab]);

  const fetchLeaderboard = async () => {
    setLoading(true);
    
    if (activeTab === 'likes') {
      const { data, error } = await supabase
        .from('photos')
        .select('user_id, user_name, user_avatar, likes_count')
        .order('likes_count', { ascending: false });
      
      if (error) {
        console.error('Fel vid hämtning:', error);
      } else if (data) {
        const aggregated = data.reduce((acc, photo) => {
          const existing = acc.find(u => u.user_id === photo.user_id);
          if (existing) {
            existing.total_likes += photo.likes_count;
            existing.total_photos += 1;
          } else {
            acc.push({
              user_id: photo.user_id,
              user_name: photo.user_name,
              user_avatar: photo.user_avatar,
              total_likes: photo.likes_count,
              total_photos: 1,
              total_comments: 0,
              scavenger_points: 0,
              rank: 0,
            });
          }
          return acc;
        }, [] as LeaderboardEntry[]);
        
        aggregated.sort((a, b) => b.total_likes - a.total_likes);
        aggregated.forEach((entry, i) => { entry.rank = i + 1; });
        setLeaderboard(aggregated);
      }
    } else if (activeTab === 'photos') {
      const { data, error } = await supabase
        .from('photos')
        .select('user_id, user_name, user_avatar')
        .order('created_at', { ascending: false });
      
      if (error) {
        console.error('Fel vid hämtning:', error);
      } else if (data) {
        const aggregated = data.reduce((acc, photo) => {
          const existing = acc.find(u => u.user_id === photo.user_id);
          if (existing) {
            existing.total_photos += 1;
          } else {
            acc.push({
              user_id: photo.user_id,
              user_name: photo.user_name,
              user_avatar: photo.user_avatar,
              total_likes: 0,
              total_photos: 1,
              total_comments: 0,
              scavenger_points: 0,
              rank: 0,
            });
          }
          return acc;
        }, [] as LeaderboardEntry[]);
        
        aggregated.sort((a, b) => b.total_photos - a.total_photos);
        aggregated.forEach((entry, i) => { entry.rank = i + 1; });
        setLeaderboard(aggregated);
      }
    } else {
      // Scavenger hunt - simplified for now
      setLeaderboard([]);
    }
    
    setLoading(false);
  };

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Trophy className="h-6 w-6 text-yellow-500" />;
    if (rank === 2) return <Medal className="h-6 w-6 text-gray-400" />;
    if (rank === 3) return <Award className="h-6 w-6 text-amber-700" />;
    return <span className="text-lg font-bold text-gray-500">#{rank}</span>;
  };

  if (authLoading) return <div className="flex items-center justify-center h-64"><Loader2 className="h-8 w-8 animate-spin text-midsommar-green" /></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-midsommar-green-dark">Topplista 🏆</h1>
        <p className="text-gray-600">Se vem som leder midsommarfirandet!</p>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => setActiveTab('likes')}
          className={clsx(
            'px-4 py-2 rounded-lg text-sm font-medium transition-colors',
            activeTab === 'likes'
              ? 'bg-midsommar-green text-white'
              : 'bg-white text-gray-600 hover:bg-gray-50'
          )}
        >
          Flest gillningar
        </button>
        <button
          onClick={() => setActiveTab('photos')}
          className={clsx(
            'px-4 py-2 rounded-lg text-sm font-medium transition-colors',
            activeTab === 'photos'
              ? 'bg-midsommar-green text-white'
              : 'bg-white text-gray-600 hover:bg-gray-50'
          )}
        >
          Flest bilder
        </button>
        <button
          onClick={() => setActiveTab('scavenger')}
          className={clsx(
            'px-4 py-2 rounded-lg text-sm font-medium transition-colors',
            activeTab === 'scavenger'
              ? 'bg-midsommar-green text-white'
              : 'bg-white text-gray-600 hover:bg-gray-50'
          )}
        >
          Midsommarjakt
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-midsommar-green" />
        </div>
      ) : leaderboard.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <Trophy className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-1">Ingen data än</h3>
            <p className="text-gray-500">Börja ladda upp bilder och gilla varandras foton!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {leaderboard.map((entry) => (
            <Card key={entry.user_id} className={clsx(
              'transition-shadow hover:shadow-md',
              entry.rank <= 3 && 'border-2',
              entry.rank === 1 && 'border-yellow-400 bg-yellow-50/50',
              entry.rank === 2 && 'border-gray-300 bg-gray-50/50',
              entry.rank === 3 && 'border-amber-700 bg-amber-50/50'
            )}>
              <CardContent className="flex items-center gap-4 p-4">
                <div className="flex items-center justify-center w-10">
                  {getRankIcon(entry.rank)}
                </div>
                <Avatar src={entry.user_avatar} name={entry.user_name} size="lg" />
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{entry.user_name}</p>
                  <p className="text-sm text-gray-500">
                    {activeTab === 'likes' && `${entry.total_likes} gillningar`}
                    {activeTab === 'photos' && `${entry.total_photos} bilder`}
                    {activeTab === 'scavenger' && `${entry.scavenger_points} poäng`}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-midsommar-green-dark">
                    {activeTab === 'likes' && entry.total_likes}
                    {activeTab === 'photos' && entry.total_photos}
                    {activeTab === 'scavenger' && entry.scavenger_points}
                  </p>
                  <p className="text-xs text-gray-500">
                    {activeTab === 'likes' && 'gillningar'}
                    {activeTab === 'photos' && 'bilder'}
                    {activeTab === 'scavenger' && 'poäng'}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}