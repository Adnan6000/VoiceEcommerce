const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const path = require('path');
const http = require('http');
const { Server } = require('socket.io');
const colors = require('colors');
const compression = require('compression');
const { initializeNLP } = require('./ai/nlpBrain');
const { cacheMiddleware, requestTimeout } = require('./middleware/performanceMiddleware');

// Load env vars
dotenv.config();

// Connect to Database
connectDB();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: '*', // Allows frontend to connect
        methods: ['GET', 'POST']
    }
});

// Pass io to routes if needed
app.set('io', io);

// Performance Middleware
app.use(compression({
    level: 6,
    threshold: 1024,
    filter: (req, res) => {
        if (req.headers['x-no-compression']) return false;
        return compression.filter(req, res);
    }
}));
app.use(requestTimeout(30000));

// Middleware
app.use(cors()); // Allows frontend to talk to backend later
app.use(express.json({ limit: '10mb' })); // Limit payload size
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Cache frequently accessed data (5 minute cache)
const cacheConfig = {
    products: 300,
    categories: 600,
    suppliers: 300,
    default: 0
};

// Cache middleware for public GET endpoints only (no auth required)
app.get('/api/categories', cacheMiddleware(cacheConfig.categories));
app.get('/api/marketing/banners', cacheMiddleware(300));
app.get('/api/marketing/announcements', cacheMiddleware(300));


// Import Routes
const userRoutes = require('./routes/userRoutes');
const productRoutes = require('./routes/products');
const categoryRoutes = require('./routes/categories');
const supplierRoutes = require('./routes/supplierRoutes');
const cartRoutes = require('./routes/cartRoutes');
const orderRoutes = require('./routes/orders');
const variantRoutes = require('./routes/variantRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const aiRoutes = require('./routes/aiRoutes'); // NEW AI ROUTES
const couponRoutes = require('./routes/coupons');
const deliveryRoutes = require('./routes/deliveryRoutes');
const chatRoutes = require('./routes/chatRoutes');
const refundRoutes = require('./routes/refundRoutes');
const marketingRoutes = require('./routes/marketingRoutes');
const reviewRoutes = require('./routes/reviews');
const adminRoutes = require('./routes/admin');

// Mount Routes
app.use('/api/users', userRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/suppliers', supplierRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/variants', variantRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/ai', aiRoutes); // NEW AI ROUTES
app.use('/api/coupons', couponRoutes);
app.use('/api/delivery', deliveryRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/refund', refundRoutes);
app.use('/api/marketing', marketingRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/admin', adminRoutes);

// --- FIX:STATIC FOLDER SETUP ---
// We use the existing __dirname, we do NOT declare it again
app.use('/uploads', express.static(path.join(__dirname, '/uploads'), { maxAge: '1d' })); // Cache static files for 1 day

// Basic Health Check Route
app.get('/api', (req, res) => {
    res.json({ message: "Backend is live" });
});

app.get('/api/health', (req, res) => {
    res.json({ status: "OK", timestamp: new Date() });
});

const PORT = process.env.PORT || 5000;

// Socket.io Logic
const ChatMessage = require('./models/ChatMessage');

io.on('connection', (socket) => {
    console.log(`User connected to chat: ${socket.id}`.cyan);

    // Join a specific room (e.g., 'support_userId' or 'admin')
    socket.on('join_room', (room) => {
        socket.join(room);
        console.log(`User joined room: ${room}`.blue);
    });

    // Handle sending a message
    socket.on('send_message', async (data) => {
        // data should contain { sender, receiver, message, room }
        try {
            // Save to database
            const newMessage = await ChatMessage.create({
                sender: data.sender,
                receiver: data.receiver || null,
                message: data.message,
                room: data.room
            });
            
            // Populate sender info for the frontend
            const populatedMessage = await ChatMessage.findById(newMessage._id)
                .populate('sender', 'name email isAdmin')
                .populate('receiver', 'name email isAdmin');

            // Emit to everyone in the room
            io.to(data.room).emit('receive_message', populatedMessage);
            
            // Optionally emit a notification to the 'admin' room
            if (data.receiver === null) {
                io.to('admin_alerts').emit('new_support_message', populatedMessage);
            }
        } catch (error) {
            console.error('Socket message save error:', error);
        }
    });

    socket.on('disconnect', () => {
        console.log('User disconnected from chat'.gray);
    });
});

// app.listen(PORT, () => {
//     console.log(`Server running on port ${PORT}`.yellow.bold);
// });

const seedCategories = async () => {
    try {
        const Category = require('./models/Category');
        const count = await Category.countDocuments();
        if (count > 0) {
            console.log('✅ Categories collection is not empty. Skipping default category seeding.'.green);
            return;
        }

        const defaultCategories = [
            { 
                name: 'Fashion', 
                slug: 'fashion', 
                sortOrder: 1, 
                isActive: true, 
                voice_alias: 'fashion, clothing, clothes, cloths, garments, wear, apparel, dress, clothes set, suit, shirts, t-shirts, hoodies, sneakers',
                image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=400',
                description: 'Explore our collection of premium Pakistani fashion, apparel, and footwear.',
                subcategories: ["Shirts", "T-Shirts", "Hoodies", "Sneakers"]
            },
            { 
                name: 'Electronics', 
                slug: 'electronics', 
                sortOrder: 2, 
                isActive: true, 
                voice_alias: 'electronics, laptop, computer, phone, mobile, headphone, speakers, gadgets, laptops, headphones, smart watches, speakers',
                image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400',
                description: 'Discover state-of-the-art consumer electronics, laptops, smart accessories, and gadgets.',
                subcategories: ["Laptops", "Headphones", "Smart Watches", "Speakers"]
            },
            { 
                name: 'Home & Living', 
                slug: 'home-living', 
                sortOrder: 3, 
                isActive: true, 
                voice_alias: 'home and living, home, living, smart bulbs, lighting, organization, decor',
                image: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=400',
                description: 'Premium home improvement, decor items, ambient lighting, and organizing solutions.',
                subcategories: ["Smart Bulbs", "Lighting", "Organization", "Decor"]
            },
            { 
                name: 'Accessories', 
                slug: 'accessories', 
                sortOrder: 4, 
                isActive: true, 
                voice_alias: 'accessories, backpacks, sunglasses, belts, watches, bags',
                image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400',
                description: 'Perfect additions to complete your style: backpacks, watches, sunglasses, and belts.',
                subcategories: ["Backpacks", "Sunglasses", "Belts", "Watches"]
            },
            { 
                name: 'Beauty', 
                slug: 'beauty', 
                sortOrder: 5, 
                isActive: true, 
                voice_alias: 'beauty, makeup, cosmetics, perfume, skincare',
                image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400',
                description: 'Premium cosmetics, skincare essentials, makeup, and local fragrances.',
                subcategories: []
            },
            { 
                name: 'Sports', 
                slug: 'sports', 
                sortOrder: 6, 
                isActive: true, 
                voice_alias: 'sports, gym, fitness, cricket, football',
                image: 'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?w=400',
                description: 'Gear up with the best sports equipment, gym clothing, and outdoor fitness gear.',
                subcategories: []
            }
        ];

        for (const cat of defaultCategories) {
            await Category.findOneAndUpdate(
                { name: cat.name },
                { $set: cat },
                { upsert: true, new: true }
            );
        }

        // Delete any non-standard categories to ensure homepage matches standard options exactly
        const standardNames = defaultCategories.map(c => c.name);
        await Category.deleteMany({ name: { $nin: standardNames } });

        console.log('✅ Storefront categories seeded successfully!'.green);
    } catch (error) {
        console.error('❌ Failed to seed default categories:', error);
    }
};

// Seed database, then train the AI, then start the server
seedCategories().then(() => {
    return initializeNLP();
}).then(() => {
    server.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`.yellow.bold);
    });
});