const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const nodemailer = require('nodemailer');
require('dotenv').config();

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

const signup = async (req, res) => {
  const { name, email, password } = req.body;
  console.log('SIGNUP CALLED:', email);

  try {
    const [existing] = await pool.query('SELECT * FROM Users WHERE Email = ?', [email]);
    if (existing.length > 0) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const [result] = await pool.query(
      'INSERT INTO Users (Name, Email, Password) VALUES (?, ?, ?)',
      [name, email, hashedPassword]
    );

    res.status(201).json({
      message: 'User registered successfully',
      userId: result.insertId
    });
  } catch (error) {
    console.error('ERROR IN SIGNUP:', error);
    res.status(500).json({ message: error.message });
  }
};

const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const [users] = await pool.query('SELECT * FROM Users WHERE Email = ?', [email]);
    if (users.length === 0) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const user = users[0];
    const isMatch = await bcrypt.compare(password, user.Password);

    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    res.json({
      message: 'Login successful',
      token: generateToken(user.UserID),
      user: {
        id: user.UserID,
        name: user.Name,
        email: user.Email,
        isVerified: user.IsVerified
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

const forgotPassword = async (req, res) => {
  const { email } = req.body;

  try {
    const [users] = await pool.query('SELECT * FROM Users WHERE Email = ?', [email]);
    if (users.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Generate 6-digit OTP
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();

    await pool.query('UPDATE Users SET OtpCode = ? WHERE Email = ?', [otpCode, email]);

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Your Password Reset OTP',
      text: `Your OTP code for password reset is: ${otpCode}. It is valid for a short time.`
    };

    await transporter.sendMail(mailOptions);

    res.json({ message: 'OTP sent to your email successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

const verifyOtp = async (req, res) => {
  const { email, otpCode } = req.body;

  try {
    const [users] = await pool.query('SELECT * FROM Users WHERE Email = ? AND OtpCode = ?', [email, otpCode]);
    if (users.length === 0) {
      return res.status(400).json({ message: 'Invalid OTP or Email' });
    }

    await pool.query('UPDATE Users SET IsVerified = true, OtpCode = NULL WHERE Email = ?', [email]);

    res.json({ message: 'User verified successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getDashboard = async (req, res) => {
  try {
    // req.user.id is populated by authMiddleware
    const [users] = await pool.query('SELECT UserID, Name, Email, IsVerified FROM Users WHERE UserID = ?', [req.user.id]);
    
    if (users.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      message: 'Welcome to the protected dashboard',
      user: users[0]
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

const resetPassword = async (req, res) => {
  const { email, newPassword, confirmPassword } = req.body;

  if (newPassword !== confirmPassword) {
    return res.status(400).json({ message: 'Passwords do not match' });
  }

  try {
    const [users] = await pool.query('SELECT * FROM Users WHERE Email = ? AND IsVerified = true', [email]);
    if (users.length === 0) {
      return res.status(400).json({ message: 'User not found or not verified' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    await pool.query('UPDATE Users SET Password = ? WHERE Email = ?', [hashedPassword, email]);

    res.json({ message: 'Password reset successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  signup,
  login,
  forgotPassword,
  verifyOtp,
  getDashboard,
  resetPassword
};
