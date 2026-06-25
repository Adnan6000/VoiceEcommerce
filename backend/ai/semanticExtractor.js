/**
 * Semantic Extractor
 * Converts natural language → structured { brand, priceMin, priceMax, category,
 * color, gender, occasion, attributes, cleanQuery }
 *
 * Works on the NORMALIZED text (after normalizer.js runs).
 * Does NOT classify intent — that is the pipeline's job.
 */

// ─── DICTIONARIES ─────────────────────────────────────────────────────────────

const OCCASION_PATTERNS = {
  party:    /\b(party|formal dinner|night out|gathering|function|event|celebration|birthday)\b/i,
  wedding:  /\b(wedding|shaadi|valima|mehndi|dholki|nikah|barat)\b/i,
  eid:      /\b(eid|chand raat|festival)\b/i,
  casual:   /\b(casual|everyday|daily|office|work|college|university|school|study|class)\b/i,
  sports:   /\b(gym|workout|running|cricket|football|sports|exercise|jogging|hiking|training)\b/i,
  winter:   /\b(winter|cold|warm|woolen|sweater|jacket|heating)\b/i,
  summer:   /\b(summer|hot|lawn|cotton|light)\b/i,
  baby:     /\b(baby|infant|newborn|toddler)\b/i,
  kids:     /\b(kids|children|child|bachay|larkay|larkiyan)\b/i,
};

// Map occasion → implied category when no category is stated
const OCCASION_TO_CATEGORY = {
  party: 'Fashion',   wedding: 'Fashion',   eid: 'Fashion',
  casual: 'Fashion',  sports: 'Sports',     winter: 'Fashion',
  summer: 'Fashion',  baby: 'Kids',         kids: 'Kids',
};

const GENDER_PATTERNS = {
  men:   /\b(men|male|gents|mard|mens)\b/i,
  women: /\b(women|female|ladies|girls|aurat|womens|ladies)\b/i,
  boys:  /\b(boys|boy)\b/i,
  girls: /\b(girls|girl)\b/i,
  kids:  /\b(kids|children|child|unisex)\b/i,
};

const COLOR_PATTERNS = {
  red:    /\b(red|crimson|maroon|ruby|scarlet|laal)\b/i,
  blue:   /\b(blue|navy|azure|indigo|neela)\b/i,
  green:  /\b(green|olive|lime|emerald|sabz)\b/i,
  black:  /\b(black|charcoal|dark|kala)\b/i,
  white:  /\b(white|cream|ivory|safaid)\b/i,
  pink:   /\b(pink|rose|blush|gulabi)\b/i,
  yellow: /\b(yellow|amber|peela)\b/i,
  grey:   /\b(grey|gray|silver)\b/i,
  brown:  /\b(brown|beige|tan|khaki)\b/i,
  purple: /\b(purple|violet|lilac|indigo)\b/i,
  orange: /\b(orange|rust|burnt)\b/i,
  golden: /\b(golden|gold|sona)\b/i,
};

const ATTRIBUTE_PATTERNS = {
  isLatest:  /\b(latest|newest|new model|new arrival|naya|recent|2024|2025|updated)\b/i,
  isBest:    /\b(best|top|recommended|popular|bestseller|number one|no\.?\s*1)\b/i,
  isBudget:  /\b(cheap|affordable|budget|economical|sasta|low price|value for money|inexpensive)\b/i,
  isPremium: /\b(premium|luxury|high end|high-end|branded|expensive|best quality|behtareen|top quality)\b/i,
};

// Category keyword → category name mapping
const CATEGORY_KEYWORDS = {
  'laptop':     'Electronics', 'laptops':    'Electronics',
  'computer':   'Electronics', 'pc':         'Electronics',
  'phone':      'Electronics', 'phones':     'Electronics',
  'mobile':     'Electronics', 'smartphone': 'Electronics',
  'headphones': 'Electronics', 'earbuds':    'Electronics',
  'speaker':    'Electronics', 'speakers':   'Electronics',
  'tv':         'Electronics', 'television': 'Electronics',
  'camera':     'Electronics', 'cameras':    'Electronics',
  'smartwatch': 'Electronics', 'tablet':     'Electronics',
  'gaming':     'Electronics', 'console':    'Electronics',
  'router':     'Electronics', 'charger':    'Electronics',

  'clothes':  'Fashion', 'clothing': 'Fashion', 'outfit':  'Fashion',
  'dress':    'Fashion', 'dresses':  'Fashion', 'wear':    'Fashion',
  'shirt':    'Fashion', 'shirts':   'Fashion', 't-shirt': 'Fashion',
  'kurta':    'Fashion', 'kameez':   'Fashion', 'shalwar': 'Fashion',
  'frock':    'Fashion', 'frocks':   'Fashion', 'kurti':   'Fashion',
  'lehenga':  'Fashion', 'saree':    'Fashion', 'dupatta': 'Fashion',
  'jacket':   'Fashion', 'coat':     'Fashion', 'hoodie':  'Fashion',
  'sweater':  'Fashion', 'jeans':    'Fashion', 'trouser': 'Fashion',
  'suit':     'Fashion', 'tie':      'Fashion', 'abaya':   'Fashion',

  'shoes':    'Shoes',   'sneakers': 'Shoes',   'boots':   'Shoes',
  'sandals':  'Shoes',   'heels':    'Shoes',   'flats':   'Shoes',
  'chappal':  'Shoes',   'footwear': 'Shoes',

  'bag':      'Bags',    'bags':     'Bags',    'handbag': 'Bags',
  'purse':    'Bags',    'backpack': 'Bags',    'wallet':  'Bags',
  'clutch':   'Bags',    'tote':     'Bags',

  'makeup':   'Beauty',  'lipstick': 'Beauty',  'skincare':'Beauty',
  'perfume':  'Beauty',  'fragrance':'Beauty',  'cream':   'Beauty',
  'lotion':   'Beauty',  'shampoo':  'Beauty',  'serum':   'Beauty',

  'furniture':'Home',    'sofa':     'Home',    'bed':     'Home',
  'mattress': 'Home',    'curtain':  'Home',    'carpet':  'Home',
  'kitchen':  'Home',    'crockery': 'Home',    'lamp':    'Home',

  'food':     'Groceries', 'grocery': 'Groceries', 'milk':  'Groceries',
  'sugar':    'Groceries', 'bread':   'Groceries', 'rice':  'Groceries',

  'cricket':  'Sports',  'football': 'Sports',  'gym':     'Sports',
  'sports':   'Sports',  'fitness':  'Sports',  'yoga':    'Sports',

  'toys':     'Toys',    'toy':      'Toys',    'game':    'Toys',
  'lego':     'Toys',    'doll':     'Toys',

  'book':     'Books',   'books':    'Books',   'novel':   'Books',
  'textbook': 'Books',   'notebook': 'Books',
};

// Stop words to strip when building clean search query
const STOP_WORDS = new Set([
  'i','want','need','am','looking','for','wanna','searching','would','like','to','buy',
  'show','find','get','give','me','some','a','an','the','in','by','from','of','with',
  'and','or','please','kindly','can','you','is','are','any','something','tell',
  'suggest','recommend','have','do','does','did','will','shall','could','should',
  'under','below','above','between','within','up','at','least','most',
  'pkr','rupees','price','budget','cost','worth',
  'party','eid','wedding','formal','casual','sports','gym','winter','summer',
  'complete','set','collection','latest','model','new','best','top','search',
  // Urdu stopwords
  'mujhe','chahiye','mein','ka','ki','ke','hai','hain','ek','do','teen',
  'aur','bhi','se','ko','per','par','wala','wali','wale',
]);

// ─── MAIN EXTRACTOR ───────────────────────────────────────────────────────────

function extractSemantics(normalizedText, dbCategories = [], dbBrands = []) {
  const t  = normalizedText.toLowerCase();
  const result = {
    brand:      null,
    priceMin:   null,
    priceMax:   null,
    category:   null,
    color:      null,
    gender:     null,
    occasion:   null,
    attributes: { isLatest: false, isBest: false, isBudget: false, isPremium: false },
    cleanQuery: '',
    keywords:   [],
  };

  let remaining = t;

  // ── 1. Price extraction ────────────────────────────────────────
  // "under 30000", "below PKR 30000", "up to 30000"
  const underMatch = remaining.match(
    /(?:under|below|less than|not more than|maximum|max|within|up to)\s*(?:pkr\.?)?\s*([\d,]+)/i
  );
  if (underMatch) {
    result.priceMax = parseInt(underMatch[1].replace(/,/g, ''), 10);
    remaining = remaining.replace(underMatch[0], ' ');
  }

  // "above 10000", "more than 10000"
  const aboveMatch = remaining.match(
    /(?:above|over|more than|at least|minimum|starting from)\s*(?:pkr\.?)?\s*([\d,]+)/i
  );
  if (aboveMatch) {
    result.priceMin = parseInt(aboveMatch[1].replace(/,/g, ''), 10);
    remaining = remaining.replace(aboveMatch[0], ' ');
  }

  // "between 10000 and 30000"
  const betweenMatch = remaining.match(
    /between\s*(?:pkr\.?)?\s*([\d,]+)\s*(?:and|to|-)\s*(?:pkr\.?)?\s*([\d,]+)/i
  );
  if (betweenMatch) {
    result.priceMin = parseInt(betweenMatch[1].replace(/,/g, ''), 10);
    result.priceMax = parseInt(betweenMatch[2].replace(/,/g, ''), 10);
    remaining = remaining.replace(betweenMatch[0], ' ');
  }

  // Bare number that looks like a price (3000–1000000)
  if (!result.priceMax && !result.priceMin) {
    const bareNum = remaining.match(/\b(\d{4,7})\b/);
    if (bareNum) {
      const n = parseInt(bareNum[1], 10);
      if (n >= 500 && n <= 1000000) {
        result.priceMax = n;
        remaining = remaining.replace(bareNum[0], ' ');
      }
    }
  }

  // ── 2. Color extraction ───────────────────────────────────────
  for (const [color, pattern] of Object.entries(COLOR_PATTERNS)) {
    if (pattern.test(remaining)) {
      result.color = color;
      remaining = remaining.replace(pattern, ' ');
      break;
    }
  }

  // ── 3. Gender extraction ──────────────────────────────────────
  for (const [gender, pattern] of Object.entries(GENDER_PATTERNS)) {
    if (pattern.test(remaining)) {
      result.gender = gender;
      remaining = remaining.replace(pattern, ' ');
      break;
    }
  }

  // ── 4. Occasion extraction ────────────────────────────────────
  for (const [occasion, pattern] of Object.entries(OCCASION_PATTERNS)) {
    if (pattern.test(remaining)) {
      result.occasion = occasion;
      remaining = remaining.replace(pattern, ' ');
      break;
    }
  }

  // ── 5. Attribute flags ────────────────────────────────────────
  for (const [attr, pattern] of Object.entries(ATTRIBUTE_PATTERNS)) {
    if (pattern.test(t)) {
      result.attributes[attr] = true;
      remaining = remaining.replace(pattern, ' ');
    }
  }

  // ── 6. Brand extraction (DB brands first, then static) ────────
  // DB brands from cache take priority (admin may have custom brands)
  const allBrands = [...dbBrands, 'dell','hp','apple','samsung','sony','huawei',
    'xiaomi','oppo','vivo','asus','lenovo','lg','haier','dawlance','tcl',
    'outfitters','khaadi','sapphire','gul ahmed','bonanza','j.','junaid jamshed',
    'nike','adidas','puma','reebok','levis','wrangler','citizen','hide and craft'];

  // Sort by length DESC so "gul ahmed" matches before "ahmed"
  const sortedBrands = [...new Set(allBrands)].sort((a, b) => b.length - a.length);
  for (const brand of sortedBrands) {
    if (!brand) continue;
    const escaped = brand.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    if (new RegExp(`\\b${escaped}\\b`, 'i').test(remaining)) {
      result.brand = brand.toLowerCase();
      remaining = remaining.replace(new RegExp(`\\b${escaped}\\b`, 'gi'), ' ');
      break;
    }
  }

  // ── 7. Category extraction ────────────────────────────────────
  // DB categories first (admin-defined)
  for (const cat of dbCategories) {
    const catName = cat.name.toLowerCase();
    const aliases = [catName];
    if (cat.voice_alias) aliases.push(...cat.voice_alias.split(',').map(a => a.trim().toLowerCase()));
    for (const alias of aliases) {
      if (new RegExp(`\\b${alias}\\b`, 'i').test(remaining)) {
        result.category = cat.name;
        remaining = remaining.replace(new RegExp(`\\b${alias}\\b`, 'gi'), ' ');
        break;
      }
    }
    if (result.category) break;
  }

  // Static keyword map fallback
  if (!result.category) {
    const words = remaining.split(/\s+/);
    for (const word of words) {
      if (CATEGORY_KEYWORDS[word]) {
        result.category = CATEGORY_KEYWORDS[word];
        remaining = remaining.replace(new RegExp(`\\b${word}\\b`, 'gi'), ' ');
        break;
      }
    }
  }

  // ── 8. Occasion → category inference (when no explicit category) ──
  if (!result.category && result.occasion) {
    result.category = OCCASION_TO_CATEGORY[result.occasion] || null;
  }

  // ── 9. Build clean search keywords ───────────────────────────
  const tokens = remaining.split(/\s+/)
    .map(t => t.replace(/[^a-z0-9]/g, ''))
    .filter(t => t.length > 2 && !STOP_WORDS.has(t));

  result.keywords   = tokens;
  result.cleanQuery = tokens.join(' ');

  // If cleanQuery is empty, use brand or category as fallback
  if (!result.cleanQuery) {
    if (result.brand)    result.cleanQuery = result.brand;
    else if (result.category) result.cleanQuery = result.category.toLowerCase();
  }

  return result;
}

module.exports = { extractSemantics };
