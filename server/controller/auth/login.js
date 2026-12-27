import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import user from "../../models/user.js";

export const Login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "bad request",
      });
    }

    //existing emial
    const checkEmail = await user.findOne({
      email: email,
    });

    if (!checkEmail) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const comparePassword = await bcrypt.compare(password, checkEmail.password);

    if (!comparePassword) {
      return res.status(400).json({
        success: false,
        message: "password is invalid",
      });
    }

    const token = jwt.sign(
      {
        email: checkEmail.email,
        name: checkEmail.username,
        userId: checkEmail._id,
      },
      process.env.JWTKEY,
      {
        expiresIn: "7d",
      },
    );

    res.cookie("token", token, {
      httpOnly: true,
      secure: false, // localhost development
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: "/",
    });

    return res.status(200).json({
      success: true,
      message: "login successfuly done",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "internal server error",
    });
  }
};
