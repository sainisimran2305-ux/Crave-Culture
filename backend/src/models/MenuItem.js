import mongoose from 'mongoose';

const menuItemSchema = new mongoose.Schema(
  {
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuCategory', required: true },
    categoryName: { type: String, required: true, trim: true },
    categorySlug: { type: String, required: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, default: '' },
    priceInr: { type: Number, required: true, min: 0 },
    isVeg: { type: Boolean, default: true },
    isPopular: { type: Boolean, default: false },
    isAvailable: { type: Boolean, default: true },
    imageUrl: { type: String, default: '' },
    customisationOptions: { type: [String], default: ['Standard'] },
  },
  { timestamps: true }
);

menuItemSchema.index({ categorySlug: 1, isAvailable: 1 });

export const MenuItem = mongoose.model('MenuItem', menuItemSchema);
