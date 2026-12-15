const jwt = require('jsonwebtoken');

const authenticateToken = (request, response, next) => {
  let jwtToken;
  const authHeader = request.headers['authorization'];

  if (authHeader !== undefined && authHeader.startsWith('Bearer ')) {
    jwtToken = authHeader.split(' ')[1];
  }

  if (jwtToken === undefined || jwtToken === '') {
    response.status(401);
    response.send('Invalid JWT Token');
  } else {
    jwt.verify(jwtToken, process.env.JWT_SECRET, (error, payload) => {
      if (error) {
        response.status(401);
        response.send('Invalid JWT Token');
      } else {
        userId: payload.userId,
          request.user = {
            role: payload.role
          };
        next();
      }
    });
  }
};

module.exports = authenticateToken;
