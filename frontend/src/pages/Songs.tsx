import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Music, Loader2, Search, X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { Song } from '../types/database';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Textarea } from '../components/ui/Textarea';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '../components/ui/Card';
import { Modal } from '../components/ui/Modal';
import { clsx } from 'clsx';

export function Songs() {
  const { profile, loading: authLoading } = useAuth();
  const [songs, setSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSong, setEditingSong] = useState<Song | null>(null);
  const [formData, setFormData] = useState({ title: '', lyrics: '' });
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (profile) fetchSongs();
  }, [profile]);

  const fetchSongs = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('songs')
      .select('*')
      .order('title');
    if (error) console.error('Fel vid hämtning:', error);
    else setSongs(data || []);
    setLoading(false);
  };

  const openModal = (song?: Song) => {
    if (song) {
      setEditingSong(song);
      setFormData({ title: song.title, lyrics: song.lyrics });
    } else {
      setEditingSong(null);
      setFormData({ title: '', lyrics: '' });
    }
    setFormError('');
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingSong(null);
    setFormData({ title: '', lyrics: '' });
    setFormError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!formData.title.trim() || !formData.lyrics.trim()) {
      setFormError('Titel och text krävs');
      return;
    }
    if (!profile) return;

    setSaving(true);
    if (editingSong) {
      const { error } = await supabase
        .from('songs')
        .update({ title: formData.title.trim(), lyrics: formData.lyrics.trim() })
        .eq('id', editingSong.id);
      if (error) setFormError(error.message);
    } else {
      const { error } = await supabase
        .from('songs')
        .insert({ title: formData.title.trim(), lyrics: formData.lyrics.trim(), author_id: profile.id, author_name: profile.display_name });
      if (error) setFormError(error.message);
    }
    if (!formError) {
      closeModal();
      fetchSongs();
    }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Radera denna visa? Det går inte att ångra.')) return;
    setDeletingId(id);
    const { error } = await supabase.from('songs').delete().eq('id', id);
    if (error) alert(error.message);
    else fetchSongs();
    setDeletingId(null);
  };

  const filteredSongs = songs.filter(s =>
    s.title.toLowerCase().includes(search.toLowerCase()) ||
    s.lyrics.toLowerCase().includes(search.toLowerCase())
  );

  if (authLoading) return <div className="flex items-center justify-center h-64"><Loader2 className="h-8 w-8 animate-spin text-midsommar-green" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-midsommar-green-dark">Visbok 🎵</h1>
          <p className="text-gray-600">Sjung tillsammans! Lägg till era favoritvisor.</p>
        </div>
        <Button onClick={() => openModal()} className="w-full sm:w-auto">
          <Plus className="h-4 w-4" />
          Ny visa
        </Button>
      </div>

      <Input
        label="Sök visor"
        placeholder="Sök på titel eller text..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="max-w-xs"
      />

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-midsommar-green" />
        </div>
      ) : filteredSongs.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <Music className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-1">Inga visor hittades</h3>
            <p className="text-gray-500 mb-4">{search ? 'Prova en annan sökning' : 'Börja med att lägga till en visa!'}</p>
            {!search && <Button onClick={() => openModal()}>Lägg till första visan</Button>}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredSongs.map(song => (
            <Card key={song.id} className="flex flex-col">
              <CardContent className="flex-1 p-5">
                <h3 className="font-semibold text-lg text-gray-900 mb-3">{song.title}</h3>
                <pre className="text-sm text-gray-600 whitespace-pre-wrap leading-relaxed max-h-64 overflow-y-auto font-sans">
                  {song.lyrics}
                </pre>
              </CardContent>
              <CardFooter className="flex-wrap gap-2">
                <Button variant="ghost" size="sm" onClick={() => openModal(song)}>
                  <Edit className="h-3.5 w-3.5" />
                  Redigera
                </Button>
                {profile?.role === 'admin' && (
                  <Button variant="danger" size="sm" onClick={() => handleDelete(song.id)} loading={deletingId === song.id}>
                    <Trash2 className="h-3.5 w-3.5" />
                    Radera
                  </Button>
                )}
                <span className="text-xs text-gray-400 ml-auto flex items-center gap-1">
                  <Music className="h-3.5 w-3.5" />
                  {song.author_name}
                </span>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={closeModal} title={editingSong ? 'Redigera visa' : 'Ny visa'} size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Titel"
            value={formData.title}
            onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
            placeholder="T.ex. Små grodorna"
            required
            maxLength={100}
          />
          <Textarea
            label="Text"
            value={formData.lyrics}
            onChange={(e) => setFormData(prev => ({ ...prev, lyrics: e.target.value }))}
            placeholder="Skriv in vistexten här..."
            required
            rows={12}
          />
          {formError && <p className="text-sm text-red-600" role="alert">{formError}</p>}
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={closeModal}>Avbryt</Button>
            <Button type="submit" loading={saving}>
              {editingSong ? 'Spara ändringar' : 'Lägg till'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}