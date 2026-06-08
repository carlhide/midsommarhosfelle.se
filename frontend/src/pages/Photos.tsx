import { useState, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { Photo, PhotoComment } from '../types/database';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Textarea } from '../components/ui/Textarea';
import { Modal } from '../components/ui/Modal';
import { Avatar } from '../components/ui/Avatar';
import { Card, CardContent, CardFooter } from '../components/ui/Card';
import { Heart, MessageCircle, Upload, X, Loader2, Image as ImageIcon, Trash2 } from 'lucide-react';
import { clsx } from 'clsx';

export function Photos() {
  const { profile, loading: authLoading } = useAuth();
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
  const [comments, setComments] = useState<PhotoComment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [commentLoading, setCommentLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadCaption, setUploadCaption] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');

  useEffect(() => {
    if (profile) fetchPhotos();
  }, [profile]);

  const fetchPhotos = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('photos')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) console.error('Fel vid hämtning:', error);
    else setPhotos(data || []);
    setLoading(false);
  };

  const fetchComments = async (photoId: string) => {
    const { data, error } = await supabase
      .from('photo_comments')
      .select('*')
      .eq('photo_id', photoId)
      .order('created_at');
    if (error) console.error('Fel vid hämtning av kommentarer:', error);
    else setComments(data || []);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      alert('Filen är för stor. Max 10MB.');
      return;
    }
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleUpload = async () => {
    if (!selectedFile || !profile) return;
    setUploading(true);

    const fileExt = selectedFile.name.split('.').pop();
    const fileName = `${profile.id}/${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('photos')
      .upload(fileName, selectedFile);

    if (uploadError) {
      alert('Fel vid uppladdning: ' + uploadError.message);
      setUploading(false);
      return;
    }

    const { data } = supabase.storage.from('photos').getPublicUrl(fileName);
    const imageUrl = data.publicUrl;

    const { error: dbError } = await supabase.from('photos').insert({
      user_id: profile.id,
      user_name: profile.display_name,
      user_avatar: profile.avatar_url,
      image_url: imageUrl,
      caption: uploadCaption.trim() || null,
    });

    if (dbError) {
      alert('Fel vid sparande: ' + dbError.message);
    } else {
      setSelectedFile(null);
      setPreviewUrl('');
      setUploadCaption('');
      fetchPhotos();
    }
    setUploading(false);
  };

  const handleLike = async (photoId: string) => {
    if (!profile) return;
    const { error } = await supabase.from('photo_likes').insert({
      photo_id: photoId,
      user_id: profile.id,
    });
    if (!error) fetchPhotos();
  };

  const handleUnlike = async (photoId: string) => {
    if (!profile) return;
    const { error } = await supabase
      .from('photo_likes')
      .delete()
      .eq('photo_id', photoId)
      .eq('user_id', profile.id);
    if (!error) fetchPhotos();
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPhoto || !profile || !newComment.trim()) return;
    setCommentLoading(true);
    const { error } = await supabase.from('photo_comments').insert({
      photo_id: selectedPhoto.id,
      user_id: profile.id,
      user_name: profile.display_name,
      user_avatar: profile.avatar_url,
      content: newComment.trim(),
    });
    if (!error) {
      setNewComment('');
      fetchComments(selectedPhoto.id);
      fetchPhotos();
    }
    setCommentLoading(false);
  };

  const handleDeletePhoto = async (photoId: string) => {
    if (!window.confirm('Radera denna bild?')) return;
    const { error } = await supabase.from('photos').delete().eq('id', photoId);
    if (error) alert(error.message);
    else {
      if (selectedPhoto?.id === photoId) setSelectedPhoto(null);
      fetchPhotos();
    }
  };

  const hasLiked = (photo: Photo) => {
    // This would need a proper likes array in the photo or separate query
    return false; // Simplified for now
  };

  if (authLoading) return <div className="flex items-center justify-center h-64"><Loader2 className="h-8 w-8 animate-spin text-midsommar-green" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-midsommar-green-dark">Fotogalleri 📸</h1>
          <p className="text-gray-600">Dela bilder från firandet med varandra.</p>
        </div>
        <Button onClick={() => fileInputRef.current?.click()} className="w-full sm:w-auto">
          <Upload className="h-4 w-4" />
          Ladda upp bild
        </Button>
        <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileSelect} />
      </div>

      {previewUrl && (
        <Card className="p-4">
          <div className="flex items-start gap-4">
            <img src={previewUrl} alt="Preview" className="h-32 w-32 object-cover rounded-lg" />
            <div className="flex-1 space-y-3">
              <Textarea
                label="Bildtext (valfritt)"
                value={uploadCaption}
                onChange={(e) => setUploadCaption(e.target.value)}
                placeholder="Beskriv bilden..."
                rows={2}
              />
              <div className="flex gap-2">
                <Button onClick={handleUpload} loading={uploading} disabled={!selectedFile}>
                  Ladda upp
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setSelectedFile(null);
                    setPreviewUrl('');
                    setUploadCaption('');
                  }}
                >
                  Avbryt
                </Button>
              </div>
            </div>
          </div>
        </Card>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-midsommar-green" />
        </div>
      ) : photos.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <ImageIcon className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-1">Inga bilder än</h3>
            <p className="text-gray-500">Börja med att ladda upp den första bilden!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {photos.map(photo => (
            <Card key={photo.id} className="overflow-hidden">
              <div
                className="cursor-pointer"
                onClick={() => {
                  setSelectedPhoto(photo);
                  fetchComments(photo.id);
                }}
              >
                <img src={photo.image_url} alt={photo.caption || 'Midsommarbild'} className="w-full h-64 object-cover" />
              </div>
              <CardContent className="p-4">
                {photo.caption && <p className="text-sm text-gray-700 mb-3">{photo.caption}</p>}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Avatar src={photo.user_avatar} name={photo.user_name} size="sm" />
                    <span className="text-sm font-medium text-gray-700">{photo.user_name}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleLike(photo.id)}
                      className="flex items-center gap-1 text-gray-500 hover:text-red-500 transition-colors"
                      aria-label={`Gilla bilden (${photo.likes_count} gillningar)`}
                    >
                      <Heart className={clsx('h-5 w-5', photo.likes_count > 0 && 'fill-red-500 text-red-500')} />
                      <span className="text-sm">{photo.likes_count}</span>
                    </button>
                    <button
                      onClick={() => {
                        setSelectedPhoto(photo);
                        fetchComments(photo.id);
                      }}
                      className="flex items-center gap-1 text-gray-500 hover:text-midsommar-green transition-colors"
                      aria-label={`Visa kommentarer (${photo.comments_count})`}
                    >
                      <MessageCircle className="h-5 w-5" />
                      <span className="text-sm">{photo.comments_count}</span>
                    </button>
                  </div>
                </div>
              </CardContent>
              {profile?.role === 'admin' && (
                <CardFooter>
                  <Button variant="danger" size="sm" onClick={() => handleDeletePhoto(photo.id)}>
                    <Trash2 className="h-3.5 w-3.5" />
                    Radera
                  </Button>
                </CardFooter>
              )}
            </Card>
          ))}
        </div>
      )}

      <Modal
        isOpen={!!selectedPhoto}
        onClose={() => setSelectedPhoto(null)}
        title=""
        size="lg"
        className="max-w-4xl"
      >
        {selectedPhoto && (
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <img src={selectedPhoto.image_url} alt={selectedPhoto.caption || 'Midsommarbild'} className="w-full rounded-lg" />
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Avatar src={selectedPhoto.user_avatar} name={selectedPhoto.user_name} />
                  <div>
                    <p className="font-medium text-gray-900">{selectedPhoto.user_name}</p>
                  </div>
                </div>
                <button
                  onClick={() => handleLike(selectedPhoto.id)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-gray-100 transition-colors"
                  aria-label="Gilla bilden"
                >
                  <Heart className={clsx('h-6 w-6', selectedPhoto.likes_count > 0 && 'fill-red-500 text-red-500')} />
                  <span className="font-medium">{selectedPhoto.likes_count}</span>
                </button>
              </div>

              {selectedPhoto.caption && (
                <p className="text-gray-700">{selectedPhoto.caption}</p>
              )}

              <div className="border-t pt-4">
                <h3 className="font-medium text-gray-900 mb-3">Kommentarer ({comments.length})</h3>
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {comments.map(comment => (
                    <div key={comment.id} className="flex gap-2">
                      <Avatar src={comment.user_avatar} name={comment.user_name} size="sm" />
                      <div className="flex-1 bg-gray-50 rounded-lg px-3 py-2">
                        <p className="text-sm font-medium text-gray-900">{comment.user_name}</p>
                        <p className="text-sm text-gray-600">{comment.content}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleAddComment} className="mt-3 flex gap-2">
                  <Input
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Skriv en kommentar..."
                    disabled={commentLoading}
                  />
                  <Button type="submit" loading={commentLoading} disabled={!newComment.trim()}>
                    Skicka
                  </Button>
                </form>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}