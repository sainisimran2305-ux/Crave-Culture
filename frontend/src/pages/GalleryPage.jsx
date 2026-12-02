import { useEffect, useMemo, useState } from 'react';
import { apiFetch } from '../services/api';

const FILTERS = [
  { id: 'All', label: 'All Photos' },
  { id: 'Food', label: 'Food' },
  { id: 'Beverages', label: 'Beverages' },
  { id: 'Interiors', label: 'Café Interiors' },
];

export default function GalleryPage() {
  const [photos, setPhotos] = useState([]);
  const [activeCat, setActiveCat] = useState('All');
  const [lightboxPhoto, setLightboxPhoto] = useState(null);

  useEffect(() => {
    apiFetch('/gallery')
      .then((data) => setPhotos(data.photos || []))
      .catch((err) => console.error('Failed to load gallery:', err));
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setLightboxPhoto(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const filtered = useMemo(() => {
    if (activeCat === 'All') return photos;
    return photos.filter((p) => p.category === activeCat);
  }, [photos, activeCat]);

  return (
    <div className="max-w-7xl w-full mx-auto px-gutter-md lg:px-gutter-xl py-section flex flex-col gap-gutter-xl">
      <div className="flex flex-col gap-gutter-sm max-w-prose">
        <span className="font-label text-label-sm text-light-secondary">Inside Crave Culture</span>
        <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface">
          Food, Interiors &amp; Moments
        </h1>
        <p className="font-body text-body-lg text-light-on-surface-variant">
          Filter by category or tap any photograph to inspect it full screen.
        </p>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-gutter-sm">
        {FILTERS.map((f) => {
          const active = activeCat === f.id;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => setActiveCat(f.id)}
              className={
                active
                  ? 'h-11 px-gutter-lg rounded-full bg-light-primary text-light-on-primary font-label text-label-lg'
                  : 'h-11 px-gutter-lg rounded-full bg-light-surface-container border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-high transition-colors'
              }
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {/* Responsive Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
        {filtered.map((photo) => (
          <button
            key={photo._id || photo.title}
            type="button"
            onClick={() => setLightboxPhoto(photo)}
            className="group text-left rounded-lg overflow-hidden bg-light-surface-container border border-light-outline-variant hover:bg-light-surface-container-high transition-colors duration-state-change"
          >
            <img
              src={photo.imageUrl}
              alt={photo.title}
              className="w-full aspect-[4/3] object-cover transition-transform duration-state-change group-hover:scale-105"
              loading="lazy"
            />
            <div className="p-gutter-md flex items-center justify-between gap-gutter-sm">
              <span className="font-title text-title-md text-light-on-surface">{photo.title}</span>
              <span className="font-label text-label-sm text-light-secondary">{photo.category}</span>
            </div>
          </button>
        ))}
      </div>

      {/* Lightbox Modal */}
      {lightboxPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Image Lightbox"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxPhoto(null);
          }}
          className="fixed inset-0 z-50 bg-light-on-surface/80 flex items-center justify-center p-gutter-md"
        >
          <div className="max-w-4xl w-full bg-light-surface rounded-xl overflow-hidden border border-light-outline-variant">
            <div className="flex items-center justify-between px-gutter-lg py-gutter-md border-b border-light-outline-variant">
              <p className="font-title text-title-md text-light-on-surface">
                {lightboxPhoto.title}
              </p>
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                aria-label="Close lightbox"
                className="w-10 h-10 rounded-full bg-light-surface-container flex items-center justify-center hover:bg-light-surface-container-high"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <img
              src={lightboxPhoto.imageUrl}
              alt={lightboxPhoto.title}
              className="w-full max-h-[75vh] object-contain bg-light-surface-container-low"
            />
          </div>
        </div>
      )}
    </div>
  );
}
