const { NlpManager } = require('node-nlp');

const manager = new NlpManager({ languages: ['en'], forceNER: true });

const trainVocoMartAI = async () => {
    console.log("🧠 Initializing VocoMart AI Neural Network...");

    // ==========================================
    // 0. TEACHING ENTITIES (Color, Category)
    // ==========================================
    manager.addNamedEntityText('color', 'red', ['en'], ['red', 'crimson', 'maroon', 'ruby']);
    manager.addNamedEntityText('color', 'blue', ['en'], ['blue', 'navy', 'azure', 'cyan', 'indigo']);
    manager.addNamedEntityText('color', 'green', ['en'], ['green', 'olive', 'lime', 'emerald']);
    manager.addNamedEntityText('color', 'black', ['en'], ['black', 'dark', 'charcoal']);
    manager.addNamedEntityText('color', 'white', ['en'], ['white', 'light', 'snow']);
    manager.addNamedEntityText('color', 'yellow', ['en'], ['yellow', 'gold', 'amber']);

    manager.addNamedEntityText('category', 'electronics', ['en'], ['laptop', 'phone', 'mobile', 'electronics', 'headphones', 'computer', 'gadget', 'device']);
    manager.addNamedEntityText('category', 'fashion', ['en'], ['shirt', 'shoes', 'fashion', 't-shirt', 'pants', 'clothing', 'apparel', 'dress', 'sneakers']);
    manager.addNamedEntityText('category', 'groceries', ['en'], ['sugar', 'milk', 'grocery', 'food', 'bread', 'snacks']);

    // ==========================================
    // 1. TEACHING THE INTENTS 
    // ==========================================

    // Intent: Greeting
    manager.addDocument('en', 'hello', 'greetings.hello');
    manager.addDocument('en', 'hi', 'greetings.hello');
    manager.addDocument('en', 'hey', 'greetings.hello');
    manager.addDocument('en', 'good morning', 'greetings.hello');
    manager.addDocument('en', 'good evening', 'greetings.hello');

    // Intent: Add to Cart
    manager.addDocument('en', 'put this in my basket', 'cart.add');
    manager.addDocument('en', 'add this item to my cart', 'cart.add');
    manager.addDocument('en', 'I want to buy a laptop', 'cart.add');
    manager.addDocument('en', 'grab me two pairs of shoes', 'cart.add');
    manager.addDocument('en', 'add to cart', 'cart.add');
    manager.addDocument('en', 'buy this', 'cart.add');

    // Intent: Search
    manager.addDocument('en', 'show me electronics', 'search.product');
    manager.addDocument('en', 'find red shirts', 'search.product');
    manager.addDocument('en', 'search for headphones', 'search.product');
    manager.addDocument('en', 'I want to buy a blue shirt', 'search.product');
    manager.addDocument('en', 'do you have any black shoes', 'search.product');
    manager.addDocument('en', 'show me cheap laptops under 50000', 'search.product');
    manager.addDocument('en', 'looking for a phone', 'search.product');
    manager.addDocument('en', 'search items', 'search.product');

    // Intent: Admin Dashboard Navigation
    manager.addDocument('en', 'open the command center', 'admin.dashboard');
    manager.addDocument('en', 'take me to the admin panel', 'admin.dashboard');
    manager.addDocument('en', 'go to the admin panel', 'admin.dashboard');
    manager.addDocument('en', 'go to admin command', 'admin.dashboard');

    // Intent: Admin Categories Navigation
    manager.addDocument('en', 'show categories', 'admin.categories');
    manager.addDocument('en', 'manage categories', 'admin.categories');
    manager.addDocument('en', 'category panel', 'admin.categories');
    manager.addDocument('en', 'open categories', 'admin.categories');

    // Intent: Order Checking
    manager.addDocument('en', 'where is my order', 'order.status');
    manager.addDocument('en', 'track my package', 'order.status');
    manager.addDocument('en', 'when will my order arrive', 'order.status');
    manager.addDocument('en', 'check my order', 'order.status');
    manager.addDocument('en', 'order kahan hai', 'order.status');
    manager.addDocument('en', 'mera order kahan hai', 'order.status');
    manager.addDocument('en', 'order status', 'order.status');
    manager.addDocument('en', 'order track karo', 'order.status');

    // Intent: Checkout
    manager.addDocument('en', 'proceed to checkout', 'cart.checkout');
    manager.addDocument('en', 'I want to pay', 'cart.checkout');
    manager.addDocument('en', 'checkout my cart', 'cart.checkout');
    manager.addDocument('en', 'finish shopping', 'cart.checkout');
    manager.addDocument('en', 'checkout karo', 'cart.checkout');
    manager.addDocument('en', 'payment karni hai', 'cart.checkout');

    // Intent: Store Report (Admin Only)
    manager.addDocument('en', 'how is the store doing', 'admin.report');
    manager.addDocument('en', 'give me a sales report', 'admin.report');
    manager.addDocument('en', 'give me a sale report', 'admin.report'); 
    manager.addDocument('en', 'what is our total revenue', 'admin.report');
    manager.addDocument('en', 'store analytics', 'admin.report');

    // Intent: Add New Product (Admin Only)
    manager.addDocument('en', 'add a new product', 'admin.product.new');
    manager.addDocument('en', 'create a new inventory item', 'admin.product.new');
    manager.addDocument('en', 'I need to upload a product', 'admin.product.new');

    // Intent: Logout / Security
    manager.addDocument('en', 'log me out', 'auth.logout');
    manager.addDocument('en', 'sign me out', 'auth.logout');
    manager.addDocument('en', 'close my session', 'auth.logout');

    // Intent: Clear Cart
    manager.addDocument('en', 'empty my basket', 'cart.clear');
    manager.addDocument('en', 'remove everything from my cart', 'cart.clear');
    manager.addDocument('en', 'clear my cart', 'cart.clear');
    manager.addDocument('en', 'prayer card', 'cart.clear'); // AI HACK
    manager.addDocument('en', 'delete my cart', 'cart.clear');

    // Intent: Admin Profit & Loss
    manager.addDocument('en', 'show profit and loss', 'admin.profitloss');
    manager.addDocument('en', 'calculate profit', 'admin.profitloss');
    manager.addDocument('en', 'what is our profit', 'admin.profitloss');
    manager.addDocument('en', 'loss report', 'admin.profitloss');
    manager.addDocument('en', 'financial status', 'admin.profitloss');

    // Intent: Admin Users & Clients
    manager.addDocument('en', 'manage clients', 'admin.users');
    manager.addDocument('en', 'manage sellers', 'admin.users');
    manager.addDocument('en', 'show users', 'admin.users');
    manager.addDocument('en', 'client panel', 'admin.users');

    // Intent: Admin Orders
    manager.addDocument('en', 'manage orders', 'admin.orders');
    manager.addDocument('en', 'show client orders', 'admin.orders');
    manager.addDocument('en', 'orders page', 'admin.orders');
    manager.addDocument('en', 'open admin orders', 'admin.orders');
    manager.addDocument('en', 'customer orders', 'admin.orders');
    manager.addDocument('en', 'go to orders', 'admin.orders');

    // Intent: Admin Inventory & Stock
    manager.addDocument('en', 'show inventory', 'admin.inventory');
    manager.addDocument('en', 'manage stock', 'admin.inventory');
    manager.addDocument('en', 'check stock levels', 'admin.inventory');

    // Intent: Admin Suppliers
    manager.addDocument('en', 'show suppliers', 'admin.suppliers');
    manager.addDocument('en', 'manage suppliers', 'admin.suppliers');
    manager.addDocument('en', 'supplier list', 'admin.suppliers');

    // Intent: Admin Coupons & Discounts
    manager.addDocument('en', 'create discount', 'admin.coupons');
    manager.addDocument('en', 'show coupons', 'admin.coupons');
    manager.addDocument('en', 'manage coupons', 'admin.coupons');

    // Intent: Admin Delivery Rates
    manager.addDocument('en', 'manage delivery charges', 'admin.delivery');
    manager.addDocument('en', 'shipping rates', 'admin.delivery');
    manager.addDocument('en', 'delivery configuration', 'admin.delivery');

    // Intent: Admin/User Chat
    manager.addDocument('en', 'open support chat', 'chat.open');
    manager.addDocument('en', 'read messages', 'chat.open');
    manager.addDocument('en', 'contact support', 'chat.open');
    manager.addDocument('en', 'talk to admin', 'chat.open');

    // Intent: User Profile
    manager.addDocument('en', 'open my profile', 'user.profile');
    manager.addDocument('en', 'go to account settings', 'user.profile');
    manager.addDocument('en', 'show my details', 'user.profile');
    manager.addDocument('en', 'edit profile', 'user.profile');

    // Intent: Wishlist
    manager.addDocument('en', 'show my wishlist', 'user.wishlist');
    manager.addDocument('en', 'open saved items', 'user.wishlist');
    manager.addDocument('en', 'what did i save', 'user.wishlist');

    // Intent: Sales & Discounts
    manager.addDocument('en', 'show me sales', 'store.sale');
    manager.addDocument('en', 'what is on discount', 'store.sale');
    manager.addDocument('en', 'cheap items', 'store.sale');

    // Intent: Tour Controls
    manager.addDocument('en', 'start tour', 'tour.start');
    manager.addDocument('en', 'show tour', 'tour.start');
    manager.addDocument('en', 'help me', 'tour.start');
    manager.addDocument('en', 'how to use', 'tour.start');
    manager.addDocument('en', 'guided tour', 'tour.start');
    manager.addDocument('en', 'stop tour', 'tour.stop');
    manager.addDocument('en', 'exit tour', 'tour.stop');
    manager.addDocument('en', 'start shopping', 'tour.stop');
    manager.addDocument('en', 'close tour', 'tour.stop');
    manager.addDocument('en', 'finish tour', 'tour.stop');
    manager.addDocument('en', 'next', 'tour.next');
    manager.addDocument('en', 'next step', 'tour.next');
    manager.addDocument('en', 'continue', 'tour.next');
    manager.addDocument('en', 'go next', 'tour.next');
    manager.addDocument('en', 'forward', 'tour.next');
    manager.addDocument('en', 'back', 'tour.prev');
    manager.addDocument('en', 'previous step', 'tour.prev');
    manager.addDocument('en', 'go back', 'tour.prev');
    manager.addDocument('en', 'previous', 'tour.prev');

    // Intent: Product Tabs
    manager.addDocument('en', 'show reviews', 'product.tab.reviews');
    manager.addDocument('en', 'open reviews', 'product.tab.reviews');
    manager.addDocument('en', 'view reviews', 'product.tab.reviews');
    manager.addDocument('en', 'product reviews', 'product.tab.reviews');
    manager.addDocument('en', 'show specifications', 'product.tab.specifications');
    manager.addDocument('en', 'open specifications', 'product.tab.specifications');
    manager.addDocument('en', 'view specifications', 'product.tab.specifications');
    manager.addDocument('en', 'technical details', 'product.tab.specifications');
    manager.addDocument('en', 'show description', 'product.tab.description');
    manager.addDocument('en', 'open description', 'product.tab.description');
    manager.addDocument('en', 'view description', 'product.tab.description');
    manager.addDocument('en', 'product details', 'product.tab.description');

    // Intent: Wishlist Toggle
    manager.addDocument('en', 'add to wishlist', 'product.wishlist');
    manager.addDocument('en', 'save this item', 'product.wishlist');
    manager.addDocument('en', 'wishlist this product', 'product.wishlist');
    manager.addDocument('en', 'save product', 'product.wishlist');

    // Intent: Reset / Clear Catalog Filters
    manager.addDocument('en', 'clear filter', 'store.clear_filter');
    manager.addDocument('en', 'clear search', 'store.clear_filter');
    manager.addDocument('en', 'reset catalog', 'store.clear_filter');
    manager.addDocument('en', 'clear filters', 'store.clear_filter');

    // Intent: Assistant Toggle
    manager.addDocument('en', 'toggle continuous', 'assistant.continuous');
    manager.addDocument('en', 'continuous listening', 'assistant.continuous');
    manager.addDocument('en', 'activate continuous mode', 'assistant.continuous');

    // ==========================================
    // 2. TEACHING THE ANSWERS
    // ==========================================
    manager.addAnswer('en', 'greetings.hello', 'Hello! Welcome to VocoMart. How can I help you today?');
    manager.addAnswer('en', 'cart.add', 'Adding the item to your cart now.');
    manager.addAnswer('en', 'search.product', 'Searching the VocoMart catalog for you.');
    manager.addAnswer('en', 'admin.dashboard', 'Accessing Admin Command Center. Verifying credentials.');
    manager.addAnswer('en', 'order.status', 'Let me pull up your recent order history.');
    manager.addAnswer('en', 'cart.checkout', 'Taking you to the checkout page.');
    
    // NEW ANSWERS
    manager.addAnswer('en', 'admin.report', 'Calculating live store metrics now, sir.');
    manager.addAnswer('en', 'admin.product.new', 'Opening the inventory creation terminal.');
    manager.addAnswer('en', 'auth.logout', 'Ending your session safely. Goodbye.');
    manager.addAnswer('en', 'cart.clear', 'I have removed all items from your shopping cart.');
    
    // OMNI-VOICE ANSWERS
    manager.addAnswer('en', 'admin.inventory', 'Accessing inventory management.');
    manager.addAnswer('en', 'admin.suppliers', 'Loading supplier database.');
    manager.addAnswer('en', 'admin.coupons', 'Opening discount and coupon manager.');
    manager.addAnswer('en', 'admin.delivery', 'Accessing delivery rate configurations.');
    manager.addAnswer('en', 'admin.categories', 'Opening the categories management panel.');
    manager.addAnswer('en', 'admin.orders', 'Opening the store orders management module.');
    manager.addAnswer('en', 'chat.open', 'Connecting you to the live support module.');

    // ADVANCED USER ANSWERS
    manager.addAnswer('en', 'user.profile', 'Opening your profile settings.');
    manager.addAnswer('en', 'user.wishlist', 'Loading your wishlisted items.');
    manager.addAnswer('en', 'store.sale', 'Here are the best discounts available right now.');

    // TOUR & PRODUCT CONTROLS ANSWERS
    manager.addAnswer('en', 'tour.start', 'Starting the guided tour. Let me walk you through VocoMart.');
    manager.addAnswer('en', 'tour.stop', 'Tour closed. Let me know if you need anything else.');
    manager.addAnswer('en', 'tour.next', 'Moving to the next step.');
    manager.addAnswer('en', 'tour.prev', 'Going back to the previous step.');
    manager.addAnswer('en', 'product.tab.reviews', 'Opening customer reviews.');
    manager.addAnswer('en', 'product.tab.specifications', 'Opening product specifications.');
    manager.addAnswer('en', 'product.tab.description', 'Opening product description.');
    manager.addAnswer('en', 'product.wishlist', 'Toggling this item in your wishlist.');
    manager.addAnswer('en', 'store.clear_filter', 'Resetting catalog search and filters.');
    manager.addAnswer('en', 'assistant.continuous', 'Toggling continuous listening mode.');

    // Train and save the model
    await manager.train();
    manager.save();
    console.log("✅ VocoMart AI is fully trained with advanced intents and ready for commands!");
};

module.exports = { manager, trainVocoMartAI };