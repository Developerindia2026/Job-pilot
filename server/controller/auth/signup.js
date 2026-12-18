import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import user from '../../models/user.js';
export const signup = async (req, res) => {
  try {
    const { username, email, password, phone } = req.body;

    if (!username || !email || !password || !phone) {
      return res.status(400).json({
        message: 'All fields are required',
      });
    }

    const ExistingEmail = await user.findOne({ email });

    if (ExistingEmail) {
      return res.status(409).json({
        message: 'existing email is alreaedy exist',
      });
    }

    const hashPassword = await bcrypt.hash(password, 10);

    const addUser = await user.create({
      username: username,
      email: email,
      password: hashPassword,
      phone: phone,
    });

    const token = await jwt.sign(
      {
        id: addUser._id,
        email: addUser.email,
        name: addUser.username,
      },
      process.env.JWTKEY,
      {
        expiresIn: '7d',
      }
    );

    res.cookie('token', token, {
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      success: true,
      message: 'sussfully logined',
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: 'controller not working at signup',
    });
  }
};
