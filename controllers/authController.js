const User = require("../models/userModel");
const { StatusCodes } = require("http-status-codes");
const CustomError = require("../errors");
const { createTokenUser, attachCookiesToResponse, createJWT } = require("../utils");
const {isPasswordStrong} = require("../utils/helper")

const register = async (req, res) => {
  const { name, email, password } = req.body;

  if (await User.findOne({ email })) {
    throw new CustomError.BadRequestError("Email already exists");
  }
  if (!isPasswordStrong(password)) {
    throw new CustomError.BadRequestError(
      "Password must be at least 8 characters long, contain uppercase, lowercase, number, and special character"
    );
  }

  const role = (await User.countDocuments({})) === 0 ? "admin" : "user";
  const user = await User.create({ name, email, password, role });

  const tokenUser = createTokenUser(user);
  attachCookiesToResponse({ res, user: tokenUser });

  res.status(StatusCodes.CREATED).json({ user: tokenUser });
};

const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new CustomError.BadRequestError("Please provide email and password");
  }

  const user = await User.findOne({ email });
  if (!user || !(await user.comparePassword(password))) {
    throw new CustomError.UnauthenticatedError("Invalid Credentials");
  }

  const tokenUser = createTokenUser(user);
  const {accessToken,refreshToken} = attachCookiesToResponse({ res, user: tokenUser });

  res.status(StatusCodes.OK).json({ user: tokenUser, msg: "Login successful!",accessToken: accessToken, refreshToken:refreshToken});
};

const logout = async (req, res) => {
  res.cookie("token", "", { httpOnly: true, expires: new Date(0), signed: true });
  res.cookie("refreshToken", "", { httpOnly: true, expires: new Date(0), signed: true });
  res.status(StatusCodes.OK).json({ msg: "User logged out!" });
};

const refreshToken = async (req, res) => {
  const refreshToken = req.signedCookies.refreshToken;

  if (!refreshToken) {
    throw new CustomError.UnauthenticatedError("Authentication invalid");
  }

  try {
    const payload = isTokenValid({ token: refreshToken });
    const user = { name: payload.name, userId: payload.userId, role: payload.role };
    attachCookiesToResponse({ res, user });
    res.status(StatusCodes.OK).json({ user });
  } catch (error) {
    throw new CustomError.UnauthenticatedError("Authentication invalid");
  }
};

module.exports = { register, login, logout, refreshToken };
