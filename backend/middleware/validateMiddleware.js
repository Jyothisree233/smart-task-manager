const ApiError = require('../utils/apiError');

const validate = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body, {
    abortEarly: false,
    errors: { label: 'key' },
  });

  if (error) {
    const errorMessages = error.details.map((detail) => detail.message).join(', ');
    return next(new ApiError(400, errorMessages));
  }

  req.body = value;
  next();
};

module.exports = validate;
