import Product from '../models/Product.js';
import User from '../models/User.js';
import { getImageUrl, uploadToCloudinary } from '../middleware/uploadMiddleware.js';
import fs from 'fs';

export const getProducts = async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 12;
  const skip = (page - 1) * limit;

  const query = {};

  if (req.query.category) query.category = req.query.category;
  if (req.query.brand) query.brand = req.query.brand;
  if (req.query.featured === 'true') query.featured = true;
  if (req.query.trending === 'true') query.trending = true;

  if (req.query.search) {
    query.$text = { $search: req.query.search };
  }

  if (req.query.minPrice || req.query.maxPrice) {
    query.price = {};
    if (req.query.minPrice) query.price.$gte = Number(req.query.minPrice);
    if (req.query.maxPrice) query.price.$lte = Number(req.query.maxPrice);
  }

  let sort = { createdAt: -1 };
  switch (req.query.sort) {
    case 'price-asc': sort = { price: 1 }; break;
    case 'price-desc': sort = { price: -1 }; break;
    case 'rating': sort = { ratings: -1 }; break;
    case 'name': sort = { title: 1 }; break;
    default: break;
  }

  const total = await Product.countDocuments(query);
  const products = await Product.find(query).sort(sort).skip(skip).limit(limit);

  res.json({
    success: true,
    data: products,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
};

export const getProductById = async (req, res) => {
  const product = await Product.findById(req.params.id).populate('reviews.user', 'name avatar');
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

  if (req.user) {
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { recentlyViewed: product._id },
    });
    await User.findByIdAndUpdate(req.user._id, {
      $push: { recentlyViewed: { $each: [product._id], $position: 0, $slice: 10 } },
    });
  }

  res.json({ success: true, data: product });
};

export const createProduct = async (req, res) => {
  const images = [];
  if (req.files?.length) {
    for (const file of req.files) {
      let url = getImageUrl(file.filename, req);
      const cloudUrl = await uploadToCloudinary(file.path);
      if (cloudUrl) {
        url = cloudUrl;
        fs.unlinkSync(file.path);
      }
      images.push(url);
    }
  }

  const product = await Product.create({
    ...req.body,
    price: Number(req.body.price),
    discountPrice: req.body.discountPrice ? Number(req.body.discountPrice) : undefined,
    stock: Number(req.body.stock),
    featured: req.body.featured === 'true',
    trending: req.body.trending === 'true',
    images,
  });

  res.status(201).json({ success: true, data: product });
};

export const updateProduct = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

  const images = [...(product.images || [])];
  if (req.files?.length) {
    for (const file of req.files) {
      let url = getImageUrl(file.filename, req);
      const cloudUrl = await uploadToCloudinary(file.path);
      if (cloudUrl) {
        url = cloudUrl;
        fs.unlinkSync(file.path);
      }
      images.push(url);
    }
  }

  Object.assign(product, {
    title: req.body.title ?? product.title,
    description: req.body.description ?? product.description,
    price: req.body.price !== undefined ? Number(req.body.price) : product.price,
    discountPrice: req.body.discountPrice !== undefined ? Number(req.body.discountPrice) : product.discountPrice,
    category: req.body.category ?? product.category,
    brand: req.body.brand ?? product.brand,
    stock: req.body.stock !== undefined ? Number(req.body.stock) : product.stock,
    featured: req.body.featured !== undefined ? req.body.featured === 'true' : product.featured,
    trending: req.body.trending !== undefined ? req.body.trending === 'true' : product.trending,
    images,
  });

  const updated = await product.save();
  res.json({ success: true, data: updated });
};

export const deleteProduct = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
  await product.deleteOne();
  res.json({ success: true, message: 'Product removed' });
};

export const getCategories = async (req, res) => {
  const categories = await Product.distinct('category');
  const brands = await Product.distinct('brand');
  res.json({ success: true, data: { categories, brands } });
};

export const searchSuggestions = async (req, res) => {
  const q = req.query.q || '';
  if (!q) return res.json({ success: true, data: [] });

  const products = await Product.find({
    $or: [
      { title: { $regex: q, $options: 'i' } },
      { brand: { $regex: q, $options: 'i' } },
    ],
  })
    .select('title brand images price discountPrice')
    .limit(8);

  res.json({ success: true, data: products });
};

export const getSimilarProducts = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

  const similar = await Product.find({
    category: product.category,
    _id: { $ne: product._id },
  }).limit(8);

  res.json({ success: true, data: similar });
};
