import user from '../../models/user.js';
import otp from '../../models/otp.js';
import bcrypt from 'bcryptjs';
import { sendEmail } from '../../services/sendEmailSetup.js';
import crypto from 'crypto';

export const sendOtp = async (req, res) => {
  try {
    const { email } = req.body;

    // Validate email
    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required',
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Check whether user already exists
    const existingUser = await user.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'User already exists',
      });
    }

    // Generate 6-digit OTP
    const generateOTP = crypto.randomInt(100000, 1000000).toString();

    // Hash OTP before saving
    const hashOTP = await bcrypt.hash(generateOTP, 10);

    // Save or update OTP
    await otp.findOneAndUpdate(
      {
        email: normalizedEmail,
      },
      {
        $set: {
          otpHash: hashOTP,
          attempts: 0,
          expiresAt: new Date(Date.now() + 5 * 60 * 1000),
          isVerified: false,
        },
      },
      {
        upsert: true,
        new: true,
      }
    );

    // Send verification email
    await sendEmail({
      to: normalizedEmail,

      subject: 'Your JobPilot Verification Code',

      text: `Your JobPilot verification code is ${generateOTP}. This code is valid for 5 minutes. Do not share this code with anyone.`,

      html: `
        <div style="margin:0;padding:40px 15px;background-color:#f4f6f9;font-family:Arial,Helvetica,sans-serif;">
          <div style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e8ebf0;">

            <div style="padding:28px 32px;border-bottom:1px solid #edf0f4;">
              <h1 style="margin:0;color:#111827;font-size:25px;font-weight:700;letter-spacing:-0.8px;">
                JobPilot<span style="color:#2563eb;">.</span>
              </h1>
            </div>

            <div style="padding:36px 32px;">
              <p style="margin:0 0 12px;color:#111827;font-size:22px;font-weight:700;">
                Verify your email address
              </p>

              <p style="margin:0 0 26px;color:#667085;font-size:14px;line-height:1.7;">
                Welcome to JobPilot! Use the verification code below to securely complete your account verification.
              </p>

              <div style="padding:22px;background:#f8faff;border:1px solid #e0e9ff;border-radius:10px;text-align:center;">
                <p style="margin:0 0 10px;color:#667085;font-size:12px;font-weight:600;letter-spacing:1.5px;">
                  YOUR VERIFICATION CODE
                </p>

                <h2 style="margin:0;color:#1d4ed8;font-size:34px;letter-spacing:9px;font-weight:700;">
                  ${generateOTP}
                </h2>
              </div>

              <p style="margin:24px 0 0;color:#475467;font-size:13px;line-height:1.7;">
                This code will expire in <strong>5 minutes</strong>. For your security, please do not share this code with anyone.
              </p>

              <p style="margin:24px 0 0;color:#667085;font-size:13px;line-height:1.7;">
                If you didn't request this verification code, you can safely ignore this email. No changes will be made to your account.
              </p>

              <p style="margin:30px 0 0;color:#344054;font-size:14px;line-height:1.6;">
                Best regards,<br/>
                <strong>The JobPilot Team</strong>
              </p>
            </div>

            <div style="padding:22px 32px;background:#f9fafb;border-top:1px solid #edf0f4;text-align:center;">
              <p style="margin:0;color:#98a2b3;font-size:11px;line-height:1.6;">
                © ${new Date().getFullYear()} JobPilot. All rights reserved.<br/>
                This is an automated email. Please do not reply.
              </p>
            </div>

          </div>
        </div>
      `,
    });

    return res.status(200).json({
      success: true,
      message: 'OTP sent successfully',
    });
  } catch (error) {
    console.error('Send OTP Error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to send OTP. Please try again.',
    });
  }
};
