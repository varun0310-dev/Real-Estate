const checkRole = (roles) => {
    return (req, res, next) => {
        const userType = req.user?.userType;
        const role = req.user?.role;
        const isPermitted = roles.includes(userType) || roles.includes(role);
        if (!isPermitted) {
            return res.status(403).json({ message: 'Access denied: role not permitted' });
        }
        next();
    };
};

module.exports = checkRole;