// API Caching utility for performance optimization
const cache = new Map();

const cacheKey = (url, params = {}) => {
    return `${url}:${JSON.stringify(params)}`;
};

export const getCachedData = (url, params = {}) => {
    const key = cacheKey(url, params);
    const cached = cache.get(key);
    
    if (cached && Date.now() - cached.timestamp < cached.duration) {
        return cached.data;
    }
    
    if (cached) {
        cache.delete(key);
    }
    
    return null;
};

export const setCachedData = (url, data, params = {}, duration = 5 * 60 * 1000) => {
    const key = cacheKey(url, params);
    cache.set(key, {
        data,
        timestamp: Date.now(),
        duration
    });
};

export const clearCache = () => {
    cache.clear();
};

export const clearCacheByUrl = (url) => {
    for (const [key] of cache) {
        if (key.startsWith(url)) {
            cache.delete(key);
        }
    }
};

// Debounce function for API calls
export const debounce = (func, wait) => {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
};

// Request throttling
export const throttle = (func, limit) => {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
};
