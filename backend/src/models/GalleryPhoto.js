import mongoose from 'mongoose';

const galleryPhotoSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    category: { type: String, enum: ['Food', 'Beverages', 'Interiors'], required: true },
    imageUrl: { type: String, required: true },
    displayOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const GalleryPhoto = mongoose.model('GalleryPhoto', galleryPhotoSchema);
