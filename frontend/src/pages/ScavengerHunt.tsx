import { useState, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { ScavengerHuntItem, UserScavengerProgress } from '../types/database';
import { Button } from '../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '../components/ui/Card';
import { Modal } from '../components/ui/Modal';
import { Avatar } from '../components/ui/Avatar';
import { Loader2, Trophy, Camera, CheckCircle, Clock, Upload } from 'lucide-react';
import { clsx } from 'clsx';

const defaultItems: Omit<ScavengerHuntItem, 'id' | 'completed_by' | 'created_at'>[] = [
  { title: 'Bästa midsommarkransen', description: 'Fota din vackraste blomsterkrans', points: 10, icon: '🌸' },
  { title: 'Små grodorna-dans', description: 'Fota någon som dansar små grodorna', points: 15, icon: '🐸' },
  { title: 'Kubb-mästare', description: 'Fota när någon vinner kubb', points: 10, icon: '🎯' },
  { title: 'Snapsvisa-stund', description: 'Fota en epik snapsvisa-stund', points: 20, icon: '🥃' },
  { title: 'Jordgubbstårta', description: 'Fota den läckraste jordgubbstårtan', points: 10, icon: '🍓' },
  { title: 'Midnattssol', description: 'Fota solen vid midnatt (om ni är norröver)', points: 25, icon: '☀️' },
  { title: 'Sill och potatis', description: 'Fota midsommarbordet', points: 10, icon: '🥔' },
  { title: 'Majstångs-dans', description: 'Fota någon som dansar runt majstången', points: 15, icon: '💃' },
];

export function ScavengerHunt() {
  const { profile, loading: authLoading } = useAuth();
  const [items, setItems] = useState<ScavengerHuntItem[]>([]);
  const [userProgress, setUserProgress] = useState<UserScavengerProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<ScavengerHuntItem | null>(null);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (profile) {
      fetchItems();
      fetchUserProgress();
    }
  }, [profile]);

  const fetchItems = async () => {
    const { data, error } = await supabase
      .from('scavenger_items')
      .select('*')
      .order('points', { ascending: false });
    
    if (error || !data || data.length === 0) {
      // Initialize with default items
      const { data: newItems, error: insertError } = await supabase
        .from('scavenger_items')
        .insert(defaultItems.map(item => ({ ...item, completed_by: [] })))
        .select();
      
      if (insertError) console.error('Fel vid initiering:', insertError);
      else setItems(newItems || []);
    } else {
      setItems(data);
    }
    setLoading(false);
  };

  const fetchUserProgress = async () => {
    if (!profile) return;
    const { data, error } = await supabase
      .from('user_scavenger_progress')
      .select('*')
      .eq('user_id', profile.id);
    
    if (error) console.error('Fel vid hämtning av framsteg:', error);
    else setUserProgress(data || []);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      alert('Filen är för stor. Max 10MB.');
      return;
    }
    setUploadFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleUpload = async () => {
    if (!uploadFile || !selectedItem || !profile) return;
    setUploading(true);

    const fileExt = uploadFile.name.split('.').pop();
    const fileName = `${profile.id}/${selectedItem.id}/${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('scavenger')
      .upload(fileName, uploadFile);

    if (uploadError) {
      alert('Fel vid uppladdning: ' + uploadError.message);
      setUploading(false);
      return;
    }

    const { data } = supabase.storage.from('scavenger').getPublicUrl(fileName);
    const photoUrl = data.publicUrl;

    const { error: dbError } = await supabase.from('user_scavenger_progress').insert({
      user_id: profile.id,
      item_id: selectedItem.id,
      photo_url: photoUrl,
      approved: false,
    });

    if (dbError) {
      alert('Fel vid sparande: ' + dbError.message);
    } else {
      setUploadModalOpen(false);
      setSelectedFile(null);
      setPreviewUrl('');
      fetchUserProgress();
    }
    setUploading(false);
  };

  const userPoints = userProgress
    .filter(p => p.approved)
    .reduce((sum, p) => {
      const item = items.find(i => i.id === p.item_id);
      return sum + (item?.points || 0);
    }, 0);

  const isCompleted = (itemId: string) => {
    return userProgress.some(p => p.item_id === itemId);
  };

  const isApproved = (itemId: string) => {
    return userProgress.some(p => p.item_id === itemId && p.approved);
  };

  if (authLoading) return <div className="flex items-center justify-center h-64"><Loader2 className="h-8 w-8 animate-spin text-midsommar-green" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-midsommar-green-dark">Midsommarjakt 🎯</h1>
          <p className="text-gray-600">Klara utmaningar och samla poäng!</p>
        </div>
        <Card className="px-4 py-2 inline-flex items-center gap-3">
          <Trophy className="h-5 w-5 text-yellow-500" />
          <div>
            <p className="text-sm text-gray-500">Dina poäng</p>
            <p className="text-xl font-bold text-midsommar-green-dark">{userPoints}</p>
          </div>
        </Card>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-midsommar-green" />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map(item => {
            const completed = isCompleted(item.id);
            const approved = isApproved(item.id);
            
            return (
              <Card key={item.id} className={clsx(
                'transition-shadow hover:shadow-md',
                approved && 'border-2 border-green-400 bg-green-50/50',
                completed && !approved && 'border-2 border-yellow-400 bg-yellow-50/50'
              )}>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <span className="text-3xl">{item.icon}</span>
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-midsommar-green/10 text-midsommar-green">
                      {item.points} poäng
                    </span>
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">{item.title}</h3>
                  <p className="text-sm text-gray-600">{item.description}</p>
                  
                  {approved && (
                    <div className="mt-3 flex items-center gap-1 text-sm text-green-600">
                      <CheckCircle className="h-4 w-4" />
                      Godkänd!
                    </div>
                  )}
                  {completed && !approved && (
                    <div className="mt-3 flex items-center gap-1 text-sm text-yellow-600">
                      <Clock className="h-4 w-4" />
                      Väntar på godkännande
                    </div>
                  )}
                </CardContent>
                <CardFooter>
                  {!completed ? (
                    <Button
                      size="sm"
                      onClick={() => {
                        setSelectedItem(item);
                        setUploadModalOpen(true);
                      }}
                      className="w-full"
                    >
                      <Camera className="h-3.5 w-3.5" />
                      Ladda upp bevis
                    </Button>
                  ) : approved ? (
                    <Button variant="outline" size="sm" disabled className="w-full">
                      <CheckCircle className="h-3.5 w-3.5" />
                      Klar!
                    </Button>
                  ) : (
                    <Button variant="outline" size="sm" disabled className="w-full">
                      <Clock className="h-3.5 w-3.5" />
                      Väntar...
                    </Button>
                  )}
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}

      <Modal isOpen={uploadModalOpen} onClose={() => {
        setUploadModalOpen(false);
        setSelectedFile(null);
        setPreviewUrl('');
      }} title="Ladda upp bevis" size="md">
        {selectedItem && (
          <div className="space-y-4">
            <p className="text-sm text-gray-600">{selectedItem.description}</p>
            
            {previewUrl ? (
              <div className="space-y-3">
                <img src={previewUrl} alt="Preview" className="w-full rounded-lg max-h-64 object-cover" />
                <div className="flex gap-2">
                  <Button onClick={handleUpload} loading={uploading} className="flex-1">
                    <Upload className="h-4 w-4" />
                    Ladda upp
                  </Button>
                  <Button variant="outline" onClick={() => {
                    setUploadFile(null);
                    setPreviewUrl('');
                  }}>
                    Ta bort
                  </Button>
                </div>
              </div>
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-midsommar-green transition-colors"
              >
                <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-600">Klicka för att ladda upp en bild</p>
                <p className="text-xs text-gray-400 mt-1">Max 10MB</p>
              </div>
            )}
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileSelect} />
          </div>
        )}
      </Modal>
    </div>
  );
}