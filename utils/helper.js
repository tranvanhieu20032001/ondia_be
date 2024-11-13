const validator = require("validator");
const bcrypt = require("bcryptjs");

const isPasswordStrong = (password) => {
  const isValidLength = password.length >= 8;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

  return (
    isValidLength && hasUpperCase && hasLowerCase && hasNumber && hasSpecialChar
  );
};

module.exports = {
  isPasswordStrong,
};
