// ============================================================================
//  IFRA'S LIFE — GAME CONFIGURATION
//  Edit anything in this file to personalise the game. No engine code needed.
// ============================================================================

export const FRIEND_NAME = 'Ifra'
export const GAME_TITLE = "Ifra's Life"
export const GAME_SUBTITLE = 'The Little World of Ifra'
export const TAGLINE = 'Your life. Your rules. Your questionable decisions.'

export const INTRO = {
  greeting: `Welcome, ${FRIEND_NAME}! Your little world is waiting.`,
  joke: "Today, you're the main character. Honestly, when are you not?",
  startButton: 'START MY LIFE',
}

export const TUTORIAL = {
  title: 'How to live your best life',
  desktop: [
    { keys: 'W A S D / Arrows', text: 'Walk around town' },
    { keys: 'Shift', text: 'Run (dramatically)' },
    { keys: 'Space', text: 'Jump' },
    { keys: 'E', text: 'Interact with things & people' },
    { keys: 'Drag mouse', text: 'Look around' },
    { keys: 'Esc', text: 'Pause menu' },
  ],
  mobile: [
    { keys: 'Joystick', text: 'Walk around town' },
    { keys: '★ button', text: 'Interact' },
    { keys: '⤒ button', text: 'Jump' },
    { keys: 'Drag screen', text: 'Look around' },
  ],
  footer: 'Explore, poke everything, and find the secrets hidden around town.',
  button: "Let's go!",
}

// Names of the five locations (also shown on signs and the HUD)
export const LOCATIONS = {
  bedroom: { name: `${FRIEND_NAME}'s Bedroom`, sign: `${FRIEND_NAME}'s Room`, emoji: '🛏️' },
  cafe: { name: 'The Cafe', sign: 'Café Sugarcloud', emoji: '☕' },
  park: { name: 'Friendship Park', sign: 'Friendship Park', emoji: '🌳' },
  shops: { name: 'Shopping Street', sign: 'Shopping Street', emoji: '🛍️' },
  secret: { name: 'The Secret House', sign: '???', emoji: '🔒' },
  town: { name: 'Town Square', emoji: '🏡' },
  garden: { name: 'The Wishing Garden', emoji: '🌷' },
}

// Bedroom object interactions
export const BEDROOM_LINES = {
  mirror: 'Looking fabulous, Ifra. Confidence level: 100%. Humility level: still loading.',
  phone: 'Breaking news: Ifra has 47 unread messages and absolutely no intention of replying.',
  wardrobe: 'Another outfit? Obviously. You have nothing to wear.',
  bed: 'Productivity status: Currently unavailable.',
  window: 'Beautiful weather outside. Unfortunately, your laziness is also beautiful.',
  bookshelf: "A whole shelf of books you're 'definitely going to read next week'.",
  dresser: 'Seventeen lip balms. All of them essential. None of them can be found when needed.',
  plant: "Your plant is thriving. It's the only one here with a consistent routine.",
}

// Cafe
export const CAFE = {
  baristaName: 'Barista Bun',
  baristaGreeting: "Hi hi! Welcome to Café Sugarcloud. What are we feeling today? Don't say 'just water'.",
  preparingSteps: ['Grinding beans with feelings…', 'Steaming the milk dramatically…', 'Adding a pinch of sparkle…', 'Drawing a tiny heart on top…'],
  served: 'Here you go! Made with love and a concerning amount of sugar.',
  menu: [
    { id: 'latte', name: 'Overthinking Latte', price: '3 sighs', color: '#c89b7b', description: "For people who think about things that haven't even happened." },
    { id: 'cappuccino', name: 'Drama Cappuccino', price: '1 plot twist', color: '#a8785a', description: 'Extra drama, zero solutions.' },
    { id: 'mocha', name: 'Main Character Mocha', price: '1 spotlight', color: '#7b4f3a', description: 'Comes with background music and a slow-motion entrance.' },
    { id: 'milkshake', name: 'Happiness Milkshake', price: '2 giggles', color: '#ffb3cf', description: 'Pink, fluffy, and guaranteed to fix at least one bad mood.' },
    { id: 'special', name: 'Ifra Special', price: 'Priceless', color: '#c8b6f2', description: 'One part cuteness, two parts chaos, unlimited attitude.' },
  ],
}

// Friendship Park — collectible hearts
export const HEARTS = [
  "You're genuinely one of those people who make ordinary days more interesting.",
  'Your weird personality is honestly one of your best features. Never lose it.',
  "Just a little reminder that you're appreciated more than you probably realize.",
]

// Golden keys for the Secret House
export const KEYS = [
  { title: 'Golden Key #1', text: 'Found behind your own house. Classic. The answer was home all along.' },
  { title: 'Golden Key #2', text: 'Tucked in the flowers by the pond. Even the ducks were keeping secrets.' },
  { title: 'Golden Key #3', text: 'Hidden between the shops. Of course you found it while shopping.' },
]

// Shopping Street
export const SHOPS = {
  clothing: {
    name: 'Pastel Threads',
    keeper: 'Miss Stitch',
    line: "Welcome! You don't need anything, but I know you'll buy something anyway.",
  },
  accessories: {
    name: 'Bows & Bobs',
    keeper: 'Mr. Sparkle',
    line: "Fashion is temporary. Ifra's shopping decisions are permanent.",
  },
  gifts: {
    name: 'Tiny Treasures',
    keeper: 'Granny Gift',
    line: "Ah, a bag! Because where else would you keep 14 receipts and a single mint?",
  },
  shoes: {
    name: 'Tiptoe Shoes',
    keeper: 'Sole Sister Sue',
    line: "Shoes are just tiny cars for your feet. Browsing is free! For buying, you'll want a bag carrier. Hamza is waiting by the street sign.",
  },
  icecream: {
    name: 'Scoops & Smiles',
    keeper: 'Captain Cone',
    line: "Ice cream tastes better with company! Go grab Hamza from the street sign and come back hungry.",
  },
}

// Shopping Day with Hamza (starts by talking to him at the Shopping Street sign; can be repeated)
export const SHOPPING_DAY = {
  name: 'Hamza', // speaker name shown in dialogue
  short: 'Hamza',
  invite: [
    "Ready? I have a feeling we're going to buy things we don't need today. 😂",
    "And I'm carrying every single bag. Today is all about you. Lead the way!",
  ],
  inviteAgain: [
    'Round two? Yes please! 😄',
    "Come on, let's go! I've been looking forward to this all day.",
  ],
  startNote: 'Shopping Day! Visit the shops. Hamza carries the bags.',
  // Hamza's lines during a shopping session, as [idea, line]. He never repeats a line, or a line with the
  // same idea, in one session (shopping, ice cream and the bike ride); when a pool runs out he just smiles.
  lines: {
    // talking to him while she browses
    explore: [
      ['time', "Take your time, let's explore!"],
      ['enjoy', "Look around, I'm enjoying this!"],
      ['getit', 'Anything catches your eye? Let\'s get it!'],
      ['more', 'Come on, there\'s more to see!'],
      ['pick', "I wonder what you'll pick next! 😂"],
      ['window', 'Ooh, that window display looks cute. Want to peek inside?'],
    ],
    // right after she buys something
    bought: [
      ['getit', 'You like it? Then get it!'],
      ['getit', "If you love it, we're buying it!"],
      ['bags', "Don't worry about the bags. I've got them!"],
      ['more', "Anything else you want? We're not done yet! 😂"],
      ['taste', 'Honestly, you have the best taste. Great pick!'],
      ['proud', 'Best. Shopping. Day. Ever. 😄'],
      ['pick', "I wonder what you'll pick next! 😂"],
    ],
    // once she has a few bags
    nudge: [['icecream', 'Ice cream whenever you want, or one more shop first. Your call! 🍦']],
    // the last purchase, when his arms are completely full: showing off every bag
    showOff: [['rainbow', "Look at me, I'm a walking rainbow of shopping bags! 😂"]],
    full: [['full', "Six bags of happiness! Let's celebrate with ice cream. 🍦"]],
    needPurchase: [['shopfirst', 'Shopping first, then treats! Go on, find something you love. 😄']],
    // on the way to the ice cream kiosk
    toKiosk: [['kiosk', `Yes! To ${SHOPS.icecream.name}, right by the street sign. 🍦`]],
    craving: [['craving', "I can already taste my cookies & cream. Let's hurry! 😋"]],
    // photo stops on the bike ride
    photo: [
      ['photo', 'Photo time! Pick a pose. 📸'],
      ['pretty', 'This spot is too pretty not to take a picture!'],
      ['fridge', "Smile! This one's going on the fridge. 😂"],
      ['copy', "Strike a pose. I'll copy you!"],
      ['album', 'One more for the album! 📸'],
    ],
    // getting back on the bikes after a photo
    remount: [
      ['onward', 'Back on the bikes! 🚲'],
      ['nextstop', 'Next stop, here we come!'],
      ['ahead', 'The best part is still ahead. Let\'s go!'],
      ['wind', 'I love the breeze on these roads. Ready? 🚲'],
    ],
  },
  menuTitle: 'Hamza',
  menuSub: 'Official bag carrier. Biggest cheerleader.',
  keepShopping: 'Keep shopping',
  iceCreamBreak: 'Ice cream break 🍦',
  maxBags: 6,
  shops: {
    clothing: {
      color: '#f07aa8',
      items: [
        { id: 'cardigan', name: 'Cloud-soft cardigan', emoji: '🧥', tag: 'Like wearing a hug.', price: '2 compliments' },
        { id: 'sundress', name: 'Twirly sundress', emoji: '👗', tag: 'Spinning is mandatory.', price: '1 twirl' },
        { id: 'hoodie', name: 'Oversized hoodie', emoji: '🫶', tag: 'Certified nap gear.', price: '3 yawns' },
        { id: 'scarf', name: 'Pastel silk scarf', emoji: '🧣', tag: 'Instant main character.', price: '1 hair flip' },
      ],
    },
    shoes: {
      color: '#ffb98a',
      items: [
        { id: 'sneakers', name: 'Sparkly sneakers', emoji: '👟', tag: 'Glitter with every step.', price: '4 happy dances' },
        { id: 'flats', name: 'Ballet flats', emoji: '🩰', tag: 'Graceful. Allegedly.', price: '1 pirouette' },
        { id: 'boots', name: 'Cute ankle boots', emoji: '👢', tag: 'For dramatic entrances.', price: '2 struts' },
        { id: 'slippers', name: 'Fluffy bunny slippers', emoji: '🐰', tag: 'Your bunny approves.', price: '5 giggles' },
      ],
    },
    accessories: {
      color: '#8f74d6',
      items: [
        { id: 'sunnies', name: 'Heart sunglasses', emoji: '🕶️', tag: 'Hides eye-rolls perfectly.', price: '1 wink' },
        { id: 'clips', name: 'Pearl hair clips', emoji: '🦪', tag: 'Tiny but powerful.', price: '3 sparkles' },
        { id: 'scrunchies', name: 'Scrunchie trio', emoji: '🎀', tag: 'One for every mood.', price: '2 smiles' },
        { id: 'minibag', name: 'Mini handbag', emoji: '👜', tag: 'Fits one lip balm. Maybe.', price: '1 hmm' },
      ],
    },
    gifts: {
      color: '#5fbf98',
      items: [
        { id: 'candle', name: 'Cozy scented candle', emoji: '🕯️', tag: 'Smells like a good day.', price: '1 deep breath' },
        { id: 'plushie', name: 'Squishy plushie', emoji: '🧸', tag: 'Emotional support, included.', price: '2 hugs' },
        { id: 'journal', name: 'Pastel journal', emoji: '📓', tag: 'For big plans and doodles.', price: '1 idea' },
        { id: 'globe', name: 'Mini snow globe', emoji: '🔮', tag: 'Shake for instant calm.', price: '3 shakes' },
      ],
    },
  },
  flavours: [
    { id: 'strawberry', name: 'Strawberry', color: '#ffb3cf' },
    { id: 'vanilla', name: 'Vanilla', color: '#fff3d6' },
    { id: 'chocolate', name: 'Chocolate', color: '#8a5a44' },
    { id: 'mint', name: 'Mint choc chip', color: '#b5ead7' },
    { id: 'mango', name: 'Mango', color: '#ffd36b' },
    { id: 'blueberry', name: 'Blueberry', color: '#b8b5f2' },
  ],
  hamzaFlavour: { id: 'cookies', name: 'Cookies & cream', color: '#efe8e0' },
  flavourTitle: 'Pick your flavour!',
  flavourSub: "Hamza already chose cookies & cream. He's very predictable.",
  // the chat on the bench (n = number of bags)
  chat: (flavour, n) => [
    { who: 'hamza', text: 'Okay. Best decision of the whole day: ice cream. 🍦' },
    { who: 'ifra', text: `${flavour} was the right call.` },
    { who: 'hamza', text: `Bold choice. Iconic. Slightly dramatic. Very you. 😂` },
    { who: 'ifra', text: `Thank you for carrying all ${n} bag${n === 1 ? '' : 's'}.` },
    { who: 'hamza', text: "Are you kidding? Seeing you this happy is the best part of my day." },
    { who: 'hamza', text: "Oh, wait. Before we go, there's one more bag. This one is for you." },
  ],
  gift: {
    from: 'From Hamza',
    tap: 'Tap the bag to open it',
    item: 'A tiny golden star charm',
    itemEmoji: '🌟',
    message: 'You deserve nice things, not just on your birthday, but every day. ❤️',
    thanks: 'Thank you, Hamza ❤️',
  },
  goodbye: 'Same time next shopping day? 😄',
}

// The bicycle ride after ice cream, and its ending at Sunset Point
export const BIKE_RIDE = {
  suggest: [
    "Okay, I'm not ready for today to end yet. We're not done!",
    'How about a bicycle ride? I got us two matching bikes. 🚲',
    "Your bags can ride on the back of my bike. Let's go see the prettiest parts of town!",
  ],
  start: ['Follow the pink markers. I know all the pretty spots. 🌸', "And don't worry, I'll ride right beside you."],
  controls: { desktop: 'WASD / arrows to steer · Shift to go faster · E to stop for a photo', touch: 'Joystick to steer · ★ to stop for a photo' },
  // what Hamza says as they reach each stop
  stops: {
    lane: 'Pastel Lane! Every house here looks like a cupcake. 🧁',
    flowers: 'The Flower Garden! Want to stop for a photo? 🌷',
    bridge: 'Our little bridge! Ring your bell! 🛎️',
    lake: "Look, ducks! They're judging our riding skills. 🦆",
    hidden: 'The hidden path! Hardly anyone knows about this one. 🤫',
  },
  poses: [
    { id: 'wave', label: 'Wave', emoji: '👋' },
    { id: 'cheer', label: 'Cheer', emoji: '🙌' },
    { id: 'peace', label: 'Peace', emoji: '✌️' },
    { id: 'heart', label: 'Heart', emoji: '🫶' },
  ],
  endingArrive: 'Last stop. Sunset Point. Come, stand with me for a minute.',
  ending: [
    'You know, in real life, our plans keep getting cancelled for one reason or another. We always talk about doing things like this, but somehow it never happens.',
    "So I thought... let's finally make it happen here.",
    'At least in this little world, we got to go shopping, have ice cream and go on that bicycle ride together. ❤️',
  ],
  card: "Some plans may take a little longer to happen, but that doesn't make them any less special. I'm glad we got to share this little adventure together. ❤️",
}

// Town NPCs (wandering / standing characters)
export const NPCS = {
  mayor: { name: 'Mayor Muffin', line: "Ah, Ifra! The town's been suspiciously calm without you. Please fix that." },
  gardener: { name: 'Gardener Fern', line: "These flowers bloom every time you walk past. Coincidence? I think not." },
  kid: { name: 'Pip', line: 'Are you THE Ifra? My mom says you are "a lot". I think that means awesome.' },
}

// Optional hidden easter eggs (press E on them)
export const EASTER_EGGS = {
  treeSign: { title: 'Secret Sign', text: "Ifra's official overthinking headquarters." },
  tinyNpc: { title: 'Tiny Villager', text: 'I heard Ifra was coming. Everyone act cool!' },
  bedroomButton: { title: 'Mysterious Button', text: 'Congratulations! You found absolutely nothing useful.' },
  cafeMug: { title: 'Forgotten Mug', text: "Coffee cannot fix everything. But it's worth trying." },
  parkSign: { title: 'Suspicious Sign', text: 'Main character energy detected.' },
  duck: { title: 'Rubber Duck', text: "Quack. (Translation: you're doing great, sweetie.)" },
  bench: { title: 'Lonely Bench', text: 'You sat down for 3 seconds. Personal record for rest without a phone.' },
}

// Locked house
export const SECRET_HOUSE = {
  lockedLine: (keys) => `It's locked tight. Secret House Keys: ${keys}/3. Maybe they're hidden around town…`,
  unlockLine: 'Click… clack… *CLUNK*! The Secret House is open!',
  enterPrompt: 'Enter the Secret House',
}

// Quests (shown in the tracker in order)
export const QUESTS = {
  explore: 'Explore the town',
  cafe: 'Visit the cafe',
  keys: 'Find three golden keys',
  unlock: 'Unlock the secret house',
  enter: 'Enter the secret house',
  gift: 'Open your gift',
  done: 'Live happily ever after',
}

// Achievement badges
export const ACHIEVEMENTS = {
  firstSteps: { name: 'First Steps', desc: 'Started your little life.', emoji: '👣' },
  explorer: { name: 'Town Explorer', desc: 'Discovered all five locations.', emoji: '🗺️' },
  caffeinated: { name: 'Caffeinated', desc: 'Ordered a drink at the cafe.', emoji: '☕' },
  connoisseur: { name: 'Drink Connoisseur', desc: 'Tried every drink on the menu.', emoji: '🧋' },
  heartCollector: { name: 'Full Heart', desc: 'Found all three hearts in the park.', emoji: '💖' },
  keyMaster: { name: 'Key Master', desc: 'Collected all three golden keys.', emoji: '🗝️' },
  fashionista: { name: 'Fashionista', desc: 'Changed your look at the shops.', emoji: '👗' },
  nosy: { name: 'Professionally Nosy', desc: 'Interacted with every bedroom object.', emoji: '🔍' },
  eggHunter: { name: 'Easter Egg Hunter', desc: 'Found 5 hidden secrets.', emoji: '🥚' },
  social: { name: 'Social Butterfly', desc: 'Talked to every townsperson.', emoji: '🦋' },
  theEnd: { name: 'Gift Opened', desc: 'Found the secret at the end of it all.', emoji: '🎁' },
}

// Customisation options
export const CUSTOMIZE = {
  hairColors: ['#2b1d1a', '#5a3a2e', '#8a5a3c', '#c98b5a', '#e8c27a', '#d46a8c', '#9b7fd9'],
  outfitColors: ['#c8b6f2', '#f7a8c4', '#a9d6f5', '#b5ead7', '#ffe7a0', '#ffffff', '#ffb98a'],
  outfitStyles: [
    { id: 'cardigan', label: 'Cardigan Set' },
    { id: 'dress', label: 'Cute Dress' },
    { id: 'sporty', label: 'Comfy Hoodie' },
  ],
  skinTones: ['#f6d9c4', '#f1c7a8', '#e2ac86', '#c98d68', '#a86f4f', '#7f5139'],
  hairAccessories: [
    { id: 'hoops', label: 'Gold Hoops' },
    { id: 'bow', label: 'Big Bow' },
    { id: 'flower', label: 'Flower Clip' },
    { id: 'clips', label: 'Star Clips' },
    { id: 'none', label: 'None' },
  ],
  hats: [
    { id: 'none', label: 'No Hat' },
    { id: 'beret', label: 'Beret' },
    { id: 'sunhat', label: 'Sun Hat' },
    { id: 'crown', label: 'Tiny Crown' },
    { id: 'cat', label: 'Cat Ears' },
  ],
  bags: [
    { id: 'none', label: 'No Bag' },
    { id: 'purse', label: 'Heart Purse' },
    { id: 'backpack', label: 'Bunny Backpack' },
    { id: 'tote', label: 'Tote Bag' },
  ],
  hairStyles: [
    { id: 'waves', label: 'Soft Waves' },
    { id: 'buns', label: 'Space Buns' },
    { id: 'long', label: 'Long & Wavy' },
    { id: 'ponytail', label: 'Ponytail' },
    { id: 'bob', label: 'Cute Bob' },
  ],
}

// Ifra's default look (premium avatar: detailed face, layered outfit, sneakers)
export const DEFAULT_LOOK = {
  premium: true,
  hairColor: '#2b1d1a',
  hairStyle: 'waves',
  hairAccessory: 'hoops',
  eyeColor: '#5a3825',
  skin: '#f1c7a8',
  outfitStyle: 'cardigan',
  outfitColor: '#c8b6f2',
  bottomColor: '#7b93d1',
  hat: 'none',
  bag: 'tote',
}

// Bunny companion (waits outside Ifra's front door, then follows her around town)
export const BUNNY = {
  meetSpeaker: 'A fluffy surprise',
  meet: 'Oh! Looks like someone has been waiting for you! 🐰❤️',
  menuTitle: 'Your bunny',
  menuSub: "Apparently you're its favourite human now.",
  pet: { label: 'Pet the bunny', emoji: '🤍', note: 'Happy hop! The bunny loves head pats.' },
  feed: { label: 'Feed a little carrot', emoji: '🥕', note: 'Crunch, crunch… best carrot ever, apparently.' },
  sit: { label: 'Sit with me', emoji: '🐰', note: 'The bunny snuggles up beside you.' },
  close: 'Maybe later',
}

// Final surprise
export const FINALE = {
  foundTitle: 'YOU FOUND THE SECRET!',
  openButton: 'OPEN YOUR GIFT',
  envelopeLabel: `For ${FRIEND_NAME}`,
  envelopeHint: 'Tap the envelope to open it',
  letterGreeting: `Dear ${FRIEND_NAME},`,
  letterParagraphs: [
    'Happy Birthday! ❤️',
    'I hope this new chapter of your life brings you countless reasons to smile, beautiful surprises, exciting opportunities and everything your heart has been quietly wishing for.',
    'I hope you never stop dreaming big, never doubt your abilities and never settle for less than the happiness you deserve.',
    "May you achieve all those things you sometimes think about but don't always say out loud. May life surprise you in the loveliest ways, and may you always find reasons to be proud of yourself.",
    'I made this little world with the hope that, even for a few minutes, it would make you smile and remind you how much happiness one person can bring into the lives of others.',
    "And if there's one thing I wish for you, it's that life treats you gently, your dreams find their way to you, and you always have something beautiful to look forward to.",
    'Keep being your wonderfully unique self. Keep laughing, keep dreaming, keep being a little dramatic, and never lose that spark that makes you, you.',
    "Happy Birthday, Ifra. Here's to you, your dreams and all the beautiful moments still waiting ahead. ❤️",
  ],
  letterClosing: 'With love,',
  letterSignature: 'Hamza Ali', // who the letter is from
  theEnd: 'THE END... OR MAYBE JUST ANOTHER ADVENTURE.',
  gardenButton: 'VISIT THE WISHING GARDEN',
  playAgain: 'PLAY AGAIN',
}

// Wishing Garden (opens from the end of the letter)
export const WISHING_GARDEN = {
  recipient: 'Hamza Ali', // who receives the wishes
  title: 'The Wishing Garden',
  intro: 'Every birthday comes with wishes. This little garden is here to listen to yours. ❤️',
  enterButton: 'Step into the garden',
  hint: 'Walk up to a glowing wish orb or the pond and press E to make your wishes.',
  wishes: [
    { title: 'Something for yourself', prompt: "What is one thing you've always wanted to experience?", emoji: '🌸', color: '#ff9cc2' },
    { title: 'A big dream', prompt: "What's a dream you'd love to make come true one day?", emoji: '🌙', color: '#c8b6f2' },
    { title: 'A little joy', prompt: "What's one small thing that always makes your day better?", emoji: '💖', color: '#ffd36b' },
  ],
  maxLength: 1000,
  reviewTitle: 'Your three wishes',
  consent: 'Your three wishes will be shared with Hamza Ali when you submit them. Only share what you\'re comfortable sharing. ❤️',
  submitButton: 'Submit My Wishes ❤️',
  laterButton: 'Maybe Later',
  sending: 'Sending your wishes to the stars…',
  success: 'Your wishes are now on their way. May this new chapter bring you closer to everything your heart hopes for. ❤️',
  alreadySent: 'Your wishes are already on their way to the stars. ✨',
  failed: "Your wishes couldn't be sent just now. They're still here, so you can try again in a moment.",
  notConfigured: "The wishing well isn't connected yet, so nothing was sent. Your wishes are still here; please try again later.",
  backToLetter: 'Back to my letter',
}

export const MISC = {
  interactPrompt: 'Press E to interact',
  pauseTitle: 'Paused',
  pauseJoke: 'Life paused. If only it were this easy in real life.',
}
