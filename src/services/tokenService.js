const jwt = require('jsonwebtoken');
const { tokenTypes } = require('../config/tokens');
const config = require('../config/config');

const generateAuthTokens = async (user) => {

  const accessToken = jwt.sign(
    { sub: user.id, type: tokenTypes.ACCESS },
    config.jwt.secret,
    { expiresIn: '2d' }
  );
    const refresh = jwt.sign(
    { sub: user.id },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: "7d" }
  );
  return { access: accessToken, refresh };
};
module.exports = {
  generateAuthTokens,
};