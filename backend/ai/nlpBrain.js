/**
 * VocoMart NLP Brain — v2
 * Uses node-nlp for multilingual intent classification ONLY.
 * Semantic extraction (price, brand, etc.) is handled separately in the pipeline.
 * This keeps the NLP model small, fast, and accurate.
 */

const { NlpManager } = require('node-nlp');
const path = require('path');

const MODEL_PATH = path.join(__dirname, 'vocomart-model.nlp');

const manager = new NlpManager({
  languages: ['en', 'ur'],
  forceNER: true,
  nlu: { useNoneFeature: true },
  // Log only errors
  log: false,
});

const trainVocoMartAI = async () => {
  console.log('🧠 Training VocoMart AI v2...');

  // ─── FUZZY WORD ENTITIES ───────────────────────────────────────
  // These fix audio transcription errors INSIDE the NLP layer
  // The regex normalizer (in pipeline) fixes them BEFORE NLP too
  manager.addNamedEntityText('nav_cart', 'cart', ['en'],
    ['cart', 'card', 'basket', 'kart', 'cot', 'catch', 'boto', 'bodo', 'caught']);
  manager.addNamedEntityText('nav_home', 'home', ['en'],
    ['home', 'homepage', 'main page', 'store', 'shop']);
  manager.addNamedEntityText('nav_checkout', 'checkout', ['en'],
    ['checkout', 'check out', 'pay', 'payment', 'place order']);

  manager.addNamedEntityText('color_en', 'red',    ['en'], ['red','crimson','maroon','ruby','scarlet','laal']);
  manager.addNamedEntityText('color_en', 'blue',   ['en'], ['blue','navy','azure','indigo','neela']);
  manager.addNamedEntityText('color_en', 'green',  ['en'], ['green','olive','lime','emerald','sabz']);
  manager.addNamedEntityText('color_en', 'black',  ['en'], ['black','charcoal','dark','kala']);
  manager.addNamedEntityText('color_en', 'white',  ['en'], ['white','cream','ivory','safaid']);
  manager.addNamedEntityText('color_en', 'pink',   ['en'], ['pink','rose','blush','gulabi']);
  manager.addNamedEntityText('color_en', 'yellow', ['en'], ['yellow','gold','amber','peela']);

  // ─── INTENT: GREETINGS ─────────────────────────────────────────
  ['hello','hi','hey','good morning','good evening','salam','assalam o alaikum',
   'hola','greetings','whats up','what is up','howdy'].forEach(d => {
    manager.addDocument('en', d, 'greetings.hello');
  });
  manager.addAnswer('en', 'greetings.hello', 'Hello! Welcome to VocoMart. How can I help you today?');

  ['السلام علیکم','ہیلو','صبح بخیر','آداب','خوش آمدید'].forEach(d => {
    manager.addDocument('ur', d, 'greetings.hello');
  });
  manager.addAnswer('ur', 'greetings.hello',
    'السلام علیکم! وکومارٹ میں خوش آمدید۔ میں آپ کی کیسے مدد کر سکتا ہوں؟');

  // ─── INTENT: CART ACTIONS ──────────────────────────────────────
  // VIEW
  const cartViewDocs = [
    'go to cart','open cart','show my cart','view cart','take me to cart',
    'open my basket','show basket','go to basket','show me card','open card',
    'what is in my cart','what is in my basket','cart items',
  ];
  cartViewDocs.forEach(d => manager.addDocument('en', d, 'cart.view'));
  manager.addAnswer('en', 'cart.view', 'Opening your shopping cart.');

  // ADD
  const cartAddDocs = [
    'add to cart','put in cart','add this to cart','add this item to cart',
    'add it to cart','put this in basket','add this to my basket',
  ];
  cartAddDocs.forEach(d => manager.addDocument('en', d, 'cart.add'));
  manager.addAnswer('en', 'cart.add', 'Adding item to your cart.');

  // CLEAR
  ['clear cart','empty cart','delete all items from cart','remove everything from cart',
   'wipe cart','clean cart'].forEach(d => manager.addDocument('en', d, 'cart.clear'));
  manager.addAnswer('en', 'cart.clear', 'All items removed from your cart.');

  // CHECKOUT
  ['proceed to checkout','checkout','i want to pay','take me to checkout',
   'place order','finish shopping','complete purchase','buy now'].forEach(d => {
    manager.addDocument('en', d, 'cart.checkout');
  });
  manager.addAnswer('en', 'cart.checkout', 'Taking you to checkout.');

  // Urdu cart
  ['کارٹ میں ڈالیں','شامل کریں','خریدیں'].forEach(d => manager.addDocument('ur', d, 'cart.add'));
  manager.addAnswer('ur', 'cart.add', 'کارٹ میں شامل کیا جا رہا ہے۔');
  ['کارٹ کھولیں','کارٹ دیکھیں'].forEach(d => manager.addDocument('ur', d, 'cart.view'));
  manager.addAnswer('ur', 'cart.view', 'آپ کا کارٹ کھل رہا ہے۔');
  ['چیک آؤٹ کریں','ادائیگی کریں'].forEach(d => manager.addDocument('ur', d, 'cart.checkout'));
  manager.addAnswer('ur', 'cart.checkout', 'چیک آؤٹ صفحے پر جا رہے ہیں۔');

  // ─── INTENT: NAVIGATION ────────────────────────────────────────
  ['go to home','go to homepage','back to home','take me home','open homepage',
   'main page','store front'].forEach(d => manager.addDocument('en', d, 'nav.home'));
  manager.addAnswer('en', 'nav.home', 'Taking you to the homepage.');

  ['go to profile','open profile','my account','account settings','show my profile',
   'open my account'].forEach(d => manager.addDocument('en', d, 'nav.profile'));
  manager.addAnswer('en', 'nav.profile', 'Opening your profile.');

  ['show wishlist','my wishlist','saved items','my saved products','open wishlist',
   'favourite items','liked products'].forEach(d => manager.addDocument('en', d, 'nav.wishlist'));
  manager.addAnswer('en', 'nav.wishlist', 'Opening your wishlist.');

  ['log me out','sign me out','logout','log out','close my session','end session',
   'signout'].forEach(d => manager.addDocument('en', d, 'auth.logout'));
  manager.addAnswer('en', 'auth.logout', 'Logging you out securely. Goodbye!');

  ['login','log in','sign in','signin','open login'].forEach(d =>
    manager.addDocument('en', d, 'auth.login'));
  manager.addAnswer('en', 'auth.login', 'Opening sign in page.');

  ['track my order','where is my order','order status','when will my order arrive',
   'check my order','track package','order tracking'].forEach(d =>
    manager.addDocument('en', d, 'order.status'));
  manager.addAnswer('en', 'order.status', 'Fetching your latest order status.');

  // Urdu nav
  ['لاگ آؤٹ','باہر نکلیں'].forEach(d => manager.addDocument('ur', d, 'auth.logout'));
  manager.addAnswer('ur', 'auth.logout', 'آپ کا سیشن محفوظ طریقے سے بند کیا جا رہا ہے۔');
  ['میرا آرڈر کہاں ہے','آرڈر ٹریک کریں'].forEach(d => manager.addDocument('ur', d, 'order.status'));
  manager.addAnswer('ur', 'order.status', 'آپ کے آرڈر کی معلومات حاصل کر رہے ہیں۔');

  // ─── INTENT: CHAT SUPPORT ──────────────────────────────────────
  ['open chat','talk to support','customer support','need help','live support',
   'chat support','connect to agent','speak to human'].forEach(d =>
    manager.addDocument('en', d, 'chat.open'));
  manager.addAnswer('en', 'chat.open', 'Connecting you to live support.');

  // ─── INTENT: PRODUCT SEARCH ───────────────────────────────────
  // Keep these GENERIC — specific extraction is in the pipeline
  // These train the model to recognize "search intent" from natural phrasing
  const searchDocs = [
    'show me laptops', 'find me a phone', 'search for headphones',
    'do you have shoes', 'i want to buy a shirt', 'looking for a dress',
    'i need earbuds', 'give me sneakers', 'can i get a laptop',
    'what phones do you have', 'show electronics', 'find fashion items',
    'i want clothes', 'best laptop for me', 'cheap phones available',
    'i am going to a party i need clothes',
    'i have a wedding show me dresses',
    'need something for eid',
    'gym wear please',
    'show me winter collection',
    'budget phones under 20000',
    'premium laptop brands',
    'latest dell laptop',
    'best samsung phone',
    'red shoes for men',
    'blue dress for women',
    'kids clothes',
    'baby products',
    // Urdu-English mix
    'mujhe laptop chahiye', 'phone dikhao', 'shoes chahiye',
    'kapray dikhao', 'sasta phone', 'best laptop kaun sa hai',
  ];
  searchDocs.forEach(d => manager.addDocument('en', d, 'search.product'));
  manager.addAnswer('en', 'search.product', 'Searching VocoMart catalog for you.');

  // Urdu search
  ['تلاش کریں','مجھے دکھائیں','سامان دیکھنا ہے','لیپ ٹاپ چاہیے','فون دکھاؤ',
   'کپڑے دکھاؤ','جوتے چاہیے'].forEach(d => manager.addDocument('ur', d, 'search.product'));
  manager.addAnswer('ur', 'search.product', 'وکومارٹ میں آپ کے لیے تلاش کر رہے ہیں۔');

  // ─── INTENT: ADMIN NAVIGATION ─────────────────────────────────
  const adminDocs = [
    ['go to admin','open admin panel','admin dashboard','command center','take me to admin'], 'admin.dashboard',
    ['show orders','manage orders','order list','client orders','open orders'], 'admin.orders',
    ['show products','manage products','product list','inventory','stock management'], 'admin.products',
    ['add product','create product','new product','upload product','add new item'], 'admin.add_product',
    ['manage categories','category list','open categories','edit categories'], 'admin.categories',
    ['manage coupons','discount codes','promo codes','open coupons'], 'admin.coupons',
    ['manage customers','user list','show customers','client list'], 'admin.customers',
    ['revenue report','profit and loss','financial report','sales report','show profits',
     'how is business','today earnings','monthly revenue'], 'admin.revenue',
    ['manage delivery','shipping rates','delivery charges','update shipping'], 'admin.delivery',
    ['manage chat','support inbox','chat inbox','open support'], 'admin.chat',
  ];

  for (let i = 0; i < adminDocs.length; i += 2) {
    const docs = adminDocs[i];
    const intent = adminDocs[i + 1];
    docs.forEach(d => manager.addDocument('en', d, intent));
    manager.addAnswer('en', intent, `Opening admin ${intent.replace('admin.', '')} panel.`);
  }

  // ─── TRAIN ─────────────────────────────────────────────────────
  await manager.train();
  await manager.save(MODEL_PATH);
  console.log('✅ VocoMart AI v2 trained and saved.');
};

// Load pre-trained model if it exists, else train fresh
const initializeNLP = async () => {
  const fs = require('fs');
  if (fs.existsSync(MODEL_PATH)) {
    console.log('📦 Loading pre-trained VocoMart AI model...');
    await manager.load(MODEL_PATH);
    console.log('✅ Model loaded.');
  } else {
    await trainVocoMartAI();
  }
};

module.exports = { manager, trainVocoMartAI, initializeNLP };