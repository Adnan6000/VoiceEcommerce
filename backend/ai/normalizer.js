/**
 * Audio Transcription Normalizer
 * Fixes common STT (Speech-to-Text) errors before NLP or regex processing.
 * These are the real-world errors that come from browser SpeechRecognition.
 */

// Word-level substitutions (whole word match only)
const WORD_CORRECTIONS = {
  // Cart variants
  'card': 'cart', 'kart': 'cart', 'cot': 'cart', 'caught': 'cart',
  'bodo': 'cart', 'boto': 'cart', 'cord': 'cart',

  // Checkout variants
  'procedure': 'proceed',

  // Admin panel speech errors
  'admission': 'admin', 'administer': 'admin', 'adminpanel': 'admin panel',
  'admon': 'admin', 'edmin': 'admin', 'addmin': 'admin',

  // Navigation
  'whole page': 'home page', 'whom': 'home', 'hom': 'home',
  'profil': 'profile', 'profiil': 'profile',
  'whislist': 'wishlist', 'wish list': 'wishlist', 'whishlist': 'wishlist',

  // Common STT errors for English-Urdu speakers
  'leptop': 'laptop', 'laptob': 'laptop', 'laptopp': 'laptop',
  'mubile': 'mobile', 'mobil': 'mobile', 'mobail': 'mobile',
  'fone': 'phone', 'phon': 'phone',
  'shoos': 'shoes', 'shuz': 'shoes', 'shoez': 'shoes',
  'cloths': 'clothes', 'clotes': 'clothes', 'clots': 'clothes',
  'headfone': 'headphones', 'head fone': 'headphones', 'hed phones': 'headphones',

  // Order / customer
  'costumer': 'customer', 'costumers': 'customers',
  'oder': 'order', 'oders': 'orders',

  // Price words
  'rupees': 'PKR', 'rs': 'PKR', 'rupia': 'PKR', 'rupe': 'PKR',
  'lakh': '100000', 'lac': '100000',
  'thousand': '000',

  // Urdu-English mix normalization
  'chahiye': 'i want', 'chahyea': 'i want', 'chaiye': 'i want',
  'dikhao': 'show me', 'dikhaao': 'show me',
  'mujhe': 'i want', 'mujhy': 'i want',
  'sasta': 'budget', 'saste': 'budget', 'kam daam': 'affordable',
  'naya': 'new', 'naye': 'new', 'latest': 'latest',
  'behtareen': 'best', 'behtreen': 'best',
  'zyada': 'above', 'se zyada': 'above',
  'kam': 'under', 'se kam': 'under',
  'tak': 'up to',
  'aur': 'and',
  'liye': 'for',

  // Occasion words
  'shaadi': 'wedding', 'shadi': 'wedding', 'valima': 'wedding',
  'dholki': 'party', 'mehndi': 'party', 'function': 'event',
  'sardi': 'winter', 'garam': 'summer',
  'kapray': 'clothes', 'libaas': 'clothes', 'libas': 'clothes',
  'joote': 'shoes', 'jute': 'shoes', 'chappal': 'sandals',
};

// Phrase-level corrections (must come before word corrections)
const PHRASE_CORRECTIONS = [
  // Speech recognition common misheard phrases
  [/\bcheck\s*out\b/gi, 'checkout'],
  [/\bchick\s*out\b/gi, 'checkout'],
  [/\bgo\s*to\s*(the\s*)?(admission|administer)\b/gi, 'go to admin'],
  [/\bmove\s*to\s*(the\s*)?(admission|administer)\b/gi, 'go to admin'],
  [/\bopen\s*(the\s*)?(admission|administer)\b/gi, 'open admin'],
  [/\b(show|open)\s*(me\s+)?(my\s+)?cart\b/gi, 'show cart'],
  [/\b(show|open)\s*(me\s+)?(my\s+)?card\b/gi, 'show cart'],
  [/\badd\s+to\s+(call|card)\b/gi, 'add to cart'],
  [/\bopen\s+(call|card)\b/gi, 'open cart'],
  [/\b(show|open)\s+(me\s+)?products?\b/gi, 'show products'],
  [/\b(show|open)\s+(me\s+)?customers?\b/gi, 'show customers'],
  [/\b(show|open)\s+(me\s+)?orders?\b/gi, 'show orders'],
  [/\b(xiaomi|show me)\s+customers?\b/gi, 'show customers'],
  [/\bfill\s*(my|the)?\s*(email|address|phone|name)\b/gi, 'fill $2'],

  // Model/product corrections
  [/latetest model/gi, 'latest model'],
  [/latest modal/gi,   'latest model'],
  [/new modal/gi,      'new model'],

  // Price/number
  [/se kam\s*ka/gi,    'under'],
  [/se zyada\s*ka/gi,  'above'],
  [/(\d+)\s*hazar/gi,  (_, n) => `${n}000`],
  [/(\d+)\s*lakh/gi,   (_, n) => `${n}00000`],
  [/\b(\d+)\s*k\b/gi,  (_, n) => `${n}000`],
  [/price of\s+/gi,    ''],
  [/under the\s+/gi,   'under '],
  [/below the\s+/gi,   'under '],
];

/**
 * normalize(rawText) → cleaned string
 * Apply phrase corrections first, then word corrections.
 */
function normalize(raw) {
  if (!raw || typeof raw !== 'string') return '';

  let text = raw.trim().toLowerCase();

  // 1. Phrase corrections
  PHRASE_CORRECTIONS.forEach(([pattern, replacement]) => {
    text = text.replace(pattern, replacement);
  });

  // 2. Word corrections (whole-word boundary)
  const words = text.split(/\s+/);
  const corrected = words.map(w => WORD_CORRECTIONS[w] || w);
  text = corrected.join(' ');

  // 3. Collapse whitespace
  text = text.replace(/\s+/g, ' ').trim();

  return text;
}

module.exports = { normalize };
