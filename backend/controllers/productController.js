// backend/controllers/productController.js
const asyncHandler = require('express-async-handler');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Supplier = require('../models/Supplier');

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
        featured,
        subcategory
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
        subcategory: subcategory || '',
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
        await product.deleteOne();
        res.json({message: 'Product removed permanently'});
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
        featured,
        subcategory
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
        product.subcategory = subcategory !== undefined ? subcategory : product.subcategory;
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

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;

    const [products, total] = await Promise.all([
        Product.find(filter)
            .populate('category', 'name voice_alias')
            .populate('supplier', 'name brand_name')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean(),
        Product.countDocuments(filter)
    ]);

    res.json({ products, total, page, pages: Math.ceil(total / limit) });
});

// @desc   Get single product by ID
// @route  GET /api/products/:id
// @access Public
const getProductById = asyncHandler(async (req, res) => {
    const product = await Product.findById(req.params.id)
        .populate('category', 'name')
        .populate('supplier', 'name brand_name')
        .lean();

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
    const { rating, comment, mediaUrl } = req.body;
    const product = await Product.findById(req.params.id);

    if (!product) {
        res.status(404);
        throw new Error('Product not found');
    }

    // --- ELIGIBILITY CHECK FOR VERIFIED BUYERS ---
    const Order = require('../models/Order');
    const OrderItem = require('../models/OrderItem');

    const deliveredOrders = await Order.find({ user: req.user._id, status: 'Delivered' });
    if (deliveredOrders.length === 0) {
        res.status(403);
        throw new Error('You can only review products that you have purchased and had delivered.');
    }

    const orderIds = deliveredOrders.map(o => o._id);
    const purchasedItem = await OrderItem.findOne({
        order: { $in: orderIds },
        product: req.params.id
    });

    if (!purchasedItem) {
        res.status(403);
        throw new Error('You can only review products that you have purchased and had delivered.');
    }
    // --- END ELIGIBILITY CHECK ---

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
        mediaUrl: mediaUrl || '',
        user: req.user._id
    };

    product.reviews.push(review);
    product.numReviews = product.reviews.length;
    product.rating =
        product.reviews.reduce((acc, item) => item.rating + acc, 0) /
        product.reviews.length;

    await product.save();
    res.status(201).json({ message: 'Review added' });
});

// @desc    Get if user can review product
// @route   GET /api/products/:id/review-eligibility
// @access  Private
const getProductReviewEligibility = asyncHandler(async (req, res) => {
    const Order = require('../models/Order');
    const OrderItem = require('../models/OrderItem');

    const deliveredOrders = await Order.find({ user: req.user._id, status: 'Delivered' });
    if (deliveredOrders.length === 0) {
        return res.json({ eligible: false, message: 'You have not purchased this product yet.' });
    }

    const orderIds = deliveredOrders.map(o => o._id);
    const purchasedItem = await OrderItem.findOne({
        order: { $in: orderIds },
        product: req.params.id
    });

    if (purchasedItem) {
        return res.json({ eligible: true });
    } else {
        return res.json({ eligible: false, message: 'You have not purchased this product yet.' });
    }
});

const exportProducts = asyncHandler(async (req, res) => {
    const products = await Product.find({}).populate('category', 'name').populate('supplier', 'name');
    
    let csv = 'name,category,price,stock,description,supplier,featured,isSale,salePrice,metaTitle,metaDescription,slug\n';
    
    products.forEach(p => {
        const name = `"${(p.name || '').replace(/"/g, '""')}"`;
        const category = `"${(p.category ? p.category.name : '').replace(/"/g, '""')}"`;
        const price = p.price || 0;
        const stock = p.countInStock || 0;
        const description = `"${(p.description || '').replace(/"/g, '""')}"`;
        const supplier = `"${(p.supplier ? p.supplier.name : '').replace(/"/g, '""')}"`;
        const featured = p.featured ? 'true' : 'false';
        const isSale = p.isSale ? 'true' : 'false';
        const salePrice = p.salePrice || 0;
        const metaTitle = `"${(p.metaTitle || '').replace(/"/g, '""')}"`;
        const metaDescription = `"${(p.metaDescription || '').replace(/"/g, '""')}"`;
        const slug = `"${(p.slug || '').replace(/"/g, '""')}"`;

        csv += `${name},${category},${price},${stock},${description},${supplier},${featured},${isSale},${salePrice},${metaTitle},${metaDescription},${slug}\n`;
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=vocomart_products_${new Date().toISOString().slice(0, 10)}.csv`);
    res.status(200).send(csv);
});

function parseCSV(text) {
    const lines = [];
    let row = [""];
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
        const char = text[i];
        const nextChar = text[i + 1];

        if (char === '"') {
            if (inQuotes && nextChar === '"') {
                row[row.length - 1] += '"';
                i++;
            } else {
                inQuotes = !inQuotes;
            }
        } else if (char === ',' && !inQuotes) {
            row.push("");
        } else if ((char === '\r' || char === '\n') && !inQuotes) {
            if (char === '\r' && nextChar === '\n') {
                i++;
            }
            lines.push(row);
            row = [""];
        } else {
            row[row.length - 1] += char;
        }
    }
    if (row.length > 1 || row[0] !== "") {
        lines.push(row);
    }
    return lines;
}

const importProducts = asyncHandler(async (req, res) => {
    if (!req.file) {
        res.status(400);
        throw new Error('Please upload a CSV file.');
    }

    const text = req.file.buffer.toString('utf-8');
    const parsed = parseCSV(text);

    if (parsed.length <= 1) {
        res.status(400);
        throw new Error('CSV file is empty or has no header.');
    }

    const headers = parsed[0].map(h => h.trim().toLowerCase());
    const nameIdx = headers.indexOf('name');
    const categoryIdx = headers.indexOf('category');
    const priceIdx = headers.indexOf('price');
    const stockIdx = headers.indexOf('stock');
    const descIdx = headers.indexOf('description');
    const supplierIdx = headers.indexOf('supplier');
    const featuredIdx = headers.indexOf('featured');
    const isSaleIdx = headers.indexOf('issale');
    const salePriceIdx = headers.indexOf('saleprice');
    const metaTitleIdx = headers.indexOf('metatitle');
    const metaDescIdx = headers.indexOf('metadescription');
    const slugIdx = headers.indexOf('slug');

    if (nameIdx === -1 || priceIdx === -1) {
        res.status(400);
        throw new Error('CSV must contain "name" and "price" columns.');
    }

    let imported = 0;
    let skipped = 0;
    const errors = [];

    for (let i = 1; i < parsed.length; i++) {
        const row = parsed[i];
        if (row.length < headers.length) continue;

        const name = row[nameIdx]?.trim();
        const priceStr = row[priceIdx]?.trim();

        if (!name || !priceStr || isNaN(Number(priceStr))) {
            skipped++;
            errors.push(`Row ${i}: Missing name or price.`);
            continue;
        }

        try {
            const price = Number(priceStr);
            const countInStock = Number(row[stockIdx]) || 0;

            let categoryId = null;
            const catName = row[categoryIdx]?.trim();
            if (catName) {
                let cat = await Category.findOne({ name: { $regex: new RegExp(`^${catName}$`, 'i') } });
                if (!cat) {
                    cat = await Category.create({ name: catName });
                }
                categoryId = cat._id;
            }

            let supplierId = null;
            const supName = row[supplierIdx]?.trim();
            if (supName) {
                let sup = await Supplier.findOne({ name: { $regex: new RegExp(`^${supName}$`, 'i') } });
                if (!sup) {
                    sup = await Supplier.create({ name: supName, brand_name: supName });
                }
                supplierId = sup._id;
            }

            const slug = row[slugIdx]?.trim() || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
            let product = await Product.findOne({ $or: [{ name }, { slug }] });

            const productFields = {
                name,
                price,
                cost_price: price * 0.6,
                countInStock,
                description: row[descIdx] || '',
                featured: row[featuredIdx]?.toLowerCase() === 'true',
                isSale: row[isSaleIdx]?.toLowerCase() === 'true',
                originalPrice: price,
                salePrice: Number(row[salePriceIdx]) || 0,
                metaTitle: row[metaTitleIdx] || '',
                metaDescription: row[metaDescIdx] || '',
                slug,
                category: categoryId,
                supplier: supplierId,
                user: req.user._id,
                isActive: true
            };

            if (product) {
                await Product.findByIdAndUpdate(product._id, productFields);
            } else {
                await Product.create(productFields);
            }
            imported++;
        } catch (err) {
            skipped++;
            errors.push(`Row ${i}: ${err.message}`);
        }
    }

    res.json({ imported, skipped, errors });
});

const updateProductStatus = asyncHandler(async (req, res) => {
    const product = await Product.findById(req.params.id);
    if (product) {
        const { isActive, featured } = req.body;
        if (isActive !== undefined) product.isActive = isActive;
        if (featured !== undefined) product.featured = featured;

        const updated = await product.save();
        res.json(updated);
    } else {
        res.status(404);
        throw new Error('Product not found');
    }
});

module.exports = {
    createProduct,
    getProducts,
    getProductById,
    deleteProduct,
    updateProduct,
    createProductReview,
    getProductReviewEligibility,
    exportProducts,
    importProducts,
    updateProductStatus
};