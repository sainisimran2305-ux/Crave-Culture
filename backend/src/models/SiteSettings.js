import mongoose from 'mongoose';

const siteSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'default', unique: true },
    cafeName: { type: String, default: 'Crave Culture' },
    tagline: { type: String, default: 'Café & Kitchen' },
    locationAddress: { type: String, default: '14, Indiranagar 100 Feet Road, Bengaluru 560038' },
    openingHours: { type: String, default: '9:00 AM – 11:00 PM Daily' },
    contactEmail: { type: String, default: 'hello@craveculture.in' },
    contactPhone: { type: String, default: '+91 80 4123 7890' },
    socialChannels: { type: String, default: 'Instagram • Facebook • X' },
    gstRatePercent: { type: Number, default: 5 },
  },
  { timestamps: true }
);

export const SiteSettings = mongoose.model('SiteSettings', siteSettingsSchema);
