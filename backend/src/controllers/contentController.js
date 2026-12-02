import { BlogPost } from '../models/BlogPost.js';
import { GalleryPhoto } from '../models/GalleryPhoto.js';
import { Testimonial } from '../models/Testimonial.js';
import { SiteSettings } from '../models/SiteSettings.js';
import { ContactMessage } from '../models/ContactMessage.js';
import { NewsletterSubscriber } from '../models/NewsletterSubscriber.js';
import { Order } from '../models/Order.js';
import { MenuItem } from '../models/MenuItem.js';

// Blog endpoints
export const getBlogs = async (_req, res, next) => {
  try {
    const posts = await BlogPost.find({ isPublished: true }).sort({ publishedAt: -1 });
    return res.json({ posts });
  } catch (err) {
    return next(err);
  }
};

export const getBlogBySlug = async (req, res, next) => {
  try {
    const post = await BlogPost.findOne({ slug: req.params.slug.toLowerCase(), isPublished: true });
    if (!post) {
      return res.status(404).json({ error: 'Article not found' });
    }
    return res.json({ post });
  } catch (err) {
    return next(err);
  }
};

// Gallery endpoints
export const getGallery = async (req, res, next) => {
  try {
    const { category } = req.query;
    const filter = { isActive: true };
    if (category && category !== 'All') {
      filter.category = category;
    }
    const photos = await GalleryPhoto.find(filter).sort({ displayOrder: 1 });
    return res.json({ photos });
  } catch (err) {
    return next(err);
  }
};

// Testimonials
export const getTestimonials = async (_req, res, next) => {
  try {
    const testimonials = await Testimonial.find({ isFeatured: true }).sort({ createdAt: 1 });
    return res.json({ testimonials });
  } catch (err) {
    return next(err);
  }
};

// Public & Admin Site Settings
export const getSettings = async (_req, res, next) => {
  try {
    let settings = await SiteSettings.findOne({ key: 'default' });
    if (!settings) {
      settings = await SiteSettings.create({ key: 'default' });
    }
    return res.json({ settings });
  } catch (err) {
    return next(err);
  }
};

export const updateSettings = async (req, res, next) => {
  try {
    const {
      locationAddress,
      openingHours,
      contactEmail,
      contactPhone,
      socialChannels,
      gstRatePercent,
    } = req.body;

    const updates = {};
    if (typeof locationAddress === 'string') updates.locationAddress = locationAddress.trim();
    if (typeof openingHours === 'string') updates.openingHours = openingHours.trim();
    if (typeof contactEmail === 'string') updates.contactEmail = contactEmail.trim();
    if (typeof contactPhone === 'string') updates.contactPhone = contactPhone.trim();
    if (typeof socialChannels === 'string') updates.socialChannels = socialChannels.trim();
    if (gstRatePercent !== undefined && Number(gstRatePercent) >= 0) {
      updates.gstRatePercent = Number(gstRatePercent);
    }

    const settings = await SiteSettings.findOneAndUpdate({ key: 'default' }, updates, {
      new: true,
      upsert: true,
    });
    return res.json({ settings });
  } catch (err) {
    return next(err);
  }
};

// Contact Form
export const submitContact = async (req, res, next) => {
  try {
    const { name, email, phone, subject, message } = req.body;
    if (!name || !String(name).trim()) {
      return res.status(400).json({ error: 'Full name is required' });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address' });
    }
    if (!phone || !/^\d{10}$/.test(String(phone).trim())) {
      return res.status(400).json({ error: 'Please enter a valid 10-digit phone number' });
    }
    if (!subject || !String(subject).trim()) {
      return res.status(400).json({ error: 'Subject is required' });
    }
    if (!message || String(message).trim().length < 10) {
      return res.status(400).json({ error: 'Message must be at least 10 characters' });
    }

    const inquiry = await ContactMessage.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: String(phone).trim(),
      subject: subject.trim(),
      message: message.trim(),
    });

    return res.status(201).json({
      message: 'Thank you for reaching out! Our café team has received your inquiry and will reply shortly.',
      inquiry,
    });
  } catch (err) {
    return next(err);
  }
};

export const getContactMessages = async (_req, res, next) => {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 });
    return res.json({ messages });
  } catch (err) {
    return next(err);
  }
};

export const updateContactStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['new', 'reviewed', 'resolved'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    const inquiry = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!inquiry) {
      return res.status(404).json({ error: 'Inquiry not found' });
    }
    return res.json({ inquiry });
  } catch (err) {
    return next(err);
  }
};

// Newsletter
export const subscribeNewsletter = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    const normalized = email.trim().toLowerCase();
    const existing = await NewsletterSubscriber.findOne({ email: normalized });
    if (existing) {
      return res.json({
        message: 'You are already subscribed to the Crave Culture Table!',
        alreadySubscribed: true,
      });
    }

    await NewsletterSubscriber.create({ email: normalized });
    return res.status(201).json({
      message: 'Subscribed! Welcome to the Crave Culture Table.',
      alreadySubscribed: false,
    });
  } catch (err) {
    return next(err);
  }
};

export const getNewsletterSubscribers = async (_req, res, next) => {
  try {
    const subscribers = await NewsletterSubscriber.find().sort({ createdAt: -1 });
    return res.json({ subscribers });
  } catch (err) {
    return next(err);
  }
};

// Admin Overview KPIs
export const getAdminOverview = async (_req, res, next) => {
  try {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [
      totalOrders,
      todayOrders,
      revenueAgg,
      activeDishes,
      openInquiries,
      totalSubscribers,
      recentOrders,
    ] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ createdAt: { $gte: startOfToday } }),
      Order.aggregate([
        { $match: { orderStatus: { $ne: 'cancelled' } } },
        { $group: { _id: null, total: { $sum: '$grandTotalInr' } } },
      ]),
      MenuItem.countDocuments({ isAvailable: true }),
      ContactMessage.countDocuments({ status: { $in: ['new', 'reviewed'] } }),
      NewsletterSubscriber.countDocuments(),
      Order.find().sort({ createdAt: -1 }).limit(10),
    ]);

    const grossRevenue = revenueAgg[0]?.total || 0;

    return res.json({
      kpis: {
        todayOrders: todayOrders || totalOrders,
        totalOrders,
        grossRevenue,
        activeDishes,
        openInquiries,
        totalSubscribers,
      },
      recentOrders,
    });
  } catch (err) {
    return next(err);
  }
};
