import mongoose from 'mongoose';

const blogSectionSchema = new mongoose.Schema(
  {
    heading: { type: String, required: true },
    body: { type: String, required: true },
  },
  { _id: false }
);

const blogPostSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    tag: { type: String, required: true, trim: true },
    authorName: { type: String, default: 'Crave Culture Editorial Team' },
    excerpt: { type: String, default: '' },
    sections: { type: [blogSectionSchema], default: [] },
    featuredImageUrl: { type: String, default: '' },
    isPublished: { type: Boolean, default: true },
    publishedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const BlogPost = mongoose.model('BlogPost', blogPostSchema);
