const Donation = require('../models/Donation');

// @desc    Create new donation
// @route   POST /api/donation
// @access  Public
const createDonation = async (req, res) => {
  console.log('Donation request received:', {
    name: req.body?.name,
    email: req.body?.email,
    amount: req.body?.amount
  });

  try {
    const { name, email, amount } = req.body;

    // --- Basic presence check ---
    if (!name || !email || amount === undefined || amount === null || amount === '') {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and amount are required.'
      });
    }

    const parsedAmount = Number(amount);
    if (isNaN(parsedAmount) || parsedAmount < 1) {
      return res.status(400).json({
        success: false,
        message: 'Donation amount must be a number of at least 1.'
      });
    }

    // --- Persist ---
    const donation = await Donation.create({
      name: String(name).trim(),
      email: String(email).trim(),
      amount: parsedAmount
    });

    return res.status(201).json({
      success: true,
      data: donation,
      message: 'Donation recorded successfully.'
    });

  } catch (error) {
    // Full error details for the server logs
    console.error('createDonation error:', error.message);
    console.error('createDonation stack:', error.stack);

    // Mongoose validation errors → 400 with the model's own message
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message).join(', ');
      return res.status(400).json({
        success: false,
        message: messages
      });
    }

    // Everything else (DB down, network, etc.) → 500
    console.error('createDonation error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error. Please try again later.'
    });
  }
};

// @desc    Get all donations (newest first)
// @route   GET /api/donation
// @access  Public
const getDonations = async (req, res) => {
  try {
    const donations = await Donation.find({}).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: donations,
      message: 'Donations retrieved successfully.'
    });
  } catch (error) {
    console.error('getDonations error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error. Please try again later.'
    });
  }
};

module.exports = { createDonation, getDonations };
