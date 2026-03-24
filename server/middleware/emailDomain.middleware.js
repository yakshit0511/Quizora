// Domain check disabled - all emails allowed
const checkEmailDomain = (req, res, next) => {
    next();
};

module.exports = { checkEmailDomain };
