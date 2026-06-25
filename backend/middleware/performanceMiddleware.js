// Performance optimization middleware for Express.js
const compression = require('compression');

/**
 * Redis-based cache middleware (optional, fallback to memory cache)
 * Usage: app.use(cacheMiddleware(duration))
 */
const cacheMiddleware = (duration = 300) => (req, res, next) => {
    // Only cache GET requests
    if (req.method !== 'GET') {
        return next();
    }

    const key = `__express__${req.originalUrl || req.url}`;
    
    // Try to get from memory cache (simple implementation)
    if (global.expressCache && global.expressCache[key]) {
        const cached = global.expressCache[key];
        if (Date.now() - cached.timestamp < duration * 1000) {
            res.set('X-Cache', 'HIT');
            return res.json(cached.data);
        } else {
            delete global.expressCache[key];
        }
    }

    // Override json() method to cache response
    const originalJson = res.json.bind(res);
    res.json = function(data) {
        // Initialize cache object if needed
        if (!global.expressCache) {
            global.expressCache = {};
        }

        // Cache the data
        global.expressCache[key] = {
            data: data,
            timestamp: Date.now()
        };

        res.set('X-Cache', 'MISS');
        return originalJson(data);
    };

    next();
};

/**
 * Request timeout middleware
 * Prevents long-running requests from blocking
 */
const requestTimeout = (timeout = 30000) => (req, res, next) => {
    const timer = setTimeout(() => {
        if (!res.headersSent) {
            res.status(408).json({ 
                success: false, 
                message: 'Request timeout. Please try again.' 
            });
        }
    }, timeout);

    res.on('finish', () => clearTimeout(timer));
    next();
};

/**
 * Response compression middleware
 */
const setupCompression = () => compression({
    level: 6, // Balance between compression ratio and speed
    threshold: 1024 // Only compress responses larger than 1KB
});

/**
 * Database query optimization helper
 * Prevents N+1 queries
 */
const selectOptimizedFields = (modelName) => {
    const fieldMap = {
        'Product': '_id name price image category brand',
        'User': '_id name email isAdmin isVerified',
        'Order': '_id orderNumber status totalPrice createdAt userId',
        'Category': '_id name description image',
        'Supplier': '_id name contact_person email phone'
    };
    
    return fieldMap[modelName] || null;
};

module.exports = {
    cacheMiddleware,
    requestTimeout,
    setupCompression,
    selectOptimizedFields
};
