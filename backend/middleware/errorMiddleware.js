// ======================================================
// NOT FOUND MIDDLEWARE
// ======================================================

const notFound = (req, res, next) => {

    const error = new Error(
        `Route Not Found - ${req.originalUrl}`
    );

    res.status(404);

    next(error);

};

// ======================================================
// GLOBAL ERROR HANDLER
// ======================================================

const errorHandler = (err, req, res, next) => {

    let statusCode =
        res.statusCode === 200
            ? 500
            : res.statusCode;

    let message = err.message;

    // ==========================================
    // MONGOOSE INVALID OBJECT ID
    // ==========================================

    if (err.name === "CastError") {
        statusCode = 400;
        message = "Invalid resource ID.";
    }

    // ==========================================
    // MONGOOSE VALIDATION ERROR
    // ==========================================

    if (err.name === "ValidationError") {
        statusCode = 400;
        message = Object.values(err.errors)
            .map(error => error.message)
            .join(", ");
    }

    // ==========================================
    // DUPLICATE KEY ERROR
    // ==========================================

    if (err.code === 11000) {
        statusCode = 400;

        const field = Object.keys(err.keyValue)[0];

        message = `${field} already exists.`;
    }

    // ==========================================
    // JWT ERRORS
    // ==========================================

    if (err.name === "JsonWebTokenError") {
        statusCode = 401;
        message = "Invalid authentication token.";
    }

    if (err.name === "TokenExpiredError") {
        statusCode = 401;
        message = "Authentication token has expired.";
    }

    res.status(statusCode).json({

        success: false,

        message,

        stack:
            process.env.NODE_ENV === "production"
                ? undefined
                : err.stack,

    });

};

module.exports = {
    notFound,
    errorHandler,
};