Chapter 4
System Modeling and Design




Chapter 4: System Modeling and Design

This chapter translates the requirements defined in Chapter 3 into a concrete system design. It presents the architectural blueprints, behavioral models, and database schemas that serve as the foundation for the implementation phase.

4.1 System Architecture

The system architecture of the Voice-Enabled E-Commerce Website follows a modular, layered pattern that separates concerns cleanly between the user-facing interface, the server-side processing engine, and the persistent data layer. This separation ensures that changes to one layer do not cascade unpredictably into the others, a principle that proved invaluable during the iterative development process when the voice recognition module required multiple rounds of refinement.

The Presentation Layer is a React.js Single Page Application (SPA) that runs entirely within the user's browser. This layer is responsible for rendering the visual interface, capturing voice input via the Web Speech API, managing client-side state through Redux Toolkit, and communicating with the backend through asynchronous HTTP requests. The SPA architecture described in Section 2.5.1 ensures that voice recognition sessions remain uninterrupted during page transitions, as no full-page reloads occur.

The Application Layer runs on a Node.js server utilizing the Express.js framework. This layer acts as the central nervous system of the platform, housing the business logic for order processing, inventory validation, authentication enforcement, and the Natural Language Processing (NLP) pipeline that interprets voice commands. All incoming requests pass through a middleware chain that handles Cross-Origin Resource Sharing (CORS), JSON body parsing with payload size limits, request timeout enforcement, and optional response caching for frequently accessed public endpoints. Protected routes are additionally filtered through JWT verification middleware and role-based authorization checks.

The Data Layer utilizes MongoDB Atlas, a cloud-hosted NoSQL database service, for persistent storage. The database is structured according to the Third Normal Form (3NF) principles discussed in Section 2.4.3, with fifteen distinct collections that store the application's data. Binary assets such as product images are externalized to Cloudinary's Content Delivery Network (CDN), with only the resulting URLs stored in the database documents. This architectural decision offloads bandwidth-intensive media serving from the application server and ensures that images are delivered to users from geographically proximate CDN nodes.

[INSERT FIGURE 4.1: Deployment and Component Architecture Diagram. Show three deployment nodes: (1) Client Browser containing React SPA, Redux Store, Web Speech API, and Socket.IO Client. (2) Node.js Application Server containing Express.js Framework, REST API Controllers, NLP Pipeline (Normalizer, Semantic Extractor, Intent Classifier, Action Resolver), Socket.IO Server, JWT Authentication Middleware, and Response Cache. (3) Cloud Services containing MongoDB Atlas (15 collections), Cloudinary CDN (image storage), and Gmail SMTP (email delivery). Draw labeled arrows showing HTTPS/REST between nodes 1 and 2, WebSocket between nodes 1 and 2, Mongoose/TLS between nodes 2 and 3 (MongoDB), HTTPS between nodes 2 and 3 (Cloudinary), and SMTP/TLS between nodes 2 and 3 (Gmail).]

A critical cross-cutting component is the Socket.IO real-time communication layer. Unlike standard HTTP request-response interactions, Socket.IO maintains a persistent, bidirectional connection between the browser and the server. This channel is used for two purposes: delivering live customer support chat messages between users and administrators, and broadcasting instant notifications to the admin dashboard when new orders are placed or new support messages arrive. The Socket.IO server shares the same HTTP server instance as Express.js, avoiding the complexity of managing separate server processes.

4.2 Design Methodology

The project followed an Agile-inspired Iterative Incremental Methodology that divided the total development effort into four distinct increments, each producing a demonstrable working version of the system.

The first increment, spanning approximately four weeks, established the Core E-Commerce Foundation. This phase delivered user registration and login with JWT authentication, the product catalog with CRUD operations, the shopping cart with Redux state management and localStorage persistence, and the complete order processing pipeline including stock verification, price freezing, and inventory deduction. By the end of this phase, the system could process a complete purchase lifecycle through the traditional graphical interface.

The second increment, also approximately four weeks, focused on Voice Integration. This was the most technically challenging phase. It involved implementing the Web Speech API interface in the VoiceAssistant React component, building the four-stage NLP pipeline on the backend (normalizer, semantic extractor, intent classifier, and action resolver), training the Node-NLP engine with shopping-domain intents and entities, and connecting the pipeline's output actions to frontend navigation, search, and cart operations. This phase required the most iteration; the normalizer dictionary was expanded three times based on observed speech recognition failures during informal testing sessions with classmates.

The third increment, spanning approximately three weeks, delivered the Administrative Dashboard. This phase created management interfaces for all fifteen entity types: products (with variant support), orders (with status lifecycle), customers, categories, suppliers, coupons, delivery zones, banners, announcements, refunds, and reviews. The financial reporting module with profit and loss calculations and CSV export capability was also built during this phase.

The fourth and final increment, approximately two weeks, focused on Polish, Optimization, and Testing. Activities included implementing React.lazy code splitting to reduce the initial JavaScript bundle, adding response caching for public API endpoints, converting database queries to use Mongoose's lean() method for read-only operations, refining the mobile responsive layouts (particularly the admin products page which was converted from a table to a card layout on small screens), and conducting the systematic testing described in Chapter 5.

This iterative approach proved essential for the voice module. Theoretical analysis alone could not predict the specific transcription errors that the Web Speech API would produce for Pakistani-accented English. Only through real-world testing could patterns like "admission" being transcribed instead of "admin" or "card" replacing "cart" be identified and addressed in the normalizer.

4.3 Use Case Diagram and Description

The Use Case Diagram captures the functional scope of the system from the perspective of its two primary actors: the Customer and the Administrator. Each use case represents a discrete, meaningful interaction that an actor can perform with the system.

[INSERT FIGURE 4.2: Main Use Case Diagram. Draw two stick figure actors: Customer (left) and Administrator (right). Draw a system boundary rectangle labeled "VocoMart Voice-Enabled E-Commerce System." Inside the boundary, draw the following use case ellipses grouped by area:

Customer Use Cases (left side):
- Register Account
- Login / Logout
- Browse Products
- Search Products by Voice
- View Product Details
- Manage Shopping Cart
- Apply Coupon Code
- Place Order (Checkout)
- Track Order Status
- Submit Product Review
- Request Refund
- Chat with Support

Administrator Use Cases (right side):
- Manage Products (CRUD)
- Manage Product Variants
- Process Orders (Update Status)
- View Financial Reports
- Manage Customers
- Manage Categories
- Manage Coupons
- Manage Suppliers
- Configure Delivery Zones
- Manage Marketing (Banners)
- Process Refund Requests
- Moderate Reviews
- Respond to Support Chat

Draw the following include relationships with dashed arrows:
- "Place Order" --include--> "Login / Logout"
- "Search Products by Voice" --include--> "Process NLP Pipeline"
- "Process Orders" --include--> "Send Email Notification"
- "Register Account" --include--> "Send Email Verification"]

4.3.1 Full-Dress Use Case: Voice-Assisted Product Search

To illustrate the depth of the voice interaction, the following full-dress use case describes the complete flow of a voice-based product search from the user's perspective through to system response.

Use Case Name: Voice-Assisted Product Search
Primary Actor: Customer
Stakeholders: Customer (wants quick, accurate results), System (needs to parse intent correctly)
Precondition: The user is on any page of the storefront. The browser has been granted microphone permission. The Web Speech API is supported by the user's browser.
Trigger: The user clicks the microphone button or has the Continuous Listening Mode toggled on.

Main Success Scenario:
1. The user speaks a natural language shopping command, such as "show me red sneakers under five thousand."
2. The browser's Web Speech API captures the audio stream from the microphone and transcribes it into a text string.
3. The VoiceAssistant React component receives the transcribed text and sends it as a POST request to the backend endpoint /api/ai/command, along with the selected language code.
4. The backend controller passes the raw text through the Normalizer module, which corrects predictable speech-to-text errors (e.g., replacing "card" with "cart" or fixing misspelled brand names).
5. The normalized text is processed by the Semantic Extractor, which identifies shopping-relevant entities: color ("red"), category ("sneakers" mapped to "Fashion"), and price constraint ("under 5000").
6. The Intent Pipeline runs its priority-ordered matchers. The Product Search Matcher (the catch-all) constructs a response with action type "SEARCH," the extracted query, and a filter object containing all identified entities.
7. The backend returns the response to the frontend.
8. The VoiceAssistant component dispatches a navigation action, redirecting the browser to the home page with query parameters applied (e.g., ?search=sneakers&category=Fashion&color=red&maxPrice=5000).
9. The Home page component reads these parameters and renders the filtered product grid.
10. Simultaneously, the VoiceAssistant speaks the reply text aloud using the browser's SpeechSynthesis API: "Searching in Fashion, color: red, under PKR 5,000."

Alternative Flows:
- 6a. If the Intent Pipeline's Exact Navigation Matcher identifies a navigation command (e.g., "go to cart"), the response action type is "NAVIGATE" with the target path, and the frontend navigates directly without performing a search.
- 6b. If the Cart Action Matcher identifies an add-to-cart command (e.g., "add laptop to cart"), the backend searches the product catalog for the best match and returns it as an "ADD_TO_CART" action. The frontend dispatches a Redux action to add the product to the cart state.
- 6c. If no matcher achieves sufficient confidence, the system defaults to the Product Search Matcher, ensuring the user always receives some meaningful response rather than an error.

Exception Flow:
- 2a. If the microphone permission is denied by the browser, the system displays a visual prompt instructing the user to enable microphone access in their browser settings.
- 4a. If the backend encounters an error during NLP processing, it returns a user-friendly error message ("My neural network is currently offline. Please try again.") rather than exposing technical details.

Postcondition: The user sees filtered product results on the screen and hears a spoken confirmation of the search parameters.

4.3.2 Full-Dress Use Case: Order Placement with Price Freezing

Use Case Name: Place Order with Price Snapshot
Primary Actor: Customer (Authenticated)
Precondition: The customer is logged in with a verified email. The shopping cart contains at least one item.

Main Success Scenario:
1. The customer navigates to the Checkout page (either by clicking the button or saying "proceed to checkout").
2. The system displays Step 1: Shipping Address Form. The customer enters their name, phone, address, city, province, and postal code.
3. The customer proceeds to Step 2: Payment Method Selection. Currently, Cash on Delivery (COD) is the only available option.
4. The customer confirms the order. The frontend sends a POST request to /api/orders with the shipping address and payment method.
5. The backend controller retrieves the customer's server-side cart from the database.
6. For each item in the cart, the controller queries the Product collection to verify current stock levels.
7. If all items have sufficient stock, the controller freezes each product's current selling price by recording it in the OrderItem's priceAtPurchase field.
8. The controller deducts the purchased quantity from each product's countInStock field.
9. The Order document is created with calculated totals (items price, shipping, discount, grand total).
10. OrderItem snapshot documents are created via batch insert.
11. The customer's cart is cleared from the database.
12. A Socket.IO event is emitted to the admin_alerts room, notifying connected administrators.
13. A confirmation email is sent to the customer's registered email address.
14. The frontend displays Step 3: Order Confirmation with the order ID and a tracking link.

Exception Flow:
- 6a. If any product has insufficient stock, the entire order is rejected with a descriptive error message. No stock deduction or order creation occurs (atomic operation).

4.4 Class, Sequence, and Activity Diagrams

This section presents the behavioral diagrams that model the dynamic interactions within the system. These diagrams complement the static structural models by illustrating how components collaborate to fulfill use cases.

4.4.1 Activity Diagram: Voice Command Processing Pipeline

[INSERT FIGURE 4.3: Activity Diagram for Voice Command Processing. Use UML activity diagram notation with the following flow:

Start (filled circle)
|
v
[User Activates Microphone] (action node)
|
v
[Browser Captures Audio Stream] (action node)
|
v
[Web Speech API Transcribes Audio to Text] (action node)
|
v
[Frontend Sends Transcription to /api/ai/command] (action node)
|
v
--- Fork Bar ---
|
v
[Stage 1: Normalize Text] (action node, annotated: "Fix STT errors: card->cart, admission->admin, leptop->laptop")
|
v
[Stage 2: Extract Semantic Entities] (action node, annotated: "Identify: brand, color, price range, category, gender, occasion")
|
v
[Stage 3: Run Intent Pipeline] (action node)
|
v
<Diamond: Intent Matched with High Confidence?>
|                          |
Yes                        No
|                          |
v                          v
<Diamond: Action Type?>    [Default to Product Search]
|     |     |     |              |
NAV  SRCH  CART  CHAT            |
|     |     |     |              |
v     v     v     v              v
[Navigate] [Filter] [Add Item] [Open Chat]
|     |     |     |              |
--- Merge ---                    |
|                                |
v <-------------------------------
[Stage 4: Resolve Action and Build Response]
|
v
[Return JSON Response to Frontend]
|
v
[Frontend Executes Action + Speaks Reply via TTS]
|
v
End (filled circle with border)]

4.4.2 Sequence Diagram: Order Placement Flow

[INSERT FIGURE 4.4: Sequence Diagram for Order Placement. Use UML sequence diagram notation with the following lifelines (vertical bars):

1. Customer
2. React Frontend
3. Express API Server
4. Auth Middleware
5. Order Controller
6. Cart Model (MongoDB)
7. Product Model (MongoDB)
8. Order Model (MongoDB)
9. OrderItem Model (MongoDB)
10. Socket.IO Server
11. Email Service (Nodemailer)

Message sequence (horizontal arrows between lifelines):

Customer -> React Frontend: "Click Place Order"
React Frontend -> Express API Server: POST /api/orders {shippingAddress, paymentMethod} [with JWT in header]
Express API Server -> Auth Middleware: Verify JWT Token
Auth Middleware --> Express API Server: req.user = decoded user
Express API Server -> Order Controller: addOrderItems(req, res)
Order Controller -> Cart Model: Cart.findOne({ user: req.user._id })
Cart Model --> Order Controller: return cart with cartItems[]
loop [for each cartItem]
    Order Controller -> Product Model: Product.findById(item.product)
    Product Model --> Order Controller: return product (check stock)
    alt [stock < qty]
        Order Controller --> Express API Server: 400 "Insufficient stock"
    end
    Order Controller -> Product Model: product.countInStock -= qty; product.save()
end
Order Controller -> Order Model: Order.create({ user, totals, shippingAddress, status: 'Processing' })
Order Model --> Order Controller: return created order
Order Controller -> OrderItem Model: OrderItem.insertMany(snapshots with priceAtPurchase)
Order Controller -> Cart Model: Cart.deleteOne({ user: req.user._id })
Order Controller -> Socket.IO Server: io.to('admin_alerts').emit('new_order_alert', orderData)
Order Controller -> Email Service: sendEmail({ to: user.email, subject: 'Order Confirmed' })
Order Controller --> Express API Server: 201 Created + order JSON
Express API Server --> React Frontend: HTTP 201 Response
React Frontend --> Customer: Display Order Confirmation (Step 3)]

4.4.3 Sequence Diagram: Voice Command Processing

[INSERT FIGURE 4.5: Sequence Diagram for Voice Command Flow. Lifelines:

1. User
2. Browser (Web Speech API)
3. VoiceAssistant Component (React)
4. Express API Server
5. Normalizer Module
6. Semantic Extractor Module
7. Intent Pipeline Module
8. NLP Engine (Node-NLP)
9. Action Resolver

Message sequence:
User -> Browser: Speaks "show me red shoes under 3000"
Browser -> VoiceAssistant: onresult event with transcript text
VoiceAssistant -> Express API Server: POST /api/ai/command { command: "show me red shoes under 3000" }
Express API Server -> Normalizer: normalize("show me red shoes under 3000")
Normalizer --> Express API Server: "show me red shoes under 3000" (no corrections needed)
Express API Server -> Semantic Extractor: extractSemantics(normalizedText, categories, brands)
Semantic Extractor --> Express API Server: { color: "red", category: "Fashion", priceMax: 3000, cleanQuery: "shoes" }
Express API Server -> Intent Pipeline: runPipeline({ normalizedText, extracted, user })
Intent Pipeline -> Intent Pipeline: Check Exact Nav Matcher (no match)
Intent Pipeline -> Intent Pipeline: Check Admin Matcher (no match)
Intent Pipeline -> Intent Pipeline: Check Cart Matcher (no match)
Intent Pipeline -> Intent Pipeline: Skip NLP (hasProductKeywords = true)
Intent Pipeline -> Intent Pipeline: Run Search Matcher (catch-all)
Intent Pipeline --> Express API Server: { action: "SEARCH", query: "shoes", filters: {...}, reply: "Searching..." }
Express API Server --> VoiceAssistant: JSON response
VoiceAssistant -> VoiceAssistant: Navigate to /?search=shoes&color=red&maxPrice=3000
VoiceAssistant -> Browser: speechSynthesis.speak("Searching in Fashion, color red, under PKR 3,000")]

4.4.4 Activity Diagram: User Registration and Email Verification

[INSERT FIGURE 4.6: Activity Diagram for Registration. Flow:

Start -> [User fills registration form (name, email, password)] -> [Frontend validates input] -> <Valid?> -- No --> [Show validation errors] -> loop back
                                                                                                   |
                                                                                                  Yes
                                                                                                   |
                                                                                                   v
[POST /api/users with registration data] -> [Backend checks if email exists] -> <Email taken?> -- Yes --> [Return 400: User already exists]
                                                                                     |
                                                                                    No
                                                                                     |
                                                                                     v
[Hash password with bcrypt (10 salt rounds)] -> [Create User document in MongoDB] -> [Generate verification token] -> [Hash token with SHA-256, store in DB with 10-min expiry] -> [Send email with verification link via SMTP] -> [Return success response] -> [Frontend shows "Check your email" message]
                                                                                                                                                                                                                                   |
                                                                                                                                                                                                                                   v
[User clicks link in email] -> [GET /api/users/verify/:token] -> [Backend hashes received token] -> <Hash matches stored hash AND not expired?> -- No --> [Return 400: Invalid/expired token]
                                                                                                                                                    |
                                                                                                                                                   Yes
                                                                                                                                                    |
                                                                                                                                                    v
[Set user.isVerified = true, clear token fields] -> [Return success] -> [Frontend shows "Email verified, please login"] -> End]

4.5 Database Design

The database design implements a carefully structured document model within MongoDB that adheres to the normalization principles discussed in the literature review. While MongoDB is classified as a NoSQL database and does not enforce relational schemas by default, this project intentionally imposes a structured design using Mongoose's Object Data Modeling (ODM) library to achieve the data integrity benefits of the Third Normal Form (3NF) within a document-oriented paradigm.

4.5.1 Design Philosophy: Embedding vs. Referencing

Two fundamental strategies exist for relating data in MongoDB: embedding (storing related data as nested sub-documents within a parent document) and referencing (storing a foreign key ObjectId that points to a separate collection). Our design applies each strategy based on specific criteria.

Embedding is used when the related data is always accessed together with its parent, is not independently queried across the collection, and has a bounded cardinality. In our design, product variants (color, size, additional price, stock), product specifications (key-value pairs), and the embedded reviews array within the Product document all follow the embedding pattern. Cart items are similarly embedded within the Cart document because the cart is always loaded as a complete unit.

Referencing is used when related entities have independent lifecycles, are queried separately, or when embedding would cause the parent document to grow without bound. Orders reference Users through an ObjectId because user data changes (profile updates) should not require updating every historical order. OrderItems reference both their parent Order and the source Product through ObjectIds, enabling the critical Price Snapshot pattern where the priceAtPurchase field preserves the product's selling price at the exact moment of purchase, insulating historical financial records from future price modifications.

4.5.2 Entity-Relationship Diagram

[INSERT FIGURE 4.7: Entity-Relationship (ER) Diagram. Draw entity boxes for all fifteen collections with their key attributes listed inside. Show relationships with standard ER cardinality notation (1, M, 0..1).

Entities and their key attributes:
- User: {_id, name, email, password, phone, isAdmin, isVerified, isBlocked, role}
- Product: {_id, name, price, cost_price, image, images[], brand, countInStock, colors[], sizes[], variants[], category(FK), supplier(FK)}
- Category: {_id, name, slug, image, voice_alias, subcategories[], isActive}
- Supplier: {_id, name, contact_person, phone, email, address, brand_name}
- Order: {_id, user(FK), totalPrice, itemsPrice, shippingPrice, discountAmount, shippingAddress{}, status, isPaid, isDelivered, couponApplied(FK)}
- OrderItem: {_id, order(FK), product(FK), name, qty, color, size, priceAtPurchase}
- Cart: {_id, user(FK, unique), cartItems[{product(FK), name, image, color, size, qty}]}
- Coupon: {_id, code, type, value, minOrderValue, usageLimit, usedCount, expiresAt, isActive}
- Review: {_id, product(FK), user(FK), rating, title, body, isApproved}
- ChatMessage: {_id, sender(FK), receiver(FK), message, room, isRead}
- Banner: {_id, imageUrl, title, subtitle, ctaText, ctaLink, displayOrder}
- Announcement: {_id, text, link, isActive}
- DeliveryZone: {_id, zoneName, cities[], baseRate, perKgRate, estimatedDays}
- DeliveryRate: {_id, region, baseCharge, freeShippingThreshold, isActive}
- Refund: {_id, order(FK), customer(FK), reason, proofImages[], status, adminNote}

Relationships:
- User (1) ---creates--- (M) Order
- Order (1) ---contains--- (M) OrderItem
- OrderItem (M) ---references--- (1) Product
- Product (M) ---belongs to--- (1) Category
- Product (M) ---sourced from--- (0..1) Supplier
- User (1) ---owns--- (0..1) Cart
- User (1) ---writes--- (M) Review
- Review (M) ---about--- (1) Product
- User (1) ---sends--- (M) ChatMessage
- Order (1) ---may have--- (0..1) Refund
- Refund (M) ---filed by--- (1) User
- Order (0..1) ---applies--- (0..1) Coupon]

4.5.3 Key Design Decisions

The Order-OrderItem Separation is the most consequential design decision in the database schema. When a customer places an order, the system does not merely store a reference to the product and its current price. Instead, it creates an independent OrderItem document that contains a complete snapshot of the product details at the time of purchase: the name, image URL, selected color and size variants, quantity, and most critically, the priceAtPurchase value. This means that if the administrator later changes the product's price (whether increasing it for inflation or decreasing it for a sale), every historical order record retains the exact price that the customer actually paid. Without this separation, financial reports would produce inaccurate totals, and disputes about pricing would be impossible to resolve.

The Cart as a Separate Collection decision reflects a similar concern for operational efficiency. Rather than embedding the cart as a sub-document within the User document (which would require loading the entire user record every time the cart is accessed), a standalone Cart collection with a unique constraint on the user field allows cart operations to be performed without touching the user document at all. When an order is placed, clearing the cart is a simple deleteOne operation on the Cart collection rather than an update to the User document.

The Coupon Usage Tracking pattern maintains a usedCount field on the Coupon document that is incremented each time a coupon is successfully applied to an order. This counter is compared against the usageLimit field to enforce redemption caps, preventing coupon abuse without requiring a separate audit table.

4.6 User Interface Design

The user interface follows a design language centered on clarity, accessibility, and visual hierarchy. The color palette is anchored by two primary accent colors: Pakistan Green (#0F5132), used for navigation elements and primary actions, and Amber Gold (#D97706), used for highlights and call-to-action buttons. The background employs a light Slate tone (#F8FAFC) that provides sufficient contrast for readability while avoiding the harshness of pure white.

4.6.1 Customer Interface Wireframes

[INSERT FIGURE 4.8: Customer Interface Wireframes. Include three wireframe sketches (hand-drawn or digital wireframe style, NOT screenshots):

(a) Homepage Layout: Show a full-width hero banner area at the top, a horizontal category pill strip below it, a "Flash Sale" section with a countdown timer, and a responsive product grid (4 columns on desktop, 2 on mobile). Mark the position of the Voice Assistant button cluster at the bottom-right corner.

(b) Product Detail Page Layout: Show a two-column layout. Left column contains a large main image with a thumbnail strip below it. Right column contains the product title, brand, star rating, price with discount badge, color swatch selector, size pill selector, quantity stepper, "Add to Cart" and "Buy Now" buttons, delivery estimate, and seller card. Below both columns, show a tabbed section for Description, Specifications, Shipping, and Reviews.

(c) Checkout Flow Layout: Show three steps with a progress indicator at the top. Step 1 shows a shipping address form. Step 2 shows payment method selection (COD highlighted). Step 3 shows an order confirmation card with order ID and tracking link.]

4.6.2 Admin Interface Wireframes

[INSERT FIGURE 4.9: Admin Interface Wireframes. Include two wireframe sketches:

(a) Admin Dashboard Desktop Layout: Show a 240px sidebar on the left with 14 navigation items (Dashboard, Products, Orders, Customers, Profit & Loss, Reviews, Coupons, Categories, Suppliers, Delivery, Marketing, Refunds, Support). The sidebar has a collapse/expand toggle at the bottom. The top bar contains the page title, notification bell with badge, and user avatar with dropdown. The main content area fills the remaining space.

(b) Admin Products Mobile Layout: Show the same page on a 375px viewport. The sidebar is hidden (accessible via hamburger menu). Products are displayed as individual cards rather than table rows. Each card shows a product thumbnail, name, category, price, stock level, status badge, and three action icon buttons (Edit, Toggle Active, Delete).]

4.6.3 Voice Assistant Interface

The Voice Assistant is designed as a floating widget anchored to the bottom-right corner of every page, ensuring it remains accessible regardless of the user's current view. The widget consists of three stacked circular buttons:

The Main Microphone Button is the largest element (64px diameter), rendered with a gradient from Pakistan Green to Amber Gold when idle. When the user taps it and the system enters listening mode, the button transitions to solid red with a pulsing animation, providing immediate visual feedback that the microphone is active. A dashed rotating border animation surrounds the button when idle, drawing the user's attention to the voice interaction option.

The Continuous Listening Toggle is a smaller button (40px diameter) positioned above the main button. When activated, it turns amber and displays a pulsing Radio icon, indicating that the system will automatically restart listening after each command-response cycle without requiring the user to press the microphone button again. This mode enables truly hands-free operation.

The Language Selector is another 40px button that cycles through three supported languages (English, Urdu, Hindi) when tapped. It displays a Globe icon and provides spoken confirmation of the selected language.

When a voice command is being processed, a speech bubble appears above the button cluster. This bubble displays the transcribed text in italics (so the user can verify what the system heard), a "Processing..." indicator with a spinning animation during backend communication, and the assistant's response text in bold once processing completes.


Chapter 5
System Implementation and Testing




Chapter 5: System Implementation and Testing

This chapter describes the coding process, the development environment, and the testing methodologies employed to validate the system's functionality, security, and performance.

5.1 Implementation Environment

The system was developed and tested using the hardware and software configuration detailed in Table 5.1.

Table 5.1: Implementation Environment Specifications

Component              | Specification
-----------------------|---------------------------------------------
Operating System       | Windows 10 Pro (64-bit)
Processor              | Intel Core i5
RAM                    | 16 GB DDR4
Code Editor            | Visual Studio Code 1.90+
Node.js Version        | v20.x LTS
Package Manager        | npm v10.x
Database               | MongoDB Atlas (M0 Free Tier, Shared Cluster)
Image Storage          | Cloudinary (Free Tier, 25GB)
Email Service          | Gmail SMTP with App Password
Frontend Build Tool    | Vite 7.2.4
Backend Framework      | Express.js 5.1.0
Frontend Framework     | React 19.2.0
Version Control        | Git 2.44+ with GitHub
API Testing            | Postman Desktop Application
Browser Testing        | Google Chrome 125+, Microsoft Edge 125+

5.2 Coding and Integration

The project's codebase is organized as a monorepo containing two independent applications: the backend (Node.js/Express server) and the frontend (React SPA). This separation allows each application to be developed, built, and deployed independently while communicating exclusively through the REST API and WebSocket protocols.

5.2.1 Backend Code Organization

The backend directory structure follows a modular convention that mirrors the architectural layers described in Chapter 4:

- models/ (15 files): Each file defines a Mongoose schema for one MongoDB collection. Schemas enforce field types, required constraints, default values, and references to other collections through ObjectId fields. The Order model uses Mongoose's virtual property to establish a relationship with OrderItems without storing item IDs directly on the order document.

- controllers/ (13 files): Each controller file contains the business logic for one functional domain. Controller functions are wrapped in the express-async-handler utility, which catches asynchronous errors and forwards them to Express's error handling middleware, preventing unhandled promise rejections from crashing the server process.

- routes/ (15 files): Route files map URL patterns and HTTP methods to controller functions. Middleware chains are declared at the route level, so each endpoint explicitly specifies its authentication and authorization requirements. For example, the product listing route (GET /api/products) requires no authentication, while the product creation route (POST /api/products) requires both the protect middleware (JWT verification) and the admin middleware (role check).

- middleware/ (2 files): The authMiddleware file exports two functions. The protect function extracts the JWT from the Authorization header, verifies it against the server secret, decodes the user ID, fetches the corresponding user document from the database, and attaches it to req.user for downstream handlers. The admin function checks whether req.user.isAdmin is true. The performanceMiddleware file provides response caching and request timeout utilities.

- ai/ (4 files): The NLP pipeline modules. The normalizer.js file contains the word-level and phrase-level correction dictionaries. The semanticExtractor.js file implements entity extraction logic for prices, colors, brands, categories, genders, occasions, and product attributes. The intentPipeline.js file implements the priority-ordered matcher chain. The nlpBrain.js file manages the Node-NLP engine, including training data definition and model persistence.

- config/db.js: A single file that establishes the MongoDB connection using Mongoose's connect method with the connection string from the MONGO_URI environment variable.

- utils/sendEmail.js: A utility function that creates a Nodemailer transporter using Gmail SMTP credentials and sends HTML-formatted emails. The function uses a singleton pattern for the transporter instance to avoid creating a new SMTP connection for every email.

5.2.2 Frontend Code Organization

The frontend directory structure organizes code by architectural concern:

- pages/ (24 files): Each file is a React component that represents a full-screen view corresponding to a URL route. There are 11 customer-facing pages (Home, ProductDetails, Cart, Checkout, Login, Register, Profile, OrderTracking, ForgotPassword, ResetPassword, VerifyEmail) and 13 admin pages (Dashboard, Products, ProductForm, Orders, Customers, Categories, Coupons, Suppliers, Delivery, Marketing, Refunds, Reviews, Support).

- components/ (8 files): Reusable UI components shared across multiple pages. The VoiceAssistant component (474 lines) manages the entire speech recognition lifecycle. The Navbar component (1140 lines) implements the navigation bar with search, categories, and user menu. The ChatWidget component handles the real-time support chat interface.

- redux/cartSlice.js: The Redux Toolkit slice that manages the shopping cart state. It defines six actions (addToCart, removeFromCart, updateQuantity, setCoupon, clearCoupon, clearCart) and synchronizes state changes with localStorage for persistence across browser sessions. Cart items are identified by a composite key combining the product ID, selected color, and selected size, allowing the same product in different variants to coexist in the cart as separate line items.

- styles/: Styled Components definition files that separate CSS-in-JS styling from component logic.

- context/CartDrawerContext.jsx: A React Context provider that manages the open/closed state of the sliding cart drawer, making this UI state accessible to both the cart drawer component and any button or voice command that needs to trigger it.

5.2.3 Integration Strategy

Frontend-backend integration relies on a single environment variable (VITE_BACKEND_URL) that configures the base URL for all API calls. During development, the React development server runs on port 5173 while the Express server runs on port 5000. In production, the compiled React assets can be served from any static hosting service, with the environment variable pointing to the production API server.

All API calls use Axios as the HTTP client. A global Axios interceptor is configured in App.jsx to catch 401 (Unauthorized) responses from any endpoint. When a 401 is detected (indicating an expired or invalid JWT), the interceptor automatically clears the stored user data from localStorage and redirects to the login page, providing a consistent session expiration experience across the entire application.

5.3 Module-wise Implementation

5.3.1 Authentication and Security Module

The authentication system implements a stateless JWT-based approach. When a user submits valid login credentials, the backend verifies the password against the stored bcrypt hash using a timing-safe comparison that prevents timing-based side-channel attacks. Upon successful verification, a JWT is generated containing the user's database ID, signed with the server-side JWT_SECRET environment variable, and returned to the frontend along with the user's profile data (name, email, isAdmin flag). The frontend stores this bundle in localStorage and attaches the token to the Authorization header of every subsequent API request.

The password reset mechanism generates a cryptographically random 20-byte token using Node.js's built-in crypto module. This token is hashed with SHA-256 before storage in the user's database record, alongside a 10-minute expiration timestamp. The unhashed token is sent to the user's email within a clickable URL. When the user clicks the link, the backend hashes the received token and compares it against the stored hash. This approach ensures that even if the database is compromised, stored reset tokens cannot be used without intercepting the original email.

Email verification follows the same cryptographic pattern: a verification token is generated upon registration, the hash is stored, and the original token is emailed. The user's isVerified flag transitions to true only after successful hash comparison, ensuring that accounts cannot be verified without access to the registered email address.

Role-Based Access Control (RBAC) is implemented through the admin middleware function. This function checks the isAdmin boolean field on the authenticated user document. All administrative endpoints are protected by chaining both the protect middleware (for authentication) and the admin middleware (for authorization) in their route definitions.

5.3.2 Product and Inventory Module

The Product model supports a flexible schema that accommodates diverse product types. Core fields include the product name, selling price, cost price (hidden from customers, used for profit calculations), brand name, stock count, and an isActive flag for soft-deletion. The variant system is implemented as an embedded array within the product document, where each variant object contains a color, a size, an additional price adjustment (which is added to the base price when that variant is selected), and a variant-specific stock count.

Product images flow through a two-stage upload pipeline. The Multer middleware handles multipart form data parsing and applies file size validation (limiting uploads to prevent resource exhaustion attacks). The validated file is then uploaded to Cloudinary's API, which returns a CDN-hosted URL. This URL is stored in the product's image field (for the primary image) or appended to the images array (for gallery images).

The public product listing endpoint (/api/products) supports multi-criteria filtering through URL query parameters. The controller builds a MongoDB filter object dynamically based on the presence of category, brand, keyword, price range, and featured flag parameters. Keyword searches split the query into individual words and construct a compound filter requiring each word to match at least one searchable field (name, description, or voice_Keywords). Results are paginated (defaulting to 50 items per page) and sorted by creation date descending. All listing queries use Mongoose's lean() method, which returns plain JavaScript objects instead of full Mongoose document instances, reducing memory consumption and JSON serialization time by approximately 30 percent based on our benchmarks.

5.3.3 Voice Commerce Module

The voice commerce module is the central innovation of this project, spanning both the frontend VoiceAssistant component and the backend NLP pipeline. The complete flow from spoken word to system action involves coordination between browser APIs, React state management, HTTP communication, and four distinct backend processing stages.

On the frontend, the VoiceAssistant component initializes a SpeechRecognition instance configured for the currently selected language (defaulting to English). The component manages three interaction modes: single command (user presses microphone, speaks, receives response), continuous listening (system automatically restarts recognition after each response, enabling hands-free operation), and form filling (when focused on an input field with a data-voice-field attribute, dictated text is inserted directly into the field).

When the SpeechRecognition API produces a result, the onresult handler captures the transcribed text and initiates an HTTP POST request to the backend's /api/ai/command endpoint. The request includes the raw transcription, the selected language code, and (if available) the user's JWT token for authenticated features such as order status queries.

On the backend, the AI controller orchestrates the four pipeline stages:

Stage 1 (Normalization): The normalizer applies corrections in two passes. First, phrase-level regex patterns handle multi-word corrections such as converting "check out" to "checkout," "go to admission" to "go to admin," or "add to call" to "add to cart." Second, word-level dictionary lookups replace individual misheard words: "card" becomes "cart," "leptop" becomes "laptop," "costumer" becomes "customer," and Urdu shopping phrases are transliterated to their English equivalents ("chahiye" becomes "i want," "dikhao" becomes "show me," "sasta" becomes "budget").

Stage 2 (Semantic Extraction): The extractor analyzes the normalized text against multiple entity categories simultaneously. Price extraction uses regex patterns that detect numeric values adjacent to currency indicators (PKR, rupees, hazar, lakh) and range keywords (under, above, between). Color extraction matches against a palette of fourteen standard colors. Brand matching compares words against both a static list of well-known brands (Dell, HP, Apple, Samsung, Nike, Adidas, and others) and the dynamically loaded brand values from the product catalog. Category inference maps product-type keywords to their parent categories using the voice_alias field defined on each Category document in the database.

Stage 3 (Intent Classification): The intent pipeline runs a prioritized chain of five matchers, stopping at the first match that achieves sufficient confidence. The Exact Navigation Matcher uses regex patterns for commands with clear structural keywords like "go to cart," "proceed to checkout," or "fill my address." The Admin Navigation Matcher handles fifteen admin-specific patterns including "show customers," "manage orders," "add new product," and "open marketing." The Cart Action Matcher identifies add-to-cart requests by detecting patterns like "add [product name] to cart" and extracting the product name. The NLP Matcher passes the text through the trained Node-NLP engine, accepting classifications only when the confidence score exceeds 0.75. The Product Search Matcher serves as the guaranteed catch-all, constructing a search query from whatever entities the semantic extractor identified.

Stage 4 (Action Resolution): The resolver converts the pipeline's classification into the final API response. For ORDER_STATUS actions, it queries the user's most recent order from the database and includes tracking information. For ADD_TO_CART_SEARCH actions, it searches the product catalog using the extracted product name and returns the best-matching product document. For all action types, the response includes an action string (NAVIGATE, SEARCH, ADD_TO_CART, OPEN_CHAT, LOGOUT, CLEAR_CART, or NONE), an optional target URL, and a human-readable reply string.

Back on the frontend, the VoiceAssistant component processes the response by dispatching the appropriate action: calling React Router's navigate function for NAVIGATE actions, dispatching a Redux addToCart action for ADD_TO_CART, constructing query parameters and navigating to the home page for SEARCH actions, or programmatically clicking UI elements for OPEN_CHAT. For all response types, the reply text is spoken aloud through the browser's SpeechSynthesis API, completing the interaction cycle.

5.3.4 Real-Time Communication Module

The real-time chat system establishes persistent WebSocket connections between browsers and the server using the Socket.IO library. The server-side Socket.IO instance shares the HTTP server with Express.js, allowing both protocols to run on a single port.

When a customer opens the chat widget, the frontend Socket.IO client connects to the server and emits a join_room event with a room identifier formatted as "support_{userId}." This room-based architecture ensures that messages from one customer conversation are not broadcast to other customers. When an administrator loads the admin dashboard, the Socket.IO client joins the "admin_alerts" room, which is used for cross-cutting notifications.

Message flow follows this sequence: the sender emits a send_message event containing the message text, sender ID, receiver ID, and room name. The server handler saves the message to the ChatMessage collection, populates the sender's profile information through Mongoose's populate method, and broadcasts the enriched message to all sockets in the room via a receive_message event. If the message originates from a customer (indicated by a null receiver, meaning it is addressed to general support), the server additionally emits a new_support_message event to the admin_alerts room. The admin dashboard's notification system listens for these events and adds them to a notification list displayed in a dropdown panel under the bell icon in the header.

5.3.5 Order Processing and Financial Module

The order creation process is the most critical transactional operation in the system, requiring atomicity to prevent inventory inconsistencies. The controller retrieves the user's server-side cart, validates stock availability for every item, freezes prices, deducts inventory, creates the order and order item records, clears the cart, emits real-time notifications, and sends confirmation email. All these operations are wrapped in Express's async handler to ensure that any database error is properly caught and reported to the client as a structured error response rather than causing an unhandled promise rejection.

The financial reporting module aggregates data from the Order, OrderItem, and Refund collections to compute business metrics. Gross revenue is calculated from delivered orders. Total refunds are summed from processed refund records. Net revenue is the difference between gross revenue and total refunds. Pending revenue aggregates orders still in "Processing" or "Shipped" status. Lost sales tallies cancelled orders. The administrator can export a detailed financial report as a CSV file filtered by date range, with each row containing the order ID, customer name, date, status, item total, shipping cost, discount, grand total, and refund amount.

5.4 Testing Objectives and Techniques

Testing pursued five distinct objectives: verifying functional correctness of all features specified in Table 3.1, validating voice recognition accuracy across languages and command types, confirming security controls against unauthorized access, assessing performance under expected load, and evaluating usability through real user feedback.

Four testing techniques were employed. Black-box functional testing of API endpoints was conducted using Postman, with organized test collections covering each route module. Each endpoint was tested with valid inputs, boundary values, and deliberately invalid inputs to verify both success paths and error handling. User Acceptance Testing (UAT) involved eight volunteer testers who each executed 20 predefined voice commands across four categories: simple navigation (5 commands), attributed product search (5 commands), mixed Urdu-English commands (5 commands), and admin operations (5 commands). Security testing focused on three attack vectors: accessing protected endpoints without a token, accessing another user's data with a valid token (horizontal privilege escalation), and performing admin operations with a customer token (vertical privilege escalation). Performance testing measured API response times using Chrome DevTools Network panel, with 100 sequential requests per endpoint to calculate averages.

5.5 Test Cases and Results

Table 5.2: Test Cases and Results

TC-ID | Description                              | Input                              | Expected Result                        | Actual Result                      | Status
------|------------------------------------------|------------------------------------|-----------------------------------------|------------------------------------|-------
TC-01 | Register with valid data                 | Name, email, password              | User created, verification email sent   | User created, email sent           | Pass
TC-02 | Register with existing email             | Duplicate email                    | 400: User already exists                | 400 error returned                 | Pass
TC-03 | Login with correct credentials           | Valid email + password              | JWT token returned with user data       | Token returned                     | Pass
TC-04 | Login with wrong password                | Valid email, wrong password         | 401: Invalid credentials                | 401 error returned                 | Pass
TC-05 | Access admin endpoint as customer        | Customer JWT token                  | 401: Not authorized as admin            | 401 returned                       | Pass
TC-06 | Access another user's order              | User A token, User B order ID      | 403: Forbidden                          | 403 returned                       | Pass
TC-07 | Password reset flow                      | Forgot password email submission   | Reset email sent, token works           | Email sent, password reset works   | Pass
TC-08 | Voice: "go to cart"                      | Spoken English command              | Navigate to /cart page                  | Navigated correctly                | Pass
TC-09 | Voice: "show me red shoes"               | Spoken English command              | Search with color: red filter           | Results filtered correctly         | Pass
TC-10 | Voice: "proceed to checkout"             | Spoken English command              | Navigate to /checkout                   | Navigated correctly                | Pass
TC-11 | Voice: "mujhe laptop dikhao"             | Urdu-English mix                    | Search for laptops                      | Searched laptops                   | Pass
TC-12 | Voice: "sasta phone chahiye"             | Urdu-English mix                    | Budget phone search                     | Budget filter applied              | Pass
TC-13 | Voice: "go to admin panel"               | Admin user                          | Navigate to /admin/dashboard            | Navigated correctly                | Pass
TC-14 | Voice: "show me customers"               | Admin user                          | Navigate to /admin/customers            | Navigated correctly                | Pass
TC-15 | Voice: "add new product"                 | Admin user                          | Navigate to /admin/products/new         | Navigated correctly                | Pass
TC-16 | Add product to cart with variant          | Product + color + size selection   | Item added with correct variant data    | Added correctly                    | Pass
TC-17 | Apply valid coupon code                  | Active, unused coupon code          | Discount applied to total               | Discount displayed                 | Pass
TC-18 | Apply expired coupon                     | Expired coupon code                 | Error: Coupon expired                   | Error displayed                    | Pass
TC-19 | Place order: insufficient stock          | Qty exceeds available stock         | Error: Insufficient stock               | Error shown, order not created     | Pass
TC-20 | Place order: valid cart                  | Cart with available items           | Order created, stock deducted, cart cleared, email sent | All operations completed | Pass
TC-21 | Order price freeze verification          | Place order, then change product price | Historical order retains original price | Original price preserved         | Pass
TC-22 | Public order tracking                    | Order ID in URL                     | Tracking timeline displayed             | Timeline shown correctly           | Pass
TC-23 | Real-time chat message                   | Customer sends message              | Message appears in admin inbox instantly | Appeared in real-time              | Pass
TC-24 | Admin: Create promotional banner         | Title, image URL, CTA link          | Banner saved, appears on homepage slider | Banner displayed on homepage      | Pass
TC-25 | Admin: Update order status to Shipped    | Change status + add tracking ID    | Status updated, email sent to customer  | Status updated, email sent         | Pass
TC-26 | Mobile responsive: Admin products        | View on 375px viewport              | Card layout displayed                   | Card layout rendered               | Pass
TC-27 | Cart product link click                  | Click product image in cart         | Navigate to product detail page         | Navigated correctly                | Pass
TC-28 | Supplier CRUD operations                 | Create, read, delete supplier       | Supplier managed successfully           | All operations completed           | Pass

5.6 System Evaluation and Validation

5.6.1 Voice Recognition Accuracy

The voice recognition pipeline was evaluated through the User Acceptance Testing described in Section 5.4. Eight volunteers issued 20 commands each, yielding 160 total command instances across four categories.

Table 5.3: Voice Recognition Accuracy by Command Category

Command Category             | Total Commands | Correctly Executed | Accuracy
-----------------------------|----------------|--------------------|---------
Simple Navigation (English)  | 40             | 36                 | 90%
Product Search with Attributes (English) | 40  | 31                 | 78%
Mixed Urdu-English Commands  | 40             | 29                 | 72%
Admin Panel Operations       | 40             | 35                 | 88%
Overall                      | 160            | 131                | 82%

Failure analysis identified three primary causes. Incorrect transcription by the Web Speech API accounted for approximately 60 percent of all failures. These are cases where the browser's speech engine produced text that significantly differed from what the user actually said, and where the difference was not predictable enough to be caught by the normalizer. For example, the word "checkout" was occasionally transcribed as "check out" (which our normalizer handles) but also as "chick art" or "Czech out" (which it does not). Unrecognized domain vocabulary, particularly brand names and product-specific terms not present in the normalizer dictionary, caused approximately 25 percent of failures. Incorrect intent classification by the NLP engine, where the text was correctly transcribed and normalized but the wrong intent was selected, accounted for the remaining 15 percent.

The highest accuracy was achieved for simple navigation commands (90 percent), which consist of short phrases with distinctive keywords that are resilient to minor transcription variations. The regex patterns for these commands (e.g., matching any occurrence of "go to cart," "open cart," or "show cart" regardless of surrounding words) provide robust matching even when the transcription includes unexpected filler words. The lowest accuracy was for mixed Urdu-English commands (72 percent), where the Web Speech API's English-language acoustic model frequently misinterprets Urdu phonemes. For instance, "dikhao" (show me) was sometimes transcribed as "the cow" or "decree," neither of which the normalizer can reliably correct without risking false positive matches.

5.6.2 Performance Metrics

API response times were measured using Chrome DevTools Network panel, with 100 sequential requests per endpoint to compute averages and 95th percentile values.

Endpoint                          | Average Response | 95th Percentile
----------------------------------|------------------|----------------
GET /api/categories (cached)      | 45 ms            | 78 ms
GET /api/products (page 1)        | 85 ms            | 142 ms
GET /api/products/:id             | 120 ms           | 198 ms
POST /api/ai/command              | 180 ms           | 310 ms
POST /api/orders                  | 340 ms           | 520 ms
GET /api/marketing/banners        | 38 ms            | 65 ms

All cached endpoints met the NFR-01 performance target. The voice command processing endpoint averaged 180 milliseconds, comfortably within the 1.5-second latency target specified in NFR-03. Order creation, the most complex operation involving multiple database reads, writes, real-time event emission, and email dispatch, averaged 340 milliseconds.

Frontend performance was assessed using Chrome Lighthouse on a simulated "Fast 4G" connection:

Metric                    | Measured Value      | Target (NFR)
--------------------------|---------------------|--------------
Time to Interactive       | 2.8 seconds         | Under 2 seconds (NFR-01)
First Contentful Paint    | 1.2 seconds         | -
Initial JS Bundle         | ~450 KB             | -
Full Bundle (all chunks)  | ~1.8 MB             | -

The Time to Interactive of 2.8 seconds slightly exceeds the NFR-01 target of 2 seconds. This is primarily attributable to the Three.js 3D background scene that loads on non-admin pages. The code-splitting strategy reduced the initial JavaScript payload by approximately 75 percent (from 1.8 MB to 450 KB) by lazy-loading route components and splitting vendor libraries into separate chunks loaded on demand.


Chapter 6
Results, Discussion, and Conclusion




Chapter 6: Results, Discussion, and Conclusion

This chapter presents the final outcomes of the project, discusses the insights gained during development, acknowledges limitations, and proposes directions for future enhancement.

6.1 Results and Output Screens

The completed Voice-Enabled E-Commerce Website delivers a fully functional platform that covers the entire retail lifecycle from product discovery through order fulfillment, with voice interaction available at every stage. The following screenshots document the system's key outputs.

[INSERT FIGURE 6.1: Screenshot of the Homepage. Capture the full homepage showing: the hero banner slider with a promotional slide (title, subtitle, and "Shop Now" button), the horizontal category pill navigation strip (Fashion, Electronics, Home & Living, Accessories, Beauty, Sports), the Flash Sale section with countdown timer, and the product grid displaying product cards with images, prices, star ratings, and "Add to Cart" buttons. The VoiceAssistant button cluster should be visible at the bottom-right corner.]

[INSERT FIGURE 6.2: Screenshot of the Product Detail Page. Capture a product detail page showing: the image gallery with the main image and thumbnail strip below it, the product title and brand, the star rating summary with review count, the price with original price strikethrough and discount badge, color swatches with one selected (showing a checkmark), size pills with one selected, the quantity stepper, "Add to Cart" and "Buy Now" buttons, and the delivery estimate row. The tabbed section (Description, Specifications, Shipping & Returns, Reviews) should be visible below.]

[INSERT FIGURE 6.3: Screenshot of the Voice Assistant in Action. Capture the voice assistant widget in its active listening state (red microphone button with pulse animation). Show the speech bubble displaying a transcribed command (e.g., "show me red sneakers under 5000") and the response text (e.g., "Searching in Fashion, color: red, under PKR 5,000"). The continuous listening mode indicator should be visible.]

[INSERT FIGURE 6.4: Screenshot of the Shopping Cart Page. Capture the full cart page showing: at least two cart items with product thumbnails (linked to product detail), item names, variant labels (color/size), quantity steppers with plus and minus buttons, line prices, the coupon code input section with an applied discount showing the percentage and a "Remove" button, the order summary section with subtotal, coupon savings, shipping fee calculation, and grand total, and the "Proceed to Checkout" button.]

[INSERT FIGURE 6.5: Screenshot of the Checkout Process. Capture Step 1 (Shipping Address form) showing input fields for full name, email, phone, address lines, city, province dropdown, and postal code. Alternatively, capture Step 3 (Order Confirmation) showing the success card with order ID, a tracking link, and "Track Order" and "Continue Shopping" buttons.]

[INSERT FIGURE 6.6: Screenshot of the Admin Dashboard. Capture the admin layout showing: the sidebar navigation with all menu items visible (Dashboard, Products, Orders, Customers, Profit & Loss, Reviews, Coupons, Categories, Suppliers, Delivery, Marketing, Refunds, Support), the top header bar with the notification bell icon (showing a badge count if notifications exist) and the user avatar with name, and the main content area displaying dashboard content.]

[INSERT FIGURE 6.7: Screenshot of Admin Products on Mobile. Capture the admin products page viewed on a mobile viewport (375px width, using Chrome DevTools device emulation). Show the responsive card layout where each product is displayed as a card with the product image, name, category, price, stock level indicator, active/inactive status badge, and action buttons (Edit, Toggle Active, Delete) arranged in a mobile-friendly horizontal row.]

[INSERT FIGURE 6.8: Screenshot of the Admin Marketing - Banners Tab. Capture the marketing page showing the "Promotional Banners" tab active. Show at least one existing banner card displaying the slide image, title overlay, subtitle, a delete button, and the link and display order information. If possible, also capture the "Add Slide Banner" modal form showing input fields for title, subtitle, image URL, CTA text, CTA link, and display order.]

[INSERT FIGURE 6.9: Screenshot of the Real-Time Notification System. Capture the admin header area with the notification dropdown open, showing at least one notification entry (e.g., "New Order Received" with the order ID, customer name, order amount, and timestamp). This demonstrates the Socket.IO-powered real-time alert system.]

[INSERT FIGURE 6.10: Screenshot of the Order Tracking Page. Capture the public order tracking page showing the order timeline with status indicators (Processing, Shipped, Delivered), order items with images and quantities, pricing details, and courier/tracking information if the order has been shipped.]

6.2 Discussion and Analysis

The development and testing of the Voice-Enabled E-Commerce Website produced several noteworthy insights regarding the practical challenges and opportunities of voice-first commerce.

The Normalizer as the Highest-Impact Component: During our initial testing without the normalizer module, voice command accuracy measured approximately 55 percent, a level far too low for practical use. After implementing word-level and phrase-level corrections targeting the most frequently observed speech-to-text errors, accuracy improved to approximately 82 percent, a 27 percentage-point improvement. This result suggests that for domain-specific voice applications operating within a controlled vocabulary, investing effort in predictable error correction at the normalization stage is substantially more cost-effective than attempting to improve the underlying speech recognition model itself.

The Priority Pipeline Architecture: The decision to structure the intent classifier as an ordered chain of matchers, where fast regex-based matchers handle unambiguous commands before the slower NLP engine is invoked, proved both performant and maintainable. Adding support for a new voice command typically requires nothing more than adding a single regex pattern to the appropriate matcher function. This extensibility allowed us to rapidly incorporate new command patterns throughout the testing phase without needing to retrain the NLP model. The pipeline's average processing time of 180 milliseconds is significantly faster than the 1.5-second latency budget, leaving ample room for future complexity additions.

The Challenge of Mixed-Language Input: Urdu-English code-switching remains the voice system's most significant weakness. Our normalization approach handles the most frequently occurring Urdu shopping phrases (roughly 50 distinct mappings), but it is fundamentally limited to phrases explicitly present in the dictionary. Users who spoke in extended Urdu or used less common expressions experienced noticeably lower accuracy. A comprehensive solution would likely require either a bilingual NLP model trained specifically on Urdu-English code-switched data, or a dedicated translation service that converts Urdu segments to English before semantic extraction.

Price Snapshot Architecture and Data Integrity: The Order-OrderItem separation with priceAtPurchase fields proved its value during testing when we verified (TC-21) that changing a product's price after an order had been placed did not alter the historical order record. This design decision, while adding complexity to the order creation process, is essential for any e-commerce system that needs to produce reliable financial reports or resolve pricing disputes.

Table 6.1: Objectives vs Achieved Outcomes

Objective                                          | Status           | Evidence
---------------------------------------------------|------------------|-----------------------------------------
Voice-based product search with attribute filters   | Achieved         | TC-09, TC-11: Searches with color, category, price, brand work correctly
Voice-based cart and checkout navigation            | Achieved         | TC-08, TC-10: "go to cart" and "proceed to checkout" navigate correctly
Real-time voice feedback in English, Urdu, Hindi    | Achieved         | TTS responses work in all three languages
Multilingual command processing                     | Partially Achieved | English: 90% navigation accuracy; Urdu-English mix: 72% accuracy
Normalized database with price freezing             | Achieved         | TC-21: Historical orders retain original prices after price changes
RBAC with JWT authentication                        | Achieved         | TC-05, TC-06: Unauthorized access properly denied at all levels
Real-time chat support via Socket.IO                | Achieved         | TC-23: Messages delivered instantly between customer and admin
Admin dashboard with financial reporting            | Achieved         | Profit/loss module, CSV export, and all 14 management sections functional
Performance optimization                            | Partially Achieved | API response times under target; TTI at 2.8s slightly exceeds 2s target

6.3 Comparison with Existing Systems

When evaluated against the platforms analyzed in Section 2.2, the Voice-Enabled E-Commerce Website demonstrates clear differentiation in three areas. First, it provides the most complete voice-to-purchase workflow among the platforms examined. No other system supports voice-based product search, cart management, checkout initiation, order tracking, and admin panel navigation through a standard web browser. Second, its handling of Urdu-English code-switching, while limited in vocabulary, provides a capability that no commercially available platform currently offers in the Pakistani market context. Third, the integrated business management tools (fifteen administrative modules including financial reporting, supplier management, and delivery zone configuration) eliminate the need for separate software subscriptions, which is particularly relevant for small and medium-sized businesses.

However, the system has clear limitations relative to established platforms. It lacks the massive product catalog scale and multi-seller ecosystem of marketplace platforms like Daraz. Its payment processing is restricted to Cash on Delivery, while mature platforms support multiple online payment methods. Its NLP capabilities, while functional for structured shopping commands, cannot approach the general conversational fluency of commercial assistants like Google Assistant or Amazon Alexa that are trained on billions of interaction samples.

6.4 Limitations

The following limitations of the current implementation are frankly acknowledged.

Payment processing is restricted to Cash on Delivery. Integration with Pakistani digital payment services such as JazzCash and Easypaisa was designated as out-of-scope during the feasibility study due to the regulatory requirements and API integration complexity involved. The absence of online payment options limits the platform's appeal to customers who prefer prepaid transactions and prevents the system from supporting scenarios where immediate payment confirmation is required.

Voice recognition accuracy is fundamentally constrained by the quality of the browser's Web Speech API implementation. Chrome provides the best recognition accuracy among tested browsers, but even Chrome's performance degrades noticeably in environments with ambient noise. The Web Speech API relies on cloud-based processing (sending audio to Google's servers for Chrome users), which means recognition quality depends on network connectivity. A dedicated server-side speech recognition service might improve accuracy but would introduce per-request API costs.

The NLP model is static after initial training. Commands that fail to be recognized are logged to the server console but are not systematically analyzed or used to improve the normalizer dictionary or retrain the NLP classifier. This means the system's recognition accuracy does not improve with usage over time, unlike commercial voice assistants that employ continuous learning pipelines across millions of daily interactions.

Scalability has been tested only in single-user and small-group scenarios. The in-memory response cache and single-process Node.js server architecture would need to be replaced with a distributed caching layer (such as Redis) and a multi-process deployment strategy (such as PM2 cluster mode or container orchestration) to reliably handle hundreds of concurrent users.

The Time to Interactive measurement of 2.8 seconds slightly exceeds the NFR-01 target of 2 seconds, primarily due to the Three.js 3D background scene that loads on customer-facing pages. While this component adds visual appeal, it contributes disproportionately to the initial load time and could be deferred or made optional for users on slower connections.

6.5 Future Enhancements

Drawing on the development experience, testing feedback, and identified limitations, the following enhancements are proposed for future iterations of the project.

Online Payment Gateway Integration with JazzCash, Easypaisa, and credit/debit card processing would be the highest-priority enhancement, directly addressing the system's most significant functional gap. The backend's order processing architecture already accommodates multiple payment methods through its paymentMethod field; the primary work involves implementing the payment gateway provider's API, handling webhook callbacks for payment confirmation, and building the corresponding frontend payment forms.

A React Native Mobile Application would extend the platform's accessibility to users who prefer native mobile experiences. Substantial portions of the existing codebase, including the Redux cart management logic, API integration patterns, and Axios configuration, could be reused in a React Native project. The voice interaction module would transition from the Web Speech API to React Native's native speech recognition libraries, potentially improving accuracy on mobile devices.

Adaptive NLP Training through automated analysis of server logs would improve voice recognition accuracy over time without manual intervention. Commands that trigger the fallback Product Search Matcher (indicating that no higher-priority matcher could classify them) would be collected, analyzed for recurring patterns, and used to automatically expand the normalizer dictionary and add new regex patterns to the intent matchers.

A Product Recommendation Engine leveraging collaborative filtering (suggesting products based on what similar customers purchased) would enhance both the browsing experience and the average order value. The order history data already stored in the database provides the foundation for this feature.

Multi-language NLP Support beyond the current normalization-based approach would require training dedicated Urdu-language and Hindi-language NLP models. Libraries such as spaCy or Hugging Face transformers offer pre-trained multilingual models that could be fine-tuned on e-commerce domain data.

Progressive Web App (PWA) Capabilities would enable offline browsing of previously viewed products, push notifications for order status updates, and an "Add to Home Screen" prompt, improving engagement for mobile users without requiring a native app installation.

6.6 Conclusion

This project successfully designed, developed, and tested a Voice-Enabled E-Commerce Website that addresses the dual challenges of digital accessibility and small business management efficiency. The system demonstrates that a complete voice-to-purchase shopping experience, covering product discovery, cart management, checkout, and order tracking, is technically achievable using browser-native Web Speech APIs, a custom NLP pipeline, and standard open-source web technologies, without requiring proprietary hardware, expensive cloud AI subscriptions, or specialized infrastructure.

The most significant technical contribution is the four-stage NLP pipeline that converts spoken shopping commands into executable system actions through normalization, semantic extraction, intent classification, and action resolution. The pipeline's hybrid architecture, combining fast regex-based matching for structured commands with statistical NLP classification for ambiguous inputs, delivers both the response speed needed for conversational interaction (averaging 180 milliseconds) and the flexibility needed to accommodate varied command phrasings.

Voice command accuracy reached 82 percent overall and 90 percent for simple navigation commands during user acceptance testing with eight volunteers. The 72 percent accuracy on mixed Urdu-English commands, while below the 90 percent target established in the project proposal, represents a functional baseline that validates the viability of the normalization-based approach to code-switched input handling. The 27 percentage-point accuracy improvement achieved through the normalizer module alone (from 55 percent without normalization to 82 percent with it) confirms that for controlled-vocabulary voice applications, error correction at the transcription level is a highly effective strategy.

Beyond the voice interface, the system delivers a complete Enterprise Resource Planning solution with fifteen administrative modules, a normalized database that preserves data integrity through price freezing and variant-level inventory tracking, JWT-based authentication with role-based access control, real-time customer support via Socket.IO, and a promotional campaign management system with configurable banners and coupon codes.

As a Final Year Project, this work provided both team members with comprehensive practical experience in full-stack web development, spanning MongoDB database schema design, Express.js API development, React component architecture, Redux state management, Socket.IO real-time communication, NLP pipeline construction, responsive CSS design, and performance optimization. The iterative development methodology proved indispensable for the voice module, where theoretical analysis alone could not predict the specific transcription errors and user command patterns that emerged during real-world testing.

We believe this project makes a meaningful contribution toward demonstrating that accessible, inclusive e-commerce is not merely a theoretical aspiration but an achievable engineering goal within the reach of standard web technologies and academic project timescales.


References




References

[1] World Wide Web Consortium (W3C), "Web Content Accessibility Guidelines (WCAG) 2.1," W3C Recommendation, June 2018. [Online]. Available: https://www.w3.org/TR/WCAG21/. [Accessed: Dec. 2025].

[2] Baymard Institute, "49 Cart Abandonment Rate Statistics 2024," Baymard Institute Research, 2024. [Online]. Available: https://baymard.com/lists/cart-abandonment-rate. [Accessed: Dec. 2025].

[3] Pakistan Telecommunication Authority (PTA), "Annual Report 2023," PTA, Islamabad, Pakistan, 2023.

[4] Juniper Research, "Voice Commerce: Market Forecasts, Key Opportunities & Competitive Landscape 2023-2028," Juniper Research Ltd., Hampshire, UK, 2023.

[5] S. Ruan, J. O. Wobbrock, K. Liou, A. Ng, and J. Landay, "Comparing Speech and Keyboard Text Entry for Short Messages in Two Languages on Touchscreen Phones," in Proceedings of the ACM on Interactive, Mobile, Wearable and Ubiquitous Technologies, vol. 1, no. 4, pp. 1-23, 2018.

[6] Mozilla Developer Network (MDN), "Web Speech API - SpeechRecognition," Mozilla, 2024. [Online]. Available: https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition. [Accessed: Dec. 2025].

[7] React Documentation, "Reconciliation - React," Meta Platforms Inc., 2024. [Online]. Available: https://react.dev/learn/preserving-and-resetting-state. [Accessed: Dec. 2025].

[8] Node.js Documentation, "The Node.js Event Loop, Timers, and process.nextTick()," OpenJS Foundation, 2024. [Online]. Available: https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick. [Accessed: Dec. 2025].

[9] MongoDB Documentation, "Data Modeling Introduction," MongoDB Inc., 2024. [Online]. Available: https://www.mongodb.com/docs/manual/core/data-modeling-introduction/. [Accessed: Dec. 2025].

[10] Socket.IO Documentation, "How it works," Socket.IO, 2024. [Online]. Available: https://socket.io/docs/v4/how-it-works. [Accessed: Dec. 2025].

[11] WebAIM, "The WebAIM Million - The 2024 report on the accessibility of the top 1,000,000 home pages," WebAIM, Utah State University, 2024. [Online]. Available: https://webaim.org/projects/million/. [Accessed: Dec. 2025].

[12] I. Sommerville, "Software Engineering," 10th Edition, Pearson Education Limited, 2016, pp. 106-132.

[13] OWASP Foundation, "OWASP Top Ten Web Application Security Risks - 2021," OWASP, 2021. [Online]. Available: https://owasp.org/www-project-top-ten/. [Accessed: Dec. 2025].

[14] R. T. Fielding, "Architectural Styles and the Design of Network-based Software Architectures," Doctoral dissertation, University of California, Irvine, 2000.

[15] R. S. Pressman and B. R. Maxim, "Software Engineering: A Practitioner's Approach," 9th Edition, McGraw-Hill Education, 2020, pp. 46-62.

[16] V. Kepuska and G. Bohouta, "Next-Generation of Virtual Personal Assistants (Microsoft Cortana, Apple Siri, Amazon Alexa, and Google Home)," in IEEE 8th Annual Computing and Communication Workshop and Conference (CCWC), pp. 99-103, 2018.

[17] A. Mari, "Voice Commerce: Understanding Shopping-Related Voice Assistants and Their Effect on Brands," IMMAA Annual Conference, Northwestern University, 2019.

[18] Express.js Documentation, "Express.js 5.x API Reference," OpenJS Foundation, 2024. [Online]. Available: https://expressjs.com/en/5x/api.html. [Accessed: Dec. 2025].


Appendix A
REST API Endpoint Reference




Appendix A: REST API Endpoint Reference

A.1 Authentication Endpoints (/api/users)

Method | Endpoint                      | Description                       | Auth
-------|-------------------------------|-----------------------------------|----------
POST   | /                             | Register new user account         | None
POST   | /login                        | Authenticate, receive JWT         | None
POST   | /forgotpassword               | Request password reset email      | None
PUT    | /resetpassword/:token         | Reset password with token         | None
GET    | /verify/:token                | Verify email address              | None
POST   | /resend-verification          | Resend verification email         | None
GET    | /profile                      | Get user profile                  | Protected
PUT    | /profile                      | Update user profile               | Protected
GET    | /                             | List all users (admin)            | Admin
DELETE | /:id                          | Delete user account               | Admin

A.2 Product Endpoints (/api/products)

Method | Endpoint                      | Description                       | Auth
-------|-------------------------------|-----------------------------------|----------
GET    | /                             | List products (filtered, paginated)| None
POST   | /                             | Create product                    | Admin
GET    | /admin/all                    | List all products (inc. inactive) | Admin
GET    | /export                       | Export products CSV                | Admin
POST   | /import                       | Import products CSV               | Admin
GET    | /:id                          | Get product details               | None
PUT    | /:id                          | Update product                    | Admin
DELETE | /:id                          | Delete product                    | Admin
PATCH  | /:id/status                   | Toggle active/inactive            | Admin
GET    | /:id/review-eligibility       | Check review eligibility          | Protected
POST   | /:id/reviews                  | Submit review                     | Protected

A.3 Order Endpoints (/api/orders)

Method | Endpoint                      | Description                       | Auth
-------|-------------------------------|-----------------------------------|----------
POST   | /                             | Create order from cart            | Protected
GET    | /                             | List all orders                   | Admin
GET    | /myorders                     | List user's orders                | Protected
GET    | /profit-loss                  | Financial statistics              | Admin
GET    | /financial-report             | Export CSV report (date range)    | Admin
GET    | /:id                          | Get order details                 | Protected
GET    | /:id/track                    | Public order tracking             | None
PUT    | /:id                          | Update order status               | Admin
PUT    | /:id/ship                     | Mark as shipped                   | Admin
PUT    | /:id/deliver                  | Mark as delivered                 | Admin

A.4 Supporting Endpoints

Module      | Method | Endpoint                    | Description              | Auth
------------|--------|-----------------------------|--------------------------|-----------
Categories  | GET    | /api/categories             | List categories          | None
Categories  | POST   | /api/categories             | Create category          | Admin
Categories  | PUT    | /api/categories/:id         | Update category          | Admin
Categories  | DELETE | /api/categories/:id         | Delete category          | Admin
Suppliers   | GET    | /api/suppliers              | List suppliers           | Admin
Suppliers   | POST   | /api/suppliers              | Create supplier          | Admin
Suppliers   | PUT    | /api/suppliers/:id          | Update supplier          | Admin
Suppliers   | DELETE | /api/suppliers/:id          | Delete supplier          | Admin
Coupons     | POST   | /api/coupons                | Create coupon            | Admin
Coupons     | GET    | /api/coupons                | List coupons             | Admin
Coupons     | POST   | /api/coupons/validate       | Validate coupon code     | Protected
Coupons     | DELETE | /api/coupons/:id            | Delete coupon            | Admin
Cart        | GET    | /api/cart                   | Get user cart            | Protected
Cart        | POST   | /api/cart                   | Update cart              | Protected
Voice AI    | POST   | /api/ai/command             | Process voice command    | None
Marketing   | GET    | /api/marketing/announcements| Get announcement         | None
Marketing   | PUT    | /api/marketing/announcements| Update announcement      | Admin
Marketing   | GET    | /api/marketing/banners      | List banners             | None
Marketing   | POST   | /api/marketing/banners      | Create banner            | Admin
Marketing   | DELETE | /api/marketing/banners/:id  | Delete banner            | Admin
Marketing   | GET    | /api/marketing/emails/export| Export customer emails   | Admin
Delivery    | GET    | /api/delivery               | Get delivery rates       | None
Delivery    | POST   | /api/delivery               | Create delivery rate     | Admin
Delivery    | GET    | /api/delivery/zones         | Get delivery zones       | None
Delivery    | POST   | /api/delivery/zones         | Create zone              | Admin
Refund      | GET    | /api/refund/policy          | Get refund policy        | None
Refund      | PUT    | /api/refund/policy          | Update policy            | Admin
Refund      | POST   | /api/refund/request         | Submit refund request    | Protected
Refund      | GET    | /api/refund/requests        | List refund requests     | Admin
Refund      | PATCH  | /api/refund/requests/:id    | Process refund           | Admin
Reviews     | GET    | /api/reviews                | List reviews             | None
Reviews     | POST   | /api/reviews                | Submit review            | Protected
Upload      | POST   | /api/upload/proof           | Upload image             | Protected


Appendix B
Installation and Setup Guide




Appendix B: Installation and Setup Guide

B.1 Prerequisites

The following software must be installed on the development machine:
- Node.js version 18 or higher (LTS release recommended)
- npm version 9 or higher (included with the Node.js installer)
- Git version control system
- A modern web browser (Google Chrome is recommended for best Web Speech API support)
- A MongoDB Atlas account (the free M0 tier is sufficient for development and testing)
- A Cloudinary account (the free tier provides 25 GB of storage)
- A Gmail account with an App Password configured (required for the email notification service)

B.2 Backend Setup

Navigate to the backend directory and install all dependencies:
  cd backend
  npm install

Create a file named .env in the backend directory with the following environment variables (replace placeholder values with your actual credentials):

  MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/vocomart
  JWT_SECRET=your_secure_random_string_here
  CLOUDINARY_NAME=your_cloudinary_cloud_name
  CLOUDINARY_API_KEY=your_cloudinary_api_key
  CLOUDINARY_API_SECRET=your_cloudinary_api_secret
  SMTP_EMAIL=your_gmail_address@gmail.com
  SMTP_PASSWORD=your_gmail_app_password
  FROM_NAME=VocoMart
  FROM_EMAIL=your_gmail_address@gmail.com
  FRONTEND_URL=http://localhost:5173
  PORT=5000

Start the backend development server:
  npm run dev

Upon successful startup, the server will connect to MongoDB Atlas, seed default product categories if the categories collection is empty, train or load the NLP model, and begin listening on port 5000.

B.3 Frontend Setup

Navigate to the frontend directory and install all dependencies:
  cd frontend
  npm install

Create a file named .env in the frontend directory:
  VITE_BACKEND_URL=http://localhost:5000

Start the frontend development server:
  npm run dev

The application will be available at http://localhost:5173 in the browser.

B.4 Creating the Administrator Account

Register a standard user account through the registration page (/register). Navigate to the MongoDB Atlas web interface, open the vocomart database, and locate the users collection. Find the document for the newly registered user and set the isAdmin field from false to true. Log out of the application and log back in. The admin panel will now be accessible through the navigation bar.

B.5 Production Build

To create an optimized production build of the frontend:
  cd frontend
  npm run build

The compiled output will be placed in the frontend/dist directory. This directory contains static HTML, CSS, and JavaScript files ready for deployment to any web server, CDN, or static hosting platform. Ensure the VITE_BACKEND_URL in the .env file points to the production backend server URL before building.
