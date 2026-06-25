/**
 * VocoMart AI Controller v2
 * Clean, modular, fast.
 *
 * Pipeline:
 *   normalize → extractSemantics → runPipeline → resolveAction → respond
 */

const asyncHandler = require('express-async-handler');
const jwt          = require('jsonwebtoken');

const { manager }         = require('../ai/nlpBrain');
const { normalize }       = require('../ai/normalizer');
const { extractSemantics }= require('../ai/semanticExtractor');
const { runPipeline }     = require('../ai/intentPipeline');

const Order    = require('../models/Order');
const Product  = require('../models/Product');
const Category = require('../models/Category');
const User     = require('../models/User');
const VoiceRule= require('../models/VoiceRule');

// ─── CACHE ────────────────────────────────────────────────────────────────────
// One shared cache — no per-request DB hits for catalog data
let _cache = { brands: [], categories: [], ts: 0 };
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

async function getCatalogCache() {
  const now = Date.now();
  if (now - _cache.ts > CACHE_TTL) {
    const [brands, categories] = await Promise.all([
      Product.distinct('brand'),
      Category.find({ isActive: true }).lean(),
    ]);
    _cache = {
      brands: brands.filter(Boolean).map(b => b.toLowerCase().trim()),
      categories,
      ts: now,
    };
  }
  return _cache;
}

// Call this whenever admin adds/edits a product or category
// so cache refreshes immediately:
function invalidateCache() {
  _cache.ts = 0;
}

// ─── SOFT AUTH ────────────────────────────────────────────────────────────────

async function getSoftUser(req) {
  try {
    const auth = req.headers.authorization;
    if (!auth || !auth.startsWith('Bearer ')) return null;
    const token = auth.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return await User.findById(decoded.id).select('-password').lean();
  } catch {
    return null;
  }
}

// ─── ACTION RESOLVER ──────────────────────────────────────────────────────────
// Converts pipeline result into final API response.
// Handles any action that needs a DB call (order status, add-to-cart search, etc.)

async function resolveAction(pipelineResult, user, extracted) {
  const r = pipelineResult;

  // Order status — needs real DB lookup
  if (r.action === 'ORDER_STATUS') {
    if (!user) {
      return { reply: 'Please log in to check your order history.', action: 'NAVIGATE', path: '/login' };
    }
    const order = await Order.findOne({ user: user._id }).sort({ createdAt: -1 }).lean();
    if (!order) {
      return { reply: "I couldn't find any recent orders.", action: 'NONE' };
    }
    const statusText = order.status || (order.isDelivered ? 'Delivered' : 'Processing');
    return {
      reply: `Your most recent order is ${statusText}.`,
      action: 'NAVIGATE',
      path: `/profile`,
      url: `/profile`,
    };
  }

  // Add to cart by product name search
  if (r.action === 'ADD_TO_CART_SEARCH' && r.productQuery) {
    const words = r.productQuery.split(' ').filter(w => w.length > 2);
    const regexParts = words.map(w => w.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&'));
    const searchRegex = new RegExp(regexParts.join('|'), 'i');

    const product = await Product.findOne({
      isActive: true,
      $or: [
        { name: { $regex: searchRegex } },
        { brand: { $regex: searchRegex } },
      ],
    }).lean();

    if (product) {
      return { reply: `Adding ${product.name} to your cart.`, action: 'ADD_TO_CART', product };
    }
    return { reply: `Couldn't find "${r.productQuery}". Try searching first.`, action: 'NONE' };
  }

  // Search — build the full filter object for the frontend
  if (r.action === 'SEARCH') {
    return {
      reply: r.reply,
      action: 'SEARCH',
      query: r.query || extracted.cleanQuery || '',
      filters: r.filters || {
        brand:    extracted.brand,
        category: extracted.category,
        priceMin: extracted.priceMin,
        priceMax: extracted.priceMax,
        color:    extracted.color,
        gender:   extracted.gender,
        occasion: extracted.occasion,
        isLatest: extracted.attributes.isLatest,
        isBest:   extracted.attributes.isBest,
        isBudget: extracted.attributes.isBudget,
      },
    };
  }

  // Everything else — pass through as-is
  return {
    reply:   r.reply,
    action:  r.action,
    path:    r.path,
    url:     r.path,
    payload: r.payload,
  };
}

// ─── MAIN HANDLER ─────────────────────────────────────────────────────────────

const processVoiceCommand = asyncHandler(async (req, res) => {
  const { command } = req.body;

  if (!command || command.trim().length < 1) {
    return res.status(400).json({ reply: "I didn't catch that. Please try again.", action: 'NONE' });
  }

  console.log(`🎙️ Raw: "${command}"`);

  // ── Step 1: Normalize (fix audio errors) ──────────────────────
  const normalizedText = normalize(command);
  console.log(`🔧 Normalized: "${normalizedText}"`);

  // ── Step 2: Get catalog cache (non-blocking, fast) ────────────
  const { brands, categories } = await getCatalogCache();

  // ── Step 3: Extract semantics ─────────────────────────────────
  const extracted = extractSemantics(normalizedText, categories, brands);
  console.log(`📦 Extracted:`, JSON.stringify(extracted));

  // ── Step 4: Soft auth ─────────────────────────────────────────
  const user = await getSoftUser(req);

  // ── Step 5: Run Pipeline ──────────────────────────────────────
  const pipelineResult = await runPipeline({
    normalizedText,
    originalText: command,
    extracted,
    user,
    manager
  });

  console.log(`🎯 Pipeline result:`, JSON.stringify(pipelineResult));

  // ── Step 6: Resolve Action (DB calls etc) ─────────────────────
  const finalResponse = await resolveAction(pipelineResult, user, extracted);

  console.log(`🚀 Final response:`, JSON.stringify(finalResponse));

  return res.json(finalResponse);
});

module.exports = { processVoiceCommand };