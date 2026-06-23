const asyncHandler = require('express-async-handler');
const { manager } = require('../ai/nlpBrain');
const Order = require('../models/Order');
const Product = require('../models/Product');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const VoiceRule = require('../models/VoiceRule');

// @desc    Process Voice Command using local NLP
// @route   POST /api/ai/command
// @access  Public (AI will check roles internally)
const processVoiceCommand = asyncHandler(async (req, res) => {
    const { command } = req.body;

    // --- NEW: SOFT AUTHENTICATION ---
    // Instead of crashing, the AI just checks if a token exists.
    // If not, 'user' safely remains null (meaning they are a guest).
    let user = null;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            const token = req.headers.authorization.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            user = await User.findById(decoded.id).select('-password');
        } catch (error) {
            console.log("Guest user or expired token talking to AI.");
        }
    }
    // --------------------------------

    if (!command) {
        return res.status(400).json({ reply: "I didn't hear a command.", action: "NONE" });
    }

    const lowerCommand = command.toLowerCase().trim();
    console.log(`🎙️ Processing User Command: "${command}"`);

    // 1. DYNAMIC KEYWORD NAVIGATION PARSER (FOR SYSTEM-WIDE ACCURACY)
    const isAdmin = user && user.isAdmin;

    // --- Dynamic Category Voice Command Match ---
    try {
        const Category = require('../models/Category');
        const categoriesList = await Category.find({});
        for (const cat of categoriesList) {
            const aliases = [cat.name];
            if (cat.voice_alias) {
                cat.voice_alias.split(',').forEach(a => aliases.push(a.trim()));
            }
            const escapedAliases = aliases.map(a => a.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&'));
            const searchPattern = new RegExp(`\\b(${escapedAliases.join('|')})\\b`, 'i');
            if (searchPattern.test(lowerCommand) && (lowerCommand.includes('show') || lowerCommand.includes('dikh') || lowerCommand.includes('find') || lowerCommand.includes('open'))) {
                return res.json({
                    reply: `Showing ${cat.name} products.`,
                    action: "NAVIGATE",
                    path: `/?category=${cat._id}`,
                    url: `/?category=${cat._id}`
                });
            }
        }
    } catch (e) {
        console.error("AI Category dynamic match error:", e);
    }

    // --- Admin: How many orders today ---
    if (isAdmin && /\b(how many orders today|how many orders did we get today|orders today|today's orders|today orders|aaj ke orders)\b/i.test(lowerCommand)) {
        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);
        const todayOrders = await Order.find({ createdAt: { $gte: startOfToday } });
        return res.json({
            reply: `Sir, we received ${todayOrders.length} orders today.`,
            action: "NAVIGATE",
            path: "/admin/orders",
            url: "/admin/orders"
        });
    }

    // --- Product Variant Color Search ---
    const colorsList = ['red', 'blue', 'green', 'black', 'white', 'yellow', 'rose', 'pink', 'purple', 'grey', 'gray', 'laal', 'neela', 'kala', 'safaid', 'peela', 'gulabi'];
    let foundColor = null;
    for (const col of colorsList) {
        if (new RegExp(`\\b${col}\\b`, 'i').test(lowerCommand)) {
            foundColor = col;
            break;
        }
    }
    let productTerm = lowerCommand;
    if (foundColor) {
        productTerm = productTerm.replace(new RegExp(`\\b${foundColor}\\b`, 'g'), '');
    }
    productTerm = productTerm
        .replace(/^(show me a|show me some|show me|find me a|find me|search for a|search for|do you have a|do you have|give me a|give me|dikhaye|dikhain|dhoondo|dhoondain)\s+/i, '')
        .replace(/\b(please|a|an|the|some|any|items|products|item|product|saman|cheez)\b/gi, '')
        .replace(/\s+/g, ' ')
        .trim();

    if (foundColor && productTerm.length > 2) {
        // Map Urdu color names back to English for system filters
        const colorMapping = { laal: 'red', neela: 'blue', kala: 'black', safaid: 'white', peela: 'yellow', gulabi: 'pink' };
        const englishColor = colorMapping[foundColor] || foundColor;
        return res.json({
            reply: `Searching the VocoMart catalog for ${englishColor} ${productTerm}.`,
            action: "SEARCH",
            query: productTerm,
            filters: { color: englishColor }
        });
    }

    // --- Product Sizes Command ---
    if (lowerCommand.includes('size') || lowerCommand.includes('sizes')) {
        const cleanProductSearch = lowerCommand
            .replace(/^(what sizes does|what size does|what sizes do|does|sizes of|size of|sizes for|size for)\s+/i, '')
            .replace(/\b(come in|comes in|available|have|of|for|is|are|product|item|show|tell me|in)\b/gi, '')
            .trim();
        
        if (cleanProductSearch.length > 1) {
            const escapedSearch = cleanProductSearch.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
            const product = await Product.findOne({ name: { $regex: new RegExp(escapedSearch, 'i') } });
            if (product) {
                const allSizes = product.sizes || [];
                if (product.variants && product.variants.length > 0) {
                    product.variants.forEach(v => {
                        if (v.size && !allSizes.includes(v.size)) allSizes.push(v.size);
                    });
                }
                const sizesStr = allSizes.length > 0 ? allSizes.join(', ') : 'standard one-size';
                return res.json({
                    reply: `The "${product.name}" comes in the following sizes: ${sizesStr}.`,
                    action: "NONE"
                });
            }
        }
    }

    // --- Refund Voice Commands ---
    if (/\b(what is your refund policy|refund policy|return policy|what is the return policy|refund ke kya rules hain)\b/i.test(lowerCommand)) {
        const RefundPolicy = require('../models/RefundPolicy');
        const policy = await RefundPolicy.findOne({ isActive: true }) || { returnWindowDays: 7, refundMethods: ['Store Credit'] };
        const methodsStr = policy.refundMethods.join(', ');
        return res.json({
            reply: `You can request a refund within ${policy.returnWindowDays} days of delivery. Accepted refund methods are: ${methodsStr}.`,
            action: "NAVIGATE",
            path: "/refund-policy",
            url: "/refund-policy"
        });
    }

    if (/\b(return my order|refund my order|request a refund|want to return|refund chahiye|wapis karna hai)\b/i.test(lowerCommand)) {
        if (!user) {
            return res.json({
                reply: "Please log in first to return your order.",
                action: "NAVIGATE",
                path: "/login",
                url: "/login"
            });
        }
        const lastDeliveredOrder = await Order.findOne({ user: user._id, isDelivered: true }).sort({ createdAt: -1 });
        if (lastDeliveredOrder) {
            const RefundPolicy = require('../models/RefundPolicy');
            const policy = await RefundPolicy.findOne({ isActive: true }) || { returnWindowDays: 7 };
            const deliveredAt = lastDeliveredOrder.deliveredAt || lastDeliveredOrder.updatedAt;
            const diffTime = Math.abs(new Date() - new Date(deliveredAt));
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            
            if (diffDays <= policy.returnWindowDays) {
                return res.json({
                    reply: "Your last order is eligible for a refund. You can request it directly from your order tracking page.",
                    action: "NAVIGATE",
                    path: `/track?id=${lastDeliveredOrder._id}`,
                    url: `/track?id=${lastDeliveredOrder._id}`
                });
            }
        }
        return res.json({
            reply: "Please navigate to your profile page to view order return options.",
            action: "NAVIGATE",
            path: "/profile",
            url: "/profile"
        });
    }

    if (/\b(how do i get a refund|how to get refund|how to return items|refund procedure|refund kaise milega)\b/i.test(lowerCommand)) {
        return res.json({
            reply: "To get a refund, go to your delivered order details page and click the Request Refund button, or visit our Refund Policy page.",
            action: "NAVIGATE",
            path: "/refund-policy",
            url: "/refund-policy"
        });
    }

    // Small talk conversational check
    if (/^(who are you|what is your name|tell me about yourself|your name)$/i.test(lowerCommand)) {
        return res.json({
            reply: "I am Voco, your personal VocoMart voice shopping assistant. I can navigate pages, search products, add items to your cart, and connect you to support.",
            action: "NONE"
        });
    }

    if (/^(how are you|how do you do|are you okay)$/i.test(lowerCommand)) {
        return res.json({
            reply: "I am functioning at peak efficiency and ready to help you shop! What can I do for you today?",
            action: "NONE"
        });
    }

    // Support chat command routing
    if (/\b(talk to support|connect to support|open chat|support chat|talk to agent|contact support|need help|human agent|support panel)\b/i.test(lowerCommand)) {
        return res.json({
            reply: "Connecting you to the live support chat. I will transcribe your voice directly into the chat window. Say 'close support' to exit.",
            action: "OPEN_CHAT"
        });
    }

    // Direct Auth Routing
    if (/^(login|go to login|sign in|signin|log in|login page|sign in page)$/i.test(lowerCommand)) {
        if (user) return res.json({ reply: "You are already logged in.", action: "NONE" });
        return res.json({ reply: "Opening sign in portal.", action: "NAVIGATE", path: "/login", url: "/login" });
    }
    if (/^(register|go to register|sign up|signup|create account|registration page|sign up page)$/i.test(lowerCommand)) {
        if (user) return res.json({ reply: "You are already registered and logged in.", action: "NONE" });
        return res.json({ reply: "Opening registration page.", action: "NAVIGATE", path: "/register", url: "/register" });
    }

    // Store Home Routing
    if (/\b(go to homepage|home page|back to store|go back to store|main page|store front|go to main page|shop front|go to home)\b/i.test(lowerCommand)) {
        return res.json({
            reply: "Taking you to the store homepage.",
            action: "NAVIGATE",
            path: "/",
            url: "/"
        });
    }

    // Cart Routing
    if (/\b(go to cart|open cart|show my cart|view cart|checkout page|go to checkout)\b/i.test(lowerCommand)) {
        return res.json({
            reply: "Taking you to your shopping cart.",
            action: "NAVIGATE",
            path: "/cart",
            url: "/cart"
        });
    }

    // Profile Routing
    if (/\b(go to profile|open profile|show my profile|my account|account settings)\b/i.test(lowerCommand)) {
        return res.json({
            reply: "Opening your profile settings.",
            action: "NAVIGATE",
            path: "/profile",
            url: "/profile"
        });
    }

    // ADMIN PANEL NAVIGATION SHORTCUTS
    if (isAdmin) {
        // Dashboard / Admin Panel Shortcut
        if (/\b(admin panel|dashboard|command center|admin dashboard|command centre)\b/i.test(lowerCommand)) {
            return res.json({
                reply: "Opening admin dashboard command center.",
                action: "NAVIGATE",
                path: "/admin",
                url: "/admin"
            });
        }

        // Today's dynamic report logic
        if (/\b(report|what was done today|today's report|summary|metrics|sales metrics|store report)\b/i.test(lowerCommand)) {
            const startOfToday = new Date();
            startOfToday.setHours(0, 0, 0, 0);

            const allOrders = await Order.find({});
            const pendingCount = allOrders.filter(o => !o.isDelivered).length;
            const totalRevenue = allOrders.reduce((acc, order) => acc + order.totalPrice, 0);

            const todayOrders = await Order.find({ createdAt: { $gte: startOfToday } });
            const todayRevenue = todayOrders.reduce((acc, order) => acc + order.totalPrice, 0);
            const todayCount = todayOrders.length;

            return res.json({
                reply: `Sir, today we received ${todayCount} orders totaling ${todayRevenue} rupees. In total, the store has generated ${totalRevenue} rupees in historical revenue, and we currently have ${pendingCount} pending orders awaiting fulfillment.`,
                action: "NAVIGATE",
                path: "/admin",
                url: "/admin"
            });
        }

        // Add Product Page Shortcut
        if (/\b(add product|create product|new product|upload product|add a new product|product creation)\b/i.test(lowerCommand)) {
            return res.json({
                reply: "Opening product creation form.",
                action: "NAVIGATE",
                path: "/admin/add-product",
                url: "/admin/add-product"
            });
        }

        // Categories Page Shortcut
        if (/\b(category|categories|manage categories|categories page|category page)\b/i.test(lowerCommand)) {
            return res.json({
                reply: "Opening categories manager.",
                action: "NAVIGATE",
                path: "/admin/categories",
                url: "/admin/categories"
            });
        }

        // Products List Page Shortcut
        if (/\b(products|product section|inventory|stock|products list|manage stock)\b/i.test(lowerCommand)) {
            return res.json({
                reply: "Opening product inventory list.",
                action: "NAVIGATE",
                path: "/admin/products",
                url: "/admin/products"
            });
        }

        // Orders Page Shortcut
        if (/\b(orders|client orders|customer orders|order list|manage orders|orders page)\b/i.test(lowerCommand)) {
            return res.json({
                reply: "Accessing orders dashboard.",
                action: "NAVIGATE",
                path: "/admin/orders",
                url: "/admin/orders"
            });
        }

        // Users Page Shortcut
        if (/\b(users|clients|customers|client management|user list|manage users)\b/i.test(lowerCommand)) {
            return res.json({
                reply: "Opening client and user accounts list.",
                action: "NAVIGATE",
                path: "/admin/users",
                url: "/admin/users"
            });
        }

        // Profit Loss Page Shortcut
        if (/\b(profit|loss|financial|financials|revenue|sales report|money)\b/i.test(lowerCommand)) {
            const allOrdersForProfit = await Order.find({});
            const totalRevenueCalc = allOrdersForProfit.reduce((acc, order) => acc + order.totalPrice, 0);
            const estimatedProfit = (totalRevenueCalc * 0.3).toFixed(2);

            return res.json({
                reply: `Sir, the total revenue is ${totalRevenueCalc} rupees with an estimated profit of ${estimatedProfit} rupees.`,
                action: "NAVIGATE",
                path: "/admin/profit-loss",
                url: "/admin/profit-loss"
            });
        }

        // Coupons Page Shortcut
        if (/\b(coupon|coupons|discounts|promo|promos)\b/i.test(lowerCommand)) {
            return res.json({
                reply: "Opening coupon and promotional manager.",
                action: "NAVIGATE",
                path: "/admin/coupons",
                url: "/admin/coupons"
            });
        }

        // Delivery Page Shortcut
        if (/\b(delivery|shipping|charge|charges|rates)\b/i.test(lowerCommand)) {
            return res.json({
                reply: "Opening delivery configurations and rates.",
                action: "NAVIGATE",
                path: "/admin/delivery",
                url: "/admin/delivery"
            });
        }

        // Suppliers Page Shortcut
        if (/\b(supplier|suppliers|vendor|vendors)\b/i.test(lowerCommand)) {
            return res.json({
                reply: "Opening suppliers database.",
                action: "NAVIGATE",
                path: "/admin/suppliers",
                url: "/admin/suppliers"
            });
        }

        // 1. Dynamic Stock / Sales Inquiry for specific product
        if (/\b(remaining|sold|stock|left|in stock|inventory)\b/i.test(lowerCommand)) {
            const productSearchName = lowerCommand
                .replace(/^(how many|how much|what is|what are|tell me the|give me the|show me the|check|find|search for|search)\s+/i, '')
                .replace(/\b(remaining|sold|stock|left|in stock|inventory|and|of|is|are|count|currently|available|were|we have|units|items)\b/gi, '')
                .replace(/\s+/g, ' ')
                .trim();

            if (productSearchName.length > 1) {
                const escapedProdName = productSearchName.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
                const product = await Product.findOne({ name: { $regex: new RegExp(escapedProdName, 'i') } });

                if (product) {
                    const orders = await Order.find({ "orderItems.product": product._id });
                    let totalSold = 0;
                    orders.forEach(o => {
                        o.orderItems.forEach(item => {
                            if (item.product && item.product.toString() === product._id.toString()) {
                                totalSold += item.qty;
                            }
                        });
                    });

                    return res.json({
                        reply: `Sir, for "${product.name}": we currently have ${product.countInStock} items remaining in stock, and we have sold a total of ${totalSold} units. Let me open the product inventory list for you.`,
                        action: "NAVIGATE",
                        path: "/admin/products",
                        url: "/admin/products"
                    });
                }
            }
        }

        // 2. Dynamic Daily / Weekly Sales queries
        if (/\b(sale|sales|revenue|profit|income)\b/i.test(lowerCommand) && /\b(today|week|weekly|this week|yesterday)\b/i.test(lowerCommand)) {
            const now = new Date();
            const startOfToday = new Date();
            startOfToday.setHours(0, 0, 0, 0);

            const startOfWeek = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
            startOfWeek.setHours(0, 0, 0, 0);

            if (lowerCommand.includes('week')) {
                const weeklyOrders = await Order.find({ createdAt: { $gte: startOfWeek } });
                const weeklyRevenue = weeklyOrders.reduce((acc, order) => acc + order.totalPrice, 0);
                const weeklyCount = weeklyOrders.length;

                return res.json({
                    reply: `Sir, during the last 7 days, the store has generated ${weeklyRevenue} rupees across ${weeklyCount} completed orders. Let me display the profit and loss ledger.`,
                    action: "NAVIGATE",
                    path: "/admin/profit-loss",
                    url: "/admin/profit-loss"
                });
            } else {
                const todayOrders = await Order.find({ createdAt: { $gte: startOfToday } });
                const todayRevenue = todayOrders.reduce((acc, order) => acc + order.totalPrice, 0);
                const todayCount = todayOrders.length;

                return res.json({
                    reply: `Sir, today we received ${todayCount} orders totaling ${todayRevenue} rupees. Let me open the main dashboard command center.`,
                    action: "NAVIGATE",
                    path: "/admin",
                    url: "/admin"
                });
            }
        }
    } else {
        if (/\b(admin|dashboard|inventory|profit|loss|suppliers|coupons|delivery|client management)\b/i.test(lowerCommand)) {
            return res.json({
                reply: "Access denied. Those sections are only available to store administrators.",
                action: "NONE"
            });
        }
    }

    // 2. Process the text through your trained Neural Network
    const response = await manager.process('en', command);
    const intent = response.intent;
    const score = response.score; // Confidence score (0.0 to 1.0)

    console.log(`🧠 AI Decoded Intent: ${intent} (Confidence: ${score})`);

    // 3. Reject low-confidence guesses, but first check custom VoiceRules
    if (intent === 'None' || score < 0.5) {
        // Escape regex special chars to prevent ReDoS / injection
        const escapedCommand = command.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
        // Fallback: Check if the command matches a custom voice rule in the database
        const customRule = await VoiceRule.findOne({ trigger_keyword: { $regex: new RegExp(escapedCommand, 'i') } });
        if (customRule) {
            return res.json({
                reply: customRule.response_text,
                action: customRule.intent === 'Action' ? "CUSTOM_ACTION" : (customRule.intent === 'navigation' ? "NAVIGATE" : "NONE"),
                path: customRule.intent === 'navigation' ? "/profile" : undefined,
                url: customRule.intent === 'navigation' ? "/profile" : undefined
            });
        }

        // --- NEW SMART CATALOG SEARCH FALLBACK ---
        try {
            const Category = require('../models/Category');
            const Product = require('../models/Product');

            // Clean fillers and trigger prefixes
            const cleanQuery = command
                .replace(/^(search for a|search for some|search for|search a|search|find a|find some|find|show me a|show me some|show me|looking for a|looking for some|looking for|do you have a|do you have some|do you have|give me a|give me some|give me)\s+/i, '')
                .replace(/\b(please|a|an|the|some|any|items|products|item|product)\b/gi, '')
                .replace(/\s+/g, ' ')
                .trim();

            const words = cleanQuery.split(/\s+/).filter(w => w.length > 1);

            if (words.length > 0) {
                const searchRegex = new RegExp(words.join('|'), 'i');

                const matchedCategory = await Category.findOne({
                    $or: [
                        { name: { $regex: searchRegex } },
                        { voice_alias: { $regex: searchRegex } }
                    ]
                });

                const matchedProduct = await Product.findOne({
                    $or: [
                        { name: { $regex: searchRegex } },
                        { description: { $regex: searchRegex } },
                        { voice_Keywords: { $regex: searchRegex } }
                    ]
                });

                if (matchedCategory || matchedProduct) {
                    return res.json({
                        reply: `Searching the VocoMart catalog for "${cleanQuery}".`,
                        action: "SEARCH",
                        query: cleanQuery,
                        filters: matchedCategory ? { category: matchedCategory.name } : {}
                    });
                }
            }
        } catch (dbError) {
            console.error("AI Fallback database check failed:", dbError);
        }
        // ------------------------------------------

        // If no matches are found, explain the reason and output customized suggestions
        let suggestions = "";
        if (user && user.isAdmin) {
            suggestions = "Sir, as an administrator, you can say: 'give me today's report', 'go to products list', 'manage categories', or 'calculate profit'.";
        } else {
            suggestions = "You can say: 'search wireless headphones', 'add a laptop to cart', 'go to checkout', or 'talk to support'.";
        }

        return res.json({
            reply: `I couldn't match your command "${command}" to any store actions or catalog items. ${suggestions}`,
            action: "UNKNOWN"
        });
    }

    // 3. The Execution Engine (Routing based on Intent)
    switch (intent) {
        
        case 'greetings.hello':
            return res.json({
                reply: response.answer || "Hello! Welcome to VocoMart. How can I help you today?",
                action: "NONE"
            });

        case 'cart.checkout':
            return res.json({
                reply: response.answer || "Taking you to the checkout page.",
                action: "NAVIGATE",
                path: "/cart", // or /checkout if you have one
                url: "/cart"
            });

        case 'cart.add':
            // Escape regex special chars to prevent ReDoS / injection
            const escapedProductCommand = command.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
            let searchRegex = new RegExp(escapedProductCommand.split(' ').join('|'), 'i');
            
            // Try to find a product that matches the command in its name or description
            const productToAdd = await Product.findOne({
                $or: [
                    { name: { $regex: searchRegex } },
                    { description: { $regex: searchRegex } },
                    { voice_Keywords: { $regex: searchRegex } }
                ]
            });

            if (productToAdd) {
                return res.json({
                    reply: response.answer || `Adding ${productToAdd.name} to your cart.`,
                    action: "ADD_TO_CART",
                    product: productToAdd
                });
            } else {
                return res.json({
                    reply: "I couldn't find a specific product to add to your cart. Could you be more specific?",
                    action: "NONE"
                });
            }

        case 'search.product':
            // EXTRACT ENTITIES (Color, Category, Price)
            let color = null;
            let category = null;
            let maxPrice = null;

            response.entities.forEach(entity => {
                if (entity.entity === 'color') color = entity.option;
                if (entity.entity === 'category') category = entity.option;
                if (entity.entity === 'number') maxPrice = entity.resolution.value; // For "under 50000"
            });

            const cleanQuery = command
                .replace(/^(search for a|search for some|search for|search a|search|find a|find some|find|show me a|show me some|show me|looking for a|looking for some|looking for|do you have a|do you have some|do you have|give me a|give me some|give me)\s+/i, '')
                .replace(/\b(please|a|an|the|some|any|items|products|item|product)\b/gi, '')
                .replace(/\s+/g, ' ')
                .trim();

            return res.json({
                reply: response.answer || "Searching the catalog for your specifications.",
                action: "SEARCH",
                query: cleanQuery, // Cleaned text
                filters: { color, category, maxPrice } // Advanced Voice Parsing
            });

        case 'admin.report':
            // 1. Check if user is Admin
            if (!user || !user.isAdmin) {
                return res.json({
                    reply: "I cannot provide store metrics to unauthorized users. Please log in with an administrator account.",
                    action: "NONE"
                });
            }

            // 2. The AI calculates the data on the fly (instead of hardcoding a response)
            const allOrders = await Order.find({});
            const pendingCount = allOrders.filter(o => !o.isDelivered).length;
            const revenue = allOrders.reduce((acc, order) => acc + order.totalPrice, 0);

            return res.json({
                reply: `Sir, the store has generated ${revenue} rupees in total revenue. You currently have ${pendingCount} pending orders waiting for fulfillment.`,
                action: "NAVIGATE",
                path: "/admin",
                url: "/admin"
            });

        case 'admin.dashboard':
            // ROLE-BASED ACCESS CONTROL (RBAC)
            if (!user || !user.isAdmin) {
                return res.json({
                    reply: "Access denied. You do not have administrator privileges.",
                    action: "NONE"
                });
            }
            return res.json({
                reply: response.answer || "Opening command center.",
                action: "NAVIGATE",
                path: "/admin",
                url: "/admin"
            });

        case 'admin.product.new':
            if (!user || !user.isAdmin) {
                return res.json({
                    reply: "Access denied. You do not have administrator privileges.",
                    action: "NONE"
                });
            }
            return res.json({
                reply: response.answer || "Opening product creation interface.",
                action: "NAVIGATE",
                path: "/admin/add-product",
                url: "/admin/add-product"
            });

        case 'auth.logout':
            if (!user) {
                return res.json({ reply: "You are already logged out.", action: "NONE" });
            }
            return res.json({
                reply: response.answer || "Logging you out securely. Goodbye.",
                action: "LOGOUT"
            });

        case 'cart.clear':
            return res.json({
                reply: response.answer || "Clearing your cart.",
                action: "CLEAR_CART"
            });

        case 'order.status':
            if (!user) {
                return res.json({
                    reply: "Please log in to check your order history.",
                    action: "NAVIGATE",
                    path: "/login",
                    url: "/login"
                }); 
            }
            // Actually query the database for the user's latest order!
            const latestOrder = await Order.findOne({ user: user._id }).sort({ createdAt: -1 });
            
            if (!latestOrder) {
                return res.json({
                    reply: "I couldn't find any recent orders for your account.",
                    action: "NONE"
                });
            }

            const status = latestOrder.isDelivered ? "delivered" : "processing";
            return res.json({
                reply: `Your most recent order is currently ${status}. Let me open the real-time tracking interface for you.`,
                action: "NAVIGATE",
                path: `/track?id=${latestOrder._id}`,
                url: `/track?id=${latestOrder._id}`
            });

        case 'admin.profitloss':
            if (!user || !user.isAdmin) {
                return res.json({
                    reply: "Access denied. You do not have administrator privileges to view financials.",
                    action: "NONE"
                });
            }
            // Simple calculation mock (can be replaced with actual DB aggregates)
            const allOrdersForProfit = await Order.find({});
            const totalRevenueCalc = allOrdersForProfit.reduce((acc, order) => acc + order.totalPrice, 0);
            // Assume 30% margin for demo
            const estimatedProfit = (totalRevenueCalc * 0.3).toFixed(2);
            return res.json({
                reply: `Sir, the total revenue is ${totalRevenueCalc} rupees with an estimated profit of ${estimatedProfit} rupees.`,
                action: "NAVIGATE",
                path: "/admin/profit-loss",
                url: "/admin/profit-loss"
            });

        case 'admin.users':
            if (!user || !user.isAdmin) {
                return res.json({ reply: "Access denied.", action: "NONE" });
            }
            return res.json({
                reply: "Accessing the global user and client management panel.",
                action: "NAVIGATE",
                path: "/admin/users",
                url: "/admin/users"
            });

        case 'admin.inventory':
            if (!user || !user.isAdmin) return res.json({ reply: "Access denied.", action: "NONE" });
            return res.json({ reply: response.answer, action: "NAVIGATE", path: "/admin/products", url: "/admin/products" });

        case 'admin.suppliers':
            if (!user || !user.isAdmin) return res.json({ reply: "Access denied.", action: "NONE" });
            return res.json({ reply: response.answer, action: "NAVIGATE", path: "/admin/suppliers", url: "/admin/suppliers" });

        case 'admin.coupons':
            if (!user || !user.isAdmin) return res.json({ reply: "Access denied.", action: "NONE" });
            return res.json({ reply: response.answer, action: "NAVIGATE", path: "/admin/coupons", url: "/admin/coupons" });

        case 'admin.delivery':
            if (!user || !user.isAdmin) return res.json({ reply: "Access denied.", action: "NONE" });
            return res.json({ reply: response.answer, action: "NAVIGATE", path: "/admin/delivery", url: "/admin/delivery" });

        case 'admin.categories':
            if (!user || !user.isAdmin) return res.json({ reply: "Access denied.", action: "NONE" });
            return res.json({ reply: response.answer, action: "NAVIGATE", path: "/admin/categories", url: "/admin/categories" });

        case 'chat.open':
            return res.json({ reply: response.answer, action: "OPEN_CHAT" });

        case 'user.profile':
            return res.json({ reply: response.answer, action: "NAVIGATE", path: "/profile", url: "/profile" });

        case 'user.wishlist':
            return res.json({ reply: response.answer, action: "NAVIGATE", path: "/profile", payload: { tab: 'saved' } });

        case 'store.sale':
            return res.json({ reply: response.answer, action: "SEARCH", query: "sale" });

        case 'tour.start':
            return res.json({ reply: response.answer, action: "TRIGGER_EVENT", payload: { type: "START_TOUR" } });

        case 'tour.stop':
            return res.json({ reply: response.answer, action: "TRIGGER_EVENT", payload: { type: "STOP_TOUR" } });

        case 'tour.next':
            return res.json({ reply: response.answer, action: "TRIGGER_EVENT", payload: { type: "NEXT_TOUR_STEP" } });

        case 'tour.prev':
            return res.json({ reply: response.answer, action: "TRIGGER_EVENT", payload: { type: "PREV_TOUR_STEP" } });

        case 'product.tab.reviews':
            return res.json({ reply: response.answer, action: "TRIGGER_EVENT", payload: { type: "SELECT_TAB", tab: "reviews" } });

        case 'product.tab.specifications':
            return res.json({ reply: response.answer, action: "TRIGGER_EVENT", payload: { type: "SELECT_TAB", tab: "specifications" } });

        case 'product.tab.description':
            return res.json({ reply: response.answer, action: "TRIGGER_EVENT", payload: { type: "SELECT_TAB", tab: "description" } });

        case 'product.wishlist':
            return res.json({ reply: response.answer, action: "TRIGGER_EVENT", payload: { type: "TOGGLE_WISHLIST" } });

        case 'store.clear_filter':
            return res.json({ reply: response.answer, action: "SEARCH", query: "", filters: {} });

        case 'assistant.continuous':
            return res.json({ reply: response.answer, action: "TOGGLE_CONTINUOUS" });

        default:
            return res.json({
                reply: "I understood your request, but I haven't been programmed to execute that action yet.",
                action: "NONE"
            });
    }
});

module.exports = { processVoiceCommand };