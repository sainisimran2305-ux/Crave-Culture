import { MenuCategory } from '../models/MenuCategory.js';
import { MenuItem } from '../models/MenuItem.js';

const slugify = (str) =>
  String(str)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export const getMenu = async (req, res, next) => {
  try {
    const { category, popular, includeUnavailable } = req.query;
    const categories = await MenuCategory.find({ isActive: true }).sort({ displayOrder: 1 });

    const filter = {};
    if (includeUnavailable !== 'true') {
      filter.isAvailable = true;
    }
    if (category && category !== 'All') {
      filter.$or = [{ categoryName: category }, { categorySlug: slugify(category) }];
    }
    if (popular === 'true') {
      filter.isPopular = true;
    }

    const items = await MenuItem.find(filter).sort({ createdAt: 1 });

    return res.json({
      categories,
      items,
      total: items.length,
    });
  } catch (err) {
    return next(err);
  }
};

export const getCuisineBySlug = async (req, res, next) => {
  try {
    const slug = slugify(req.params.slug);
    const categories = await MenuCategory.find({ isActive: true }).sort({ displayOrder: 1 });
    const category = categories.find((c) => c.slug === slug);

    if (!category) {
      return res.status(404).json({ error: 'Cuisine kitchen not found' });
    }

    const items = await MenuItem.find({ categorySlug: category.slug, isAvailable: true }).sort({
      isPopular: -1,
      name: 1,
    });

    const related = categories.filter((c) => c.slug !== category.slug).slice(0, 3);

    return res.json({
      category,
      items,
      related,
    });
  } catch (err) {
    return next(err);
  }
};

export const createMenuItem = async (req, res, next) => {
  try {
    const {
      name,
      categoryName,
      description = '',
      priceInr,
      isVeg = true,
      isPopular = false,
      isAvailable = true,
      imageUrl = '',
      customisationOptions = ['Standard'],
    } = req.body;

    if (!name || !categoryName || priceInr === undefined || Number(priceInr) < 0) {
      return res.status(400).json({ error: 'Dish name, category, and a valid INR price are required' });
    }

    const catSlug = slugify(categoryName);
    const categoryDoc = await MenuCategory.findOne({ slug: catSlug });
    if (!categoryDoc) {
      return res.status(400).json({ error: `Unknown category: ${categoryName}` });
    }

    const baseSlug = slugify(name);
    const existingSlug = await MenuItem.findOne({ slug: baseSlug });
    const uniqueSlug = existingSlug ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const optionsArray = Array.isArray(customisationOptions)
      ? customisationOptions.map((s) => String(s).trim()).filter(Boolean)
      : String(customisationOptions)
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

    const item = await MenuItem.create({
      category: categoryDoc._id,
      categoryName: categoryDoc.name,
      categorySlug: categoryDoc.slug,
      name: name.trim(),
      slug: uniqueSlug,
      description: description.trim(),
      priceInr: Number(priceInr),
      isVeg: Boolean(isVeg),
      isPopular: Boolean(isPopular),
      isAvailable: Boolean(isAvailable),
      imageUrl: imageUrl.trim() || categoryDoc.bannerImageUrl,
      customisationOptions: optionsArray.length > 0 ? optionsArray : ['Standard'],
    });

    return res.status(201).json({ item });
  } catch (err) {
    return next(err);
  }
};

export const updateMenuItem = async (req, res, next) => {
  try {
    const { id } = req.params;
    const item = await MenuItem.findById(id);
    if (!item) {
      return res.status(404).json({ error: 'Menu item not found' });
    }

    const {
      name,
      categoryName,
      description,
      priceInr,
      isVeg,
      isPopular,
      isAvailable,
      imageUrl,
      customisationOptions,
    } = req.body;

    if (categoryName) {
      const catDoc = await MenuCategory.findOne({ slug: slugify(categoryName) });
      if (!catDoc) {
        return res.status(400).json({ error: `Unknown category: ${categoryName}` });
      }
      item.category = catDoc._id;
      item.categoryName = catDoc.name;
      item.categorySlug = catDoc.slug;
    }

    if (typeof name === 'string' && name.trim()) item.name = name.trim();
    if (typeof description === 'string') item.description = description.trim();
    if (priceInr !== undefined && Number(priceInr) >= 0) item.priceInr = Number(priceInr);
    if (typeof isVeg === 'boolean') item.isVeg = isVeg;
    if (typeof isPopular === 'boolean') item.isPopular = isPopular;
    if (typeof isAvailable === 'boolean') item.isAvailable = isAvailable;
    if (typeof imageUrl === 'string' && imageUrl.trim()) item.imageUrl = imageUrl.trim();
    if (customisationOptions !== undefined) {
      const opts = Array.isArray(customisationOptions)
        ? customisationOptions.map((s) => String(s).trim()).filter(Boolean)
        : String(customisationOptions)
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
      if (opts.length > 0) item.customisationOptions = opts;
    }

    await item.save();
    return res.json({ item });
  } catch (err) {
    return next(err);
  }
};

export const deleteMenuItem = async (req, res, next) => {
  try {
    const { id } = req.params;
    const deleted = await MenuItem.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ error: 'Menu item not found' });
    }
    return res.json({ message: 'Menu item removed', id });
  } catch (err) {
    return next(err);
  }
};
