import { useEffect, useState } from 'react';
import { Image as ImageIcon, Trash2, UploadCloud } from 'lucide-react';
import { api, resolveMediaUrl } from '../api/client';
import { useToast } from '../context/ToastContext';
import { ConfirmModal } from '../components/ConfirmModal';
import { EmptyState, LoadingState } from '../components/EmptyState';

export function AdminMediaPage() {
  const toast = useToast();
  const [media, setMedia] = useState([]);
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(true);

  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [placeId, setPlaceId] = useState('');
  const [caption, setCaption] = useState('');
  const [uploading, setUploading] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const [mRes, pRes] = await Promise.all([api.media.list(), api.places.list({ limit: 100 })]);
      setMedia(mRes.data || []);
      setPlaces(pRes.data?.items || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFileChange = (selected) => {
    if (!selected) return;
    setFile(selected);
    setPreviewUrl(URL.createObjectURL(selected));
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.error('Please select a JPEG, PNG, or WEBP image.');
      return;
    }
    const fd = new FormData();
    fd.append('file', file);
    if (placeId) fd.append('place_id', placeId);
    if (caption.trim()) fd.append('caption', caption.trim());

    setUploading(true);
    try {
      const res = await api.media.upload(fd);
      setMedia((prev) => [res.data, ...prev]);
      setFile(null);
      setPreviewUrl('');
      setCaption('');
      toast.success('Image uploaded successfully!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.media.remove(deleteTarget.id);
      setMedia((prev) => prev.filter((m) => m.id !== deleteTarget.id));
      toast.success('Media file deleted.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleteTarget(null);
    }
  };

  const placeName = (id) => places.find((p) => p.id === id)?.name || 'Unlinked';

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-slate-900">Media Library (Multer)</h1>
        <p className="mt-1 text-sm text-slate-500">
          Upload place photos (JPEG, PNG, WEBP up to 5 MB) directly to Supabase Storage.
        </p>
      </div>

      {/* Upload Form */}
      <form
        onSubmit={handleUpload}
        className="grid gap-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs lg:grid-cols-12"
      >
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center transition hover:border-brand-500 hover:bg-brand-50/40 lg:col-span-5">
          {previewUrl ? (
            <img src={previewUrl} alt="Preview" className="max-h-44 rounded-xl object-cover shadow-sm" />
          ) : (
            <>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-100 text-brand-700">
                <UploadCloud className="h-6 w-6" />
              </div>
              <p className="mt-3 text-sm font-bold text-slate-800">Click to choose an image</p>
              <p className="mt-1 text-xs text-slate-500">JPEG, PNG or WEBP · max 5 MB</p>
            </>
          )}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => handleFileChange(e.target.files?.[0])}
          />
        </label>

        <div className="flex flex-col justify-center space-y-4 lg:col-span-7">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Link to Place (optional)</label>
            <select
              value={placeId}
              onChange={(e) => setPlaceId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-brand-600"
            >
              <option value="">No linked place</option>
              {places.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Caption</label>
            <input
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="e.g., Storefront view near main entrance"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-brand-600"
            />
          </div>
          <div className="flex items-center justify-between pt-1">
            <span className="truncate text-xs text-slate-500">{file ? file.name : 'No file selected'}</span>
            <button
              type="submit"
              disabled={uploading || !file}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-800 disabled:opacity-50"
            >
              <UploadCloud className="h-4 w-4" />
              {uploading ? 'Uploading…' : 'Upload Image'}
            </button>
          </div>
        </div>
      </form>

      {/* Gallery */}
      {loading ? (
        <LoadingState label="Loading media library…" />
      ) : media.length === 0 ? (
        <EmptyState
          icon={ImageIcon}
          title="No uploaded images yet"
          description="Upload photos above and they will appear automatically as thumbnails in the Local Guide."
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {media.map((item) => (
            <div key={item.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
              <div className="relative h-40 bg-slate-100">
                <img
                  src={resolveMediaUrl(item.public_url)}
                  alt={item.caption || item.original_name}
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setDeleteTarget(item)}
                  className="absolute top-2.5 right-2.5 rounded-full bg-white/90 p-2 text-rose-600 shadow-sm hover:bg-rose-600 hover:text-white"
                  title="Delete image"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="p-4">
                <p className="truncate text-sm font-bold text-slate-900">{item.caption || item.original_name}</p>
                <p className="mt-1 truncate text-xs text-brand-700">{placeName(item.place_id)}</p>
                <p className="mt-1 text-[11px] text-slate-400">
                  {Math.max(1, Math.round((item.size_bytes || 0) / 1024))} KB · {item.mime_type}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete image?"
        message="This will remove the database metadata and delete the stored file."
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
