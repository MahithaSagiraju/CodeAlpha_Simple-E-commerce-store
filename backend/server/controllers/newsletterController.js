import Newsletter from '../models/Newsletter.js';

export const subscribe = async (req, res) => {
  const { email } = req.body;
  const exists = await Newsletter.findOne({ email });
  if (exists) {
    return res.status(400).json({ success: false, message: 'Already subscribed' });
  }
  await Newsletter.create({ email });
  res.status(201).json({ success: true, message: 'Subscribed successfully' });
};
