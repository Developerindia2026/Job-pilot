import OTP from '../../models/otp.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export const verifyOTP = async (req, res) => {
  try {
    const { email, enterOTP } = req.body;

    // Validate input
    if (!email || !enterOTP) {
      return res.status(400).json({
        success: false,
        message: 'Email and OTP are required',
      });
    }

    if (!/^\d{6}$/.test(String(enterOTP))) {
      return res.status(400).json({
        success: false,
        message: 'Enter a valid 6-digit OTP',
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existingOTP = await OTP.findOne({
      email: normalizedEmail,
    });

    if (!existingOTP) {
      return res.status(404).json({
        success: false,
        message: 'OTP not found. Please request a new OTP.',
      });
    }

    // Check whether OTP is already verified
    if (existingOTP.isVerified) {
      return res.status(400).json({
        success: false,
        message: 'OTP is already verified',
      });
    }

    // Check OTP expiry
    if (existingOTP.expiresAt < new Date()) {
      return res.status(400).json({
        success: false,
        message: 'OTP expired. Request a new OTP.',
      });
    }

    // Check maximum attempts
    if (existingOTP.attempts >= 5) {
      return res.status(429).json({
        success: false,
        message: 'Maximum attempts exceeded',
      });
    }

    // Compare entered OTP with stored hash
    const isMatch = await bcrypt.compare(String(enterOTP), existingOTP.otpHash);

    if (!isMatch) {
      await OTP.findOneAndUpdate(
        {
          _id: existingOTP._id,
          attempts: { $lt: 5 },
        },
        {
          $inc: { attempts: 1 },
        }
      );

      return res.status(400).json({
        success: false,
        message: 'Invalid OTP',
      });
    }

    // Mark OTP as verified
    existingOTP.isVerified = true;
    await existingOTP.save();

    // Generate temporary signup token
    const signupToken = jwt.sign(
      {
        email: normalizedEmail,
        purpose: 'signup',
      },
      process.env.TOKENKEYFOROTP,
      {
        expiresIn: '10m',
      }
    );

    return res.status(200).json({
      success: true,
      message: 'OTP verified successfully',
      signupToken,
    });
  } catch (error) {
    console.error('OTP Verification Error:', error);

    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};
