import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from './models/User.js';
import Product from './models/Product.js';
import Coupon from './models/Coupon.js';

dotenv.config();

const products = [
  {
    title: 'Wireless Noise Cancelling Headphones',
    description: 'Premium over-ear headphones with 40hr battery, active noise cancellation, and studio-quality sound.',
    price: 12999,
    discountPrice: 9999,
    category: 'Electronics',
    brand: 'SoundMax',
    images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600'],
    stock: 50,
    ratings: 4.5,
    numReviews: 128,
    featured: true,
    trending: true,
  },
  {
    title: 'Smart Watch Pro Series 8',
    description: 'Advanced fitness tracking, AMOLED display, GPS, and 7-day battery life.',
    price: 24999,
    discountPrice: 19999,
    category: 'Electronics',
    brand: 'TechWear',
    images: ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600'],
    stock: 35,
    ratings: 4.7,
    numReviews: 256,
    featured: true,
    trending: true,
  },
  {
    title: 'Ultra Slim Laptop 15.6"',
    description: 'Intel i7, 16GB RAM, 512GB SSD, lightweight aluminum body for professionals.',
    price: 89999,
    discountPrice: 74999,
    category: 'Electronics',
    brand: 'NovaBook',
    images: ['https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600'],
    stock: 20,
    ratings: 4.6,
    numReviews: 89,
    featured: true,
    trending: false,
  },
  {
    title: 'Men Classic Fit Denim Jacket',
    description: 'Timeless denim jacket with premium cotton blend, perfect for all seasons.',
    price: 3999,
    discountPrice: 2999,
    category: 'Fashion',
    brand: 'UrbanStyle',
    images: ['https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=600'],
    stock: 100,
    ratings: 4.3,
    numReviews: 67,
    featured: false,
    trending: true,
  },
  {
    title: 'Women Running Shoes AirFlow',
    description: 'Lightweight breathable mesh, cushioned sole, ideal for daily runs and gym.',
    price: 5499,
    discountPrice: 4299,
    category: 'Fashion',
    brand: 'StrideX',
    images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600'],
    stock: 80,
    ratings: 4.8,
    numReviews: 312,
    featured: true,
    trending: true,
  },
  {
    title: 'Organic Skincare Gift Set',
    description: 'Complete 5-piece skincare set with natural ingredients for glowing skin.',
    price: 2999,
    discountPrice: 2199,
    category: 'Beauty',
    brand: 'GlowNature',
    images: ['https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=600'],
    stock: 60,
    ratings: 4.4,
    numReviews: 145,
    featured: false,
    trending: true,
  },
  {
    title: 'Stainless Steel Cookware Set 12pc',
    description: 'Professional grade cookware with even heat distribution and dishwasher safe.',
    price: 8999,
    discountPrice: 6999,
    category: 'Home',
    brand: 'ChefPro',
    images: ['https://images.unsplash.com/photo-1556911220-bff31c812dba?w=600'],
    stock: 40,
    ratings: 4.5,
    numReviews: 78,
    featured: true,
    trending: false,
  },
  {
    title: 'Yoga Mat Premium Non-Slip',
    description: 'Eco-friendly TPE material, 6mm thickness, includes carrying strap.',
    price: 1999,
    discountPrice: 1499,
    category: 'Sports',
    brand: 'ZenFit',
    images: ['https://images.unsplash.com/photo-1601925260368-ae2f83b8a404?w=600'],
    stock: 120,
    ratings: 4.6,
    numReviews: 203,
    featured: false,
    trending: true,
  },
  {
    title: 'Bluetooth Portable Speaker',
    description: '360° surround sound, IPX7 waterproof, 24-hour playtime.',
    price: 4499,
    discountPrice: 3499,
    category: 'Electronics',
    brand: 'BassBox',
    images: ['https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600'],
    stock: 75,
    ratings: 4.2,
    numReviews: 156,
    featured: false,
    trending: true,
  },
  {
    title: 'Leather Crossbody Handbag',
    description: 'Genuine leather handbag with adjustable strap and multiple compartments.',
    price: 5999,
    discountPrice: 4499,
    category: 'Fashion',
    brand: 'LuxeLane',
    images: ['https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600'],
    stock: 45,
    ratings: 4.7,
    numReviews: 92,
    featured: true,
    trending: false,
  },
  {
    title: 'Robot Vacuum Cleaner Smart',
    description: 'AI navigation, app control, auto-empty base, works on all floor types.',
    price: 34999,
    discountPrice: 27999,
    category: 'Home',
    brand: 'CleanBot',
    images: ['https://images.unsplash.com/photo-1558317374-067fb5f30001?w=600'],
    stock: 25,
    ratings: 4.5,
    numReviews: 64,
    featured: true,
    trending: true,
  },
  {
    title: 'Gaming Mechanical Keyboard RGB',
    description: 'Cherry MX switches, per-key RGB, aluminum frame, wrist rest included.',
    price: 7999,
    discountPrice: 6499,
    category: 'Electronics',
    brand: 'GameForce',
    images: ['https://images.unsplash.com/photo-1511467598817-7a9e3e4e0a2a?w=600'],
    stock: 55,
    ratings: 4.8,
    numReviews: 187,
    featured: false,
    trending: true,
  },
];

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  await User.deleteMany({});
  await Product.deleteMany({});
  await Coupon.deleteMany({});

  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@shopverse.com',
    phone: '9876543210',
    password: 'Admin@12345',
    role: 'admin',
  });

  await User.create({
    name: 'Demo User',
    email: 'user@shopverse.com',
    phone: '9876543211',
    password: 'User@12345',
    role: 'user',
  });

  await Product.insertMany(products);

  await Coupon.create([
    { code: 'WELCOME10', discountPercent: 10, minOrderAmount: 500, maxUses: 1000 },
    { code: 'SAVE20', discountPercent: 20, minOrderAmount: 2000, maxUses: 500 },
    { code: 'FLAT15', discountPercent: 15, minOrderAmount: 1000, maxUses: 300 },
  ]);

  console.log('Seed completed!');
  console.log('Admin: admin@shopverse.com / Admin@12345');
  console.log('User: user@shopverse.com / User@12345');
  process.exit(0);
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
