const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const path = require('path');
const http = require('http');
const { Server } = require('socket.io');
const colors = require('colors');
const {trainVocoMartAI} = require('./ai/nlpBrain');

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

// Middleware
app.use(cors()); // Allows frontend to talk to backend later
app.use(express.json()); // Allows us to accept JSON data in the body


// Import Routes
const userRoutes = require('./routes/userRoutes');
const productRoutes = require('./routes/productRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const supplierRoutes = require('./routes/supplierRoutes');
const cartRoutes = require('./routes/cartRoutes');
const orderRoutes = require('./routes/orderRoutes');
const variantRoutes = require('./routes/variantRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const aiRoutes = require('./routes/aiRoutes'); // NEW AI ROUTES
const couponRoutes = require('./routes/couponRoutes');
const deliveryRoutes = require('./routes/deliveryRoutes');
const chatRoutes = require('./routes/chatRoutes');
const refundRoutes = require('./routes/refundRoutes');
const marketingRoutes = require('./routes/marketingRoutes');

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

// --- FIX:STATIC FOLDER SETUP ---
// We use the existing __dirname, we do NOT declare it again
app.use('/uploads', express.static(path.join(__dirname, '/uploads')));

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

// Train the AI, THEN start the server
trainVocoMartAI().then(() => {
    server.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`.yellow.bold);
    });
});