const User = require("../models/userModel")
const { StatusCodes } = require("http-status-codes");
const CustomError = require("../errors")
const { createTokenUser, attachCookiesToResponse, createJWT } = require("../utils")
const jwt = require("jsonwebtoken")


// Register User
const register = async (req, res) => {
  const { name, email, password } = req.body
  const emailAlreadyExists = await User.findOne({ email })
  if (emailAlreadyExists) {
    throw new CustomError.BadRequestError("Email already exists")
  }
  S
  const isFirstAccount = (await User.countDocuments({})) === 0
  const role = isFirstAccount ? "admin" : "user"
  const user = await User.create({ name, email, password, role })
  
  // Create token user
  const tokenUser = createTokenUser(user)
  const token = createJWT({ payload: tokenUser }) // tạo token trực tiếp
  
  attachCookiesToResponse({ res, user: tokenUser })
  
  res.status(StatusCodes.CREATED).json({ user: tokenUser, token })
}

// Login User
const login = async (req, res) => {
  const { email, password } = req.body
  if (!email || !password) {
    throw new CustomError.BadRequestError("Please provide email and password")
  }
  
  const user = await User.findOne({ email })
  if (!user) {
    throw CustomError.UnauthorizedError("No user found")
  }
  
  const isPasswordCorrect = await user.comparePassword(password)
  if (!isPasswordCorrect) {
    throw new CustomError.UnauthenticatedError("Invalid Credentials")
  }
  
  const tokenUser = createTokenUser(user)
  const token = createJWT({ payload: tokenUser })
  
  attachCookiesToResponse({ res, user: tokenUser })
  
  res.status(StatusCodes.OK).json({ user: tokenUser, token, msg: "Login successful!" })
}

// Logout User
const logout = async (req, res) => {
  res.cookie("token", null, {
    httpOnly: true,
    expires: new Date(Date.now()),
  })
  //   res.send() ==== this is for production
  res.status(StatusCodes.OK).json({ msg: "user logged out!" }) // this is for testing during development
}

module.exports = {
  register,
  login,
  logout,
}
