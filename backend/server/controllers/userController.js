import User from '../models/User.js';

export const getAddresses = async (req, res) => {
  const user = await User.findById(req.user._id);
  res.json({ success: true, data: user.addresses });
};

export const addAddress = async (req, res) => {
  const user = await User.findById(req.user._id);
  if (req.body.isDefault) {
    user.addresses.forEach((a) => (a.isDefault = false));
  }
  user.addresses.push(req.body);
  await user.save();
  res.status(201).json({ success: true, data: user.addresses });
};

export const updateAddress = async (req, res) => {
  const user = await User.findById(req.user._id);
  const address = user.addresses.id(req.params.id);
  if (!address) return res.status(404).json({ success: false, message: 'Address not found' });

  Object.assign(address, req.body);
  if (req.body.isDefault) {
    user.addresses.forEach((a) => {
      if (a._id.toString() !== req.params.id) a.isDefault = false;
    });
  }
  await user.save();
  res.json({ success: true, data: user.addresses });
};

export const deleteAddress = async (req, res) => {
  const user = await User.findById(req.user._id);
  user.addresses = user.addresses.filter((a) => a._id.toString() !== req.params.id);
  await user.save();
  res.json({ success: true, data: user.addresses });
};

export const getRecentlyViewed = async (req, res) => {
  const user = await User.findById(req.user._id).populate('recentlyViewed');
  res.json({ success: true, data: user.recentlyViewed || [] });
};
