// backend/controllers/productController.js
const asyncHandler = require('express-async-handler');
const Product = require('../models/Product');

// @desc    Create a new product
// @route   POST /api/products
// @access  Private/Admin

const createProduct = asyncHandler(async (req, res) => {
    // 1. GET all data from the frontend
    const {
        name,
        price,
        cost_price,
        description,
        image,
        images,
        brand,
        category, // This is Category ID
        supplier, // This is Supplier ID
        countInStock,
        voice_keywords,
        colors,
        sizes,
        specifications,
        variants,
        metaTitle,
        metaDescription,
        slug,
        isSale,
        originalPrice,
        salePrice,
        featured
    } = req.body;

    // 2. Simple validation (only require name, price)
    if (!name || !price) {
        res.status(400);
        throw new Error('Please fill all required fields (name and price)');
    }

    // 3. Create the product linked to Admin, Category, and Supplier
    const product = new Product({
        name,
        price,
        cost_price: cost_price || 0,
        user: req.user._id, // The Admin logged in
        image: image || 'https://via.placeholder.com/400',
        images: images || [],
        brand: brand || 'VocoMart',
        category: category || undefined,
        supplier: supplier || undefined,
        countInStock: countInStock || 0,
        numReviews: 0,
        description: description || '',
        voice_keywords,
        colors: colors || [],
        sizes: sizes || [],
        specifications: specifications || [],
        variants: variants || [],
        metaTitle: metaTitle || '',
        metaDescription: metaDescription || '',
        slug: slug || '',
        isSale: isSale || false,
        originalPrice: originalPrice || 0,
        salePrice: salePrice || 0,
        featured: featured || false,
        isActive: true
    });

    const createdProduct = await product.save();
    res.status(201).json(createdProduct);
});

// --- DELETE PRODUCT (Soft delete) ---
const deleteProduct = asyncHandler(async (req, res) => {
    const product = await Product.findById(req.params.id);
    if (product) {
        product.isActive = false; // Soft delete
        await product.save();
        res.json({message: 'Product removed'});
    } else {
        res.status(404);
        throw new Error('Product not found');
    }
});

// --- UPDATE PRODUCT ---
const updateProduct = asyncHandler(async (req, res) => {
    const {
        name,
        price,
        description,
        image,
        images,
        brand,
        category,
        supplier,
        countInStock,
        voice_keywords,
        colors,
        sizes,
        specifications,
        variants,
        metaTitle,
        metaDescription,
        slug,
        isSale,
        originalPrice,
        salePrice,
        featured
    } = req.body;

    const product = await Product.findById(req.params.id);
    
    if (product) {
        product.name = name || product.name;
        product.price = price !== undefined ? price : product.price;
        product.description = description !== undefined ? description : product.description;
        product.image = image || product.image;
        if (images) product.images = images;
        product.brand = brand || product.brand;
        product.category = category || product.category;
        product.supplier = supplier !== undefined ? (supplier || undefined) : product.supplier;
        product.countInStock = countInStock !== undefined ? countInStock : product.countInStock;
        product.voice_keywords = voice_keywords || product.voice_keywords;
        if (colors) product.colors = colors;
        if (sizes) product.sizes = sizes;
        if (specifications) product.specifications = specifications;
        if (variants) product.variants = variants;

        product.metaTitle = metaTitle !== undefined ? metaTitle : product.metaTitle;
        product.metaDescription = metaDescription !== undefined ? metaDescription : product.metaDescription;
        product.slug = slug !== undefined ? slug : product.slug;
        product.isSale = isSale !== undefined ? isSale : product.isSale;
        product.originalPrice = originalPrice !== undefined ? originalPrice : product.originalPrice;
        product.salePrice = salePrice !== undefined ? salePrice : product.salePrice;
        product.featured = featured !== undefined ? featured : product.featured;

        const updatedProduct = await product.save();
        res.json(updatedProduct);
    } else {
        res.status(404);
        throw new Error('Product not found');
    }
});
function getLevenshteinDistance(a, b) {
    if (a.length === 0) return b.length;
    if (b.length === 0) return a.length;
    const matrix = [];
    for (let i = 0; i <= b.length; i++) matrix[i] = [i];
    for (let j = 0; j <= a.length; j++) matrix[0][j] = j;
    for (let i = 1; i <= b.length; i++) {
        for (let j = 1; j <= a.length; j++) {
            if (b.charAt(i - 1) === a.charAt(j - 1)) {
                matrix[i][j] = matrix[i - 1][j - 1];
            } else {
                matrix[i][j] = Math.min(
                    matrix[i - 1][j - 1] + 1,
                    Math.min(
                        matrix[i][j - 1] + 1,
                        matrix[i - 1][j] + 1
                    )
                );
            }
        }
    }
    return matrix[b.length][a.length];
}

const getAutoCorrectedKeyword = async (queryStr) => {
    try {
        const Product = require('../models/Product');
        const products = await Product.find({}, 'name voice_Keywords');
        const dictionary = new Set();
        products.forEach(p => {
            if (p.name) {
                p.name.split(/\s+/).forEach(w => dictionary.add(w.toLowerCase().replace(/[^a-z0-9]/g, '')));
            }
            if (p.voice_Keywords) {
                p.voice_Keywords.forEach(w => dictionary.add(w.toLowerCase().replace(/[^a-z0-9]/g, '')));
            }
        });

        const words = queryStr.split(/\s+/);
        const correctedWords = words.map(word => {
            const cleanWord = word.toLowerCase().replace(/[^a-z0-9]/g, '');
            if (cleanWord.length < 3) return word;
            
            let bestMatch = cleanWord;
            let minDistance = 3; 
            
            for (const dictWord of dictionary) {
                if (Math.abs(dictWord.length - cleanWord.length) > 2) continue;
                const dist = getLevenshteinDistance(cleanWord, dictWord);
                if (dist < minDistance) {
                    minDistance = dist;
                    bestMatch = dictWord;
                }
            }
            return minDistance < 3 ? bestMatch : word;
        });

        return correctedWords.join(' ');
    } catch (err) {
        return queryStr;
    }
};

const getProducts = asyncHandler(async (req, res) => {
    let filter = { isActive: { $ne: false } };

    if (req.query.category) {
        filter.category = req.query.category;
    }
    if (req.query.supplier) {
        filter.supplier = req.query.supplier;
    }
    if (req.query.featured) {
        filter.featured = req.query.featured === 'true';
    }

    if (req.query.keyword) {
        let cleanedKeyword = req.query.keyword.replace(/^(search for|search|find|show me a|show me|looking for|do you have)\s+/i, '').trim();
        
        // Autocorrect the cleaned query
        cleanedKeyword = await getAutoCorrectedKeyword(cleanedKeyword);

        // Escape regex special chars to prevent ReDoS / injection
        const escapedKeyword = cleanedKeyword.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');

        const words = escapedKeyword.split(/\s+/).filter(w => w.length > 0);
        if (words.length > 0) {
            filter.$and = words.map(word => ({
                $or: [
                    { name: { $regex: word, $options: 'i' } },
                    { description: { $regex: word, $options: 'i' } },
                    { voice_Keywords: { $regex: word, $options: 'i' } }
                ]
            }));
        }
    }

    const products = await Product.find(filter)
        .populate('category', 'name voice_alias')
        .populate('supplier', 'name brand_name');
    
    res.json(products);
});

// @desc   Get single product by ID
// @route  GET /api/products/:id
// @access Public
const getProductById = asyncHandler(async (req, res) => {
    const product = await Product.findById(req.params.id)
        .populate('category', 'name')
        .populate('supplier', 'name brand_name');
    
    if (product) {
        res.json(product);
    } else {
        res.status(404);
        throw new Error('Product not found');
    }
});

// @desc   Create new review
// @route  POST /api/products/:id/reviews
// @access Private
const createProductReview = asyncHandler(async (req, res) => {
    const { rating, comment } = req.body;
    const product = await Product.findById(req.params.id);

    if (product) {
        const alreadyReviewed = product.reviews.find(
            (r) => r.user.toString() === req.user._id.toString()
        );

        if (alreadyReviewed) {
            res.status(400);
            throw new Error('Product already reviewed');
        }

        const review = {
            name: req.user.name,
            rating: Number(rating),
            comment,
            user: req.user._id
        };

        product.reviews.push(review);
        product.numReviews = product.reviews.length;
        product.rating =
            product.reviews.reduce((acc, item) => item.rating + acc, 0) /
            product.reviews.length;

        await product.save();
        res.status(201).json({ message: 'Review added' });
    } else {
        res.status(404);
        throw new Error('Product not found');
    }
});

module.exports = {
    createProduct,
    getProducts,
    getProductById,
    deleteProduct, // Exported
    updateProduct, // Exported
    createProductReview
};