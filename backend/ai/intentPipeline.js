/**
 * Intent Pipeline
 * Runs matchers in priority order. First matcher that returns confidence >= threshold wins.
 * Each matcher returns: { intent, confidence, action, data } or null.
 *
 * Priority order:
 *   1. ExactNavigation (highest priority — don't waste NLP on "go to cart")
 *   2. AdminNavigation (admin-only — checked only if user.isAdmin)
 *   3. CartActions     (add/remove/clear/checkout)
 *   4. NLP             (for casual/complex phrasing)
 *   5. ProductSearch   (catch-all — always returns something)
 */

// ─── 1. EXACT NAVIGATION MATCHER ──────────────────────────────────────────────

const NAV_ROUTES = [
  // Cart
  { patterns: [/\b(go to cart|open cart|show.*cart|view cart|my cart|cart items|see my cart|what's in my cart)\b/i,
               /\b(show me card|open card|my card|card items)\b/i],
    intent: 'cart.view', action: 'NAVIGATE', path: '/cart',
    reply: 'Taking you to your shopping cart.' },

  { patterns: [/\b(clear cart|empty cart|delete.*cart|remove all.*cart|wipe cart)\b/i],
    intent: 'cart.clear', action: 'CLEAR_CART',
    reply: 'All items removed from your cart.' },

  { patterns: [/\b(checkout|check out|proceed to checkout|place order|i want to pay|complete order|finalize order|buy now|make payment|pay now|proceed to payment)\b/i],
    intent: 'cart.checkout', action: 'NAVIGATE', path: '/checkout',
    reply: 'Taking you to checkout.' },

  // Home
  { patterns: [/\b(go to home|homepage|back to home|main page|store front|go home|take me home)\b/i],
    intent: 'nav.home', action: 'NAVIGATE', path: '/',
    reply: 'Taking you to the homepage.' },

  // Profile
  { patterns: [/\b(go to profile|open profile|my account|account settings|show profile|my profile|edit profile|update profile)\b/i],
    intent: 'nav.profile', action: 'NAVIGATE', path: '/profile',
    reply: 'Opening your profile.' },

  // Wishlist
  { patterns: [/\b(wishlist|my wishlist|saved items|saved products|favourite items|favorites)\b/i],
    intent: 'nav.wishlist', action: 'NAVIGATE', path: '/wishlist',
    reply: 'Opening your wishlist.' },

  // Auth
  { patterns: [/\b(login|log in|sign in)\b/i],
    intent: 'auth.login', action: 'NAVIGATE', path: '/login',
    reply: 'Opening sign in page.', authCheck: 'guest' },

  { patterns: [/\b(register|sign up|create account)\b/i],
    intent: 'auth.register', action: 'NAVIGATE', path: '/register',
    reply: 'Opening registration page.', authCheck: 'guest' },

  { patterns: [/\b(logout|log out|sign out|end session)\b/i],
    intent: 'auth.logout', action: 'LOGOUT',
    reply: 'Logging you out securely.', authCheck: 'user' },

  // Order tracking
  { patterns: [/\b(track.*order|where.*order|order status|order tracking|when.*arrive|my orders|view orders|show.*orders)\b/i],
    intent: 'order.status', action: 'ORDER_STATUS',
    reply: 'Fetching your order status.' },

  // Chat support
  { patterns: [/\b(open chat|talk to support|customer support|live support|need help.*human|contact support|help me)\b/i],
    intent: 'chat.open', action: 'OPEN_CHAT',
    reply: 'Connecting you to live support.' },

  // Form filling - address details
  { patterns: [/\b(fill.*address|enter.*address|set.*address|my address|shipping address|delivery address|fill.*form|enter.*details|fill.*details)\b/i],
    intent: 'form.address', action: 'NAVIGATE', path: '/checkout',
    reply: 'Taking you to checkout to fill in your address details. You can use voice to fill each field.' },

  // Greetings
  { patterns: [/^(hello|hi|hey|good morning|good evening|salam|assalam|howdy|greetings|yo|sup)\.?$/i],
    intent: 'greetings.hello', action: 'NONE',
    reply: 'Hello! Welcome to VocoMart. How can I help you today?' },

  // Thank you
  { patterns: [/^(thank|thanks|thank you|shukriya|dhanyawad)\.?$/i],
    intent: 'greetings.thanks', action: 'NONE',
    reply: 'You\'re welcome! Is there anything else I can help you with?' },
];

function runNavMatcher(text, user) {
  for (const route of NAV_ROUTES) {
    const matched = route.patterns.some(p => p.test(text));
    if (!matched) continue;

    // Auth checks
    if (route.authCheck === 'guest' && user) {
      return { intent: route.intent, action: 'NONE', reply: 'You are already logged in.', confidence: 1 };
    }
    if (route.authCheck === 'user' && !user) {
      return { intent: route.intent, action: 'NAVIGATE', path: '/login', reply: 'Please log in first.', confidence: 1 };
    }

    return {
      intent: route.intent, confidence: 1,
      action: route.action, path: route.path,
      reply: route.reply,
    };
  }
  return null;
}

// ─── 2. ADMIN NAVIGATION MATCHER ──────────────────────────────────────────────

const ADMIN_ROUTES = [
  { p: /\b(admin panel|admin dashboard|command center|go to admin|open admin)\b/i, path: '/admin/dashboard',
    reply: 'Opening admin dashboard.' },
  { p: /\b(manage orders|order list|client orders|show.*orders|open orders|all orders)\b/i, path: '/admin/orders',
    reply: 'Opening orders management.' },
  { p: /\b(manage products|product list|inventory|stock management|show.*products|all products)\b/i, path: '/admin/products',
    reply: 'Opening products inventory.' },
  { p: /\b(add product|create product|new product|upload product|add new product|add item)\b/i, path: '/admin/products/new',
    reply: 'Opening new product form.' },
  { p: /\b(manage categories|category list|edit categories|show categories)\b/i, path: '/admin/categories',
    reply: 'Opening categories management.' },
  { p: /\b(manage coupons|discount codes|promo codes|open coupons|show coupons)\b/i, path: '/admin/coupons',
    reply: 'Opening coupons management.' },
  { p: /\b(manage customers|show.*customer|client list|customer list|all customers|view customers|customers)\b/i, path: '/admin/customers',
    reply: 'Opening customer management.' },
  { p: /\b(manage users|show.*user|user list|all users|view users|users)\b/i, path: '/admin/customers',
    reply: 'Opening customer management.' },
  { p: /\b(revenue|profit|financial report|sales report|earnings|today business|profit.?loss)\b/i, path: '/admin/profit-loss',
    reply: 'Opening profit & loss report.' },
  { p: /\b(manage delivery|shipping rates|delivery charges|delivery zones|shipping management)\b/i, path: '/admin/delivery',
    reply: 'Opening delivery management.' },
  { p: /\b(support inbox|chat inbox|manage chat|open support|support chat|customer messages)\b/i, path: '/admin/support',
    reply: 'Opening support inbox.' },
  { p: /\b(manage reviews|review queue|moderate reviews|show reviews)\b/i, path: '/admin/reviews',
    reply: 'Opening reviews moderation.' },
  { p: /\b(marketing|banners?|promotions?|announcement|manage banner|edit banner|update banner|slides?)\b/i, path: '/admin/marketing',
    reply: 'Opening marketing center.' },
  { p: /\b(refunds?|manage refunds|refund requests|return requests)\b/i, path: '/admin/refunds',
    reply: 'Opening refund management.' },
  { p: /\b(suppliers?|manage suppliers|vendor list|supplier list)\b/i, path: '/admin/suppliers',
    reply: 'Opening supplier management.' },
];

function runAdminMatcher(text, user) {
  if (!user || !user.isAdmin) {
    // Non-admin trying to say admin keywords
    if (/\b(admin|profit|suppliers|coupons|inventory)\b/i.test(text)) {
      return { intent: 'access.denied', action: 'NONE',
               reply: 'Access denied. Administrator privileges required.', confidence: 1 };
    }
    return null;
  }

  for (const route of ADMIN_ROUTES) {
    if (route.p.test(text)) {
      return {
        intent: 'admin.navigate', confidence: 1,
        action: 'NAVIGATE', path: route.path, url: route.path,
        reply: route.reply || 'Opening admin panel.',
      };
    }
  }
  return null;
}

// ─── 3. CART ACTION MATCHER ───────────────────────────────────────────────────

function runCartMatcher(text) {
  // "add [PRODUCT_WORDS] to cart"
  const addToCartPattern =
    /\b(?:add|put|insert|throw|drop)\b.*?\b(?:to|in|into)\b.*?\b(?:cart|basket|card)\b/i;
  const addByNamePattern =
    /\b(?:add|put)\b\s+(.+?)\s+(?:to|in|into)\s+(?:my\s+)?(?:cart|basket)/i;

  if (addToCartPattern.test(text)) {
    const nameMatch = text.match(addByNamePattern);
    const productName = nameMatch
      ? nameMatch[1].replace(/\b(the|a|an|my|two|three|some|few)\b/gi, '').trim()
      : '';
    return {
      intent: 'cart.add', confidence: 1,
      action: 'ADD_TO_CART_SEARCH',
      productQuery: productName,
      reply: productName ? `Searching for ${productName} to add to cart.` : 'Adding item to your cart.',
    };
  }
  return null;
}

// ─── 4. NLP MATCHER ───────────────────────────────────────────────────────────

async function runNLPMatcher(text, manager) {
  try {
    const res = await manager.process('en', text);
    if (res.score > 0.75 && res.intent && res.intent !== 'None') {
      const path = mapNLPIntentToPath(res.intent);
      const action = mapNLPIntentToAction(res.intent);
      return {
        intent: res.intent,
        confidence: res.score,
        nlpAnswer: res.answer,
        action: (action === 'NAVIGATE' && !path) ? 'NONE' : action,
        path,
        url: path,
        reply: res.answer,
      };
    }
  } catch (e) {
    console.error('NLP error:', e.message);
  }
  return null;
}

// NLP intents that should be treated as SEARCH (not navigation)
const NLP_SEARCH_INTENTS = new Set(['search.product']);

function mapNLPIntentToAction(intent) {
  if (NLP_SEARCH_INTENTS.has(intent)) return 'SEARCH';
  if (intent.startsWith('nav.') || intent.startsWith('admin.') ||
      intent.startsWith('cart.') || intent.startsWith('auth.')) return 'NAVIGATE';
  if (intent === 'chat.open')   return 'OPEN_CHAT';
  if (intent === 'auth.logout') return 'LOGOUT';
  return 'NONE';
}

function mapNLPIntentToPath(intent) {
  const paths = {
    'nav.home': '/', 'nav.profile': '/profile', 'nav.wishlist': '/wishlist',
    'cart.view': '/cart', 'cart.checkout': '/checkout',
    'auth.login': '/login', 'auth.register': '/register',
    'admin.dashboard': '/admin/dashboard',
    'admin.orders': '/admin/orders',
    'admin.products': '/admin/products',
    'admin.categories': '/admin/categories',
    'admin.customers': '/admin/customers',
    'admin.coupons': '/admin/coupons',
    'admin.delivery': '/admin/delivery',
    'admin.marketing': '/admin/marketing',
    'admin.refunds': '/admin/refunds',
    'admin.suppliers': '/admin/suppliers',
    'admin.support': '/admin/support',
    'admin.reviews': '/admin/reviews',
    'admin.profit': '/admin/profit-loss',
  };
  return paths[intent] || null;
}

// ─── 5. PRODUCT SEARCH MATCHER (catch-all) ────────────────────────────────────

function runSearchMatcher(extracted, originalText) {
  let finalQuery = extracted.cleanQuery || originalText;
  
  // Clean query if it is just a category name, brand name, or the word 'search'
  const isSearchWord = /^(search|find|show)$/i.test(finalQuery);
  const isCategoryName = extracted.category && new RegExp(`^${extracted.category}$`, 'i').test(finalQuery);
  const isBrandName = extracted.brand && new RegExp(`^${extracted.brand}$`, 'i').test(finalQuery);
  
  if (isSearchWord || isCategoryName || isBrandName) {
    finalQuery = '';
  }

  return {
    intent: 'search.product', confidence: 0.5,
    action: 'SEARCH',
    query: finalQuery,
    filters: {
      brand: extracted.brand,
      category: extracted.category,
      priceMin: extracted.priceMin,
      priceMax: extracted.priceMax,
      color: extracted.color,
      gender: extracted.gender,
      occasion: extracted.occasion,
      isLatest: extracted.attributes.isLatest,
      isBest: extracted.attributes.isBest,
      isBudget: extracted.attributes.isBudget,
      isPremium: extracted.attributes.isPremium,
    },
    reply: buildSearchReply(extracted, originalText),
  };
}

function buildSearchReply(ext, original) {
  const parts = [];
  if (ext.occasion)       parts.push(`for ${ext.occasion}`);
  if (ext.category)       parts.push(`in ${ext.category}`);
  if (ext.brand)          parts.push(`by ${ext.brand}`);
  if (ext.color)          parts.push(`color: ${ext.color}`);
  if (ext.priceMax)       parts.push(`under PKR ${ext.priceMax.toLocaleString()}`);
  if (ext.priceMin)       parts.push(`above PKR ${ext.priceMin.toLocaleString()}`);
  if (ext.attributes.isLatest)  parts.push('(latest)');
  if (ext.attributes.isBest)    parts.push('(best sellers)');
  if (ext.attributes.isBudget)  parts.push('(budget-friendly)');

  const cleanQ = ext.cleanQuery;
  if (parts.length > 0) {
    return `Searching ${cleanQ ? `"${cleanQ}" ` : ''}${parts.join(', ')}.`;
  }
  return `Searching VocoMart for "${cleanQ || original}".`;
}

// ─── PIPELINE RUNNER ──────────────────────────────────────────────────────────

async function runPipeline({ normalizedText, originalText, extracted, user, manager }) {
  // Priority 1: Exact navigation (fastest, no async)
  const navResult = runNavMatcher(normalizedText, user);
  if (navResult) return navResult;

  // Priority 2: Admin navigation
  const adminResult = runAdminMatcher(normalizedText, user);
  if (adminResult) return adminResult;

  // Priority 3: Cart actions
  const cartResult = runCartMatcher(normalizedText);
  if (cartResult) return cartResult;

  // Priority 4: NLP (async, skip if looks like product search)
  // Don't waste NLP cycles on clearly-product queries
  const hasProductKeywords = !!(extracted.category || extracted.brand ||
    extracted.priceMax || extracted.priceMin || extracted.occasion);

  if (!hasProductKeywords) {
    const nlpResult = await runNLPMatcher(normalizedText, manager);
    if (nlpResult && nlpResult.action !== 'SEARCH') return nlpResult;
  }

  // Priority 5: Product search (always succeeds)
  return runSearchMatcher(extracted, originalText);
}

module.exports = { runPipeline };
