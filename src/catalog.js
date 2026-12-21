// WealthWay task catalogue: the "ways to earn" and every item inside them.
// Edit this file to add, remove or re-price tasks. Rewards are in KES and are only
// credited when an admin approves a submission.
const { EXTRA_APPS, EXTRA_HOTELS } = require('./catalog-extra');

const CATEGORIES = [
  // ---- Tasks ----
  { key: 'apps',     name: 'Apps Rating',      group: 'Tasks', icon: 'star',            color: '#4f46e5', status: 'live', wallet: 'App rating wallet',
    blurb: 'Pick an app, rate it honestly and get paid once your rating is approved.', unit: 'rated', verb: 'Rate', payLabel: 'Pays per app', payNote: 'For every approved rating' },
  { key: 'hotels',   name: 'Hotel Marketing',  group: 'Tasks', icon: 'building-2',      color: '#f97316', status: 'live', wallet: 'Hotel royalties wallet',
    blurb: 'Review famous hotels, resorts and palaces around the world. Every approved review pays.', unit: 'reviewed', verb: 'Review', payLabel: 'Pays per review', payNote: 'Depends on the stay' },
  { key: 'surveys',  name: 'Paid Surveys',     group: 'Tasks', icon: 'clipboard-list',  color: '#1f8f70', status: 'live', wallet: 'Survey wallet',
    blurb: 'Answer short surveys about everyday life in Kenya. Each approved survey pays.', unit: 'done', verb: 'Answer', payLabel: 'Pays per survey', payNote: 'For every approved survey' },
  { key: 'videos',   name: 'Video Rewards',    group: 'Tasks', icon: 'circle-play',     color: '#111111', status: 'live', wallet: 'Video wallet',
    blurb: 'Watch a video to the end, answer one question about it and claim the reward.', unit: 'watched', verb: 'Watch', payLabel: 'Pays per video', payNote: 'Watch to the end to claim' },
  { key: 'ai',       name: 'AI Training',      group: 'Tasks', icon: 'cpu',             color: '#4f46e5', status: 'live', wallet: 'AI royalties wallet',
    blurb: 'Help train AI by choosing the better answer and explaining why.', unit: 'done', verb: 'Train', payLabel: 'Pays per task', payNote: 'For every approved answer' },
  { key: 'writing',  name: 'Content Writing',  group: 'Tasks', icon: 'pen-line',        color: '#f97316', status: 'live', wallet: 'Writing wallet',
    blurb: 'Write short, original pieces from a brief. Approved pieces get paid.', unit: 'written', verb: 'Write', payLabel: 'Pays per piece', payNote: 'Original work only' },
  { key: 'connect',  name: 'Connect and Earn', group: 'Tasks', icon: 'messages-square', color: '#1f8f70', status: 'live', page: 'feature', wallet: 'Chat royalties wallet' },
  { key: 'walk',     name: 'Walk & Earn',      group: 'Tasks', icon: 'footprints',      color: '#111111', status: 'live', page: 'feature', wallet: 'Walk royalties wallet' },
  { key: 'digital',  name: 'Digital Products', group: 'Tasks', icon: 'package',         color: '#4f46e5', status: 'live', page: 'feature', wallet: 'Digital sales wallet' },
  { key: 'loans',    name: 'Instant Loans',    group: 'Tasks', icon: 'hand-coins',      color: '#f97316', status: 'live', page: 'feature', wallet: 'Instant loan wallet' },
  { key: 'y99',      name: 'Y99',              group: 'Tasks', icon: 'share-2',         color: '#1f8f70', status: 'live', page: 'feature', wallet: 'Y99 royalties wallet' },
  // ---- Games & trading ----
  { key: 'spin',     name: 'Lucky Spin',       group: 'Games & trading', icon: 'flower',      color: '#4f46e5', status: 'live', page: 'feature', wallet: 'Spin wallet' },
  { key: 'aviator',  name: 'Sky Rush',         group: 'Games & trading', icon: 'plane',       color: '#f97316', status: 'live', page: 'feature', wallet: 'Sky Rush wallet' },
  { key: 'forex',    name: 'Forex Trading',    group: 'Games & trading', icon: 'trending-up', color: '#111111', status: 'live', page: 'feature', wallet: 'Forex wallet' },
  // ---- Invite & compete ----
  { key: 'affiliate',   name: 'Affiliate Network', group: 'Invite & compete', icon: 'users',  color: '#1f8f70', status: 'live', page: 'affiliate' },
  { key: 'leaderboard', name: 'Leaderboard',       group: 'Invite & compete', icon: 'trophy', color: '#f97316', status: 'live', page: 'leaderboard' },
];

let n = 0;
const id = (p) => p + '-' + (++n);

// Website of each app — used to show its real logo
const APP_DOMAINS = {"My OneApp": "safaricom.co.ke", "eCitizen": "ecitizen.go.ke", "LinkedIn": "linkedin.com", "Equity Mobile": "equitybank.co.ke", "KCB Mobile": "kcbgroup.com", "NCBA NOW": "ncbagroup.com", "Co-op Bank Mobile": "co-opbank.co.ke", "SC Mobile Kenya": "sc.com", "I&M OTG": "imbankgroup.com", "Stanbic Mobile": "stanbicbank.co.ke", "PesaPap": "familybank.co.ke", "DTB 24/7": "dtbafrica.com", "My Airtel": "airtelkenya.com", "MySafaricom": "safaricom.co.ke", "Jiji": "jiji.co.ke", "Citizen Digital": "citizen.digital", "Claude": "claude.ai", "Microsoft Copilot": "copilot.microsoft.com", "ChatGPT": "chatgpt.com", "Gemini": "gemini.google.com", "Microsoft Excel": "office.com", "Google Docs": "docs.google.com", "Google Sheets": "sheets.google.com", "Adobe Acrobat Reader": "adobe.com", "CamScanner": "camscanner.com", "Zoom": "zoom.us", "Google Chrome": "google.com", "Opera Mini": "opera.com", "Gmail": "mail.google.com", "Facebook Lite": "facebook.com", "Clash of Clans": "supercell.com", "Roblox": "roblox.com", "Dream League Soccer": "ftgames.com", "EA SPORTS FC Mobile": "ea.com", "KRA M-Service": "kra.go.ke", "Afyangu": "health.go.ke", "MyPower": "kplc.co.ke"};

const APPS = [
  ['My OneApp','Finance','Safaricom PLC','Safaricom\'s all-in-one app for M-PESA, airtime, data and offers.',1000],
  ['eCitizen','Government','eCitizen','Apply for and pay for Kenyan government services in one place.',1000],
  ['LinkedIn','Social','LinkedIn','Build your professional network and find jobs.',1000],
  ['Equity Mobile','Banking','Equity Group','Send money, pay bills and check your Equity account balance.',850],
  ['KCB Mobile','Banking','KCB Bank Group','Move money, pay bills and get statements from your KCB account.',800],
  ['NCBA NOW','Banking','NCBA','Bank with NCBA on the go: transfers, bills and savings.',650],
  ['Co-op Bank Mobile','Banking','Co-operative Bank of Kenya','Everyday Co-op banking from your phone.',700],
  ['SC Mobile Kenya','Banking','Standard Chartered Bank','Manage your Standard Chartered accounts and cards from your phone.',600],
  ['I&M OTG','Banking','I&M Bank','I&M Bank\'s app for transfers, bill payments and account services.',550],
  ['Stanbic Mobile','Banking','Stanbic Bank Kenya','Bank with Stanbic Kenya on the go: transfers, bills and statements.',600],
  ['PesaPap','Banking','Family Bank','Family Bank\'s app to send money, pay bills and buy airtime.',500],
  ['DTB 24/7','Banking','Diamond Trust Bank','Diamond Trust Bank\'s mobile banking app.',500],
  ['My Airtel','Telecom','Airtel Africa','Top up airtime, buy bundles and manage your Airtel number.',600],
  ['MySafaricom','Telecom','Safaricom PLC','Manage your Safaricom line, bundles and M-PESA statements.',850],
  ['Jiji','Shopping','Jiji Group','Buy and sell anything locally, from phones to cars to furniture.',750],
  ['Citizen Digital','News','Royal Media Services','Live TV and the latest Kenyan news from Citizen.',650],
  ['Claude','AI assistant','Anthropic PBC','An AI assistant for writing, research, study and ideas.',650],
  ['Microsoft Copilot','AI assistant','Microsoft Corporation','Microsoft\'s AI for answers, writing help and images.',600],
  ['ChatGPT','AI assistant','OpenAI','An AI chatbot for questions, writing and learning.',600],
  ['Gemini','AI assistant','Google LLC','Google\'s AI assistant for everyday tasks.',600],
  ['Microsoft Excel','Productivity','Microsoft Corporation','Build spreadsheets, charts and budgets on your phone.',500],
  ['Google Docs','Productivity','Google LLC','Write and edit documents with others in real time.',500],
  ['Google Sheets','Productivity','Google LLC','Create, edit and share spreadsheets with others.',500],
  ['Adobe Acrobat Reader','Productivity','Adobe','View, comment on and sign PDF documents.',500],
  ['CamScanner','Productivity','INTSIG','Turn your camera into a scanner for documents and receipts.',550],
  ['Zoom','Productivity','Zoom','Host or join video meetings and webinars on your phone.',500],
  ['Google Chrome','Browser','Google LLC','Fast, secure web browsing with your bookmarks synced.',500],
  ['Opera Mini','Browser','Opera','A light browser that saves data.',500],
  ['Gmail','Email','Google LLC','Read, write and organise email from your Google account.',500],
  ['Facebook Lite','Social','Meta Platforms','A smaller Facebook that runs on any phone and any network.',500],
  ['Clash of Clans','Games','Supercell','Build a village, train an army and raid other clans.',650],
  ['Roblox','Games','Roblox Corporation','Explore and play games created by a huge community.',600],
  ['Dream League Soccer','Games','First Touch Games','Create your club, sign players and rise through the divisions.',900],
  ['EA SPORTS FC Mobile','Games','Electronic Arts','Collect real footballers and play matches on your phone.',850],
  ['KRA M-Service','Government','Kenya Revenue Authority','File nil returns, check your PIN and handle KRA tasks on mobile.',950],
  ['Afyangu','Government','Digital Health Agency','Register for SHA cover and view your health records.',900],
  ['MyPower','Utilities','KPLC','Buy tokens, pay bills and report outages to Kenya Power.',750],
].map(([name, category, publisher, desc, reward]) => ({ id: id('app'), name, category, publisher, desc, reward, domain: APP_DOMAINS[name] || '' }))
  .concat(EXTRA_APPS.map(([name, category, publisher, desc, reward, domain]) => ({ id: id('app'), name, category, publisher, desc, reward, domain })));

// Optional real photos (only ones you own or may use). Put files in public/assets/hotels/
// Example:  'Burj Al Arab Jumeirah': 'assets/hotels/burj.jpg',
const HOTEL_PHOTOS = {
};

// Wikipedia article for each hotel — its main photo (from Wikimedia Commons) is shown on the card
const HOTEL_WIKI = {"Burj Al Arab Jumeirah": "Burj_Al_Arab", "Atlantis The Royal": "Atlantis_The_Royal", "The Ritz London": "The_Ritz_London", "The Savoy": "Savoy_Hotel", "Le Meurice": "Le_Meurice", "Hôtel Plaza Athénée": "Hôtel_Plaza_Athénée", "The Plaza": "Plaza_Hotel", "The St. Regis New York": "St._Regis_New_York", "Marina Bay Sands": "Marina_Bay_Sands", "Raffles Singapore": "Raffles_Hotel", "Belmond Hotel Caruso": "Hotel_Caruso", "Emirates Palace Mandarin Oriental": "Emirates_Palace", "Hotel Sacher Wien": "Hotel_Sacher", "Giraffe Manor": "Giraffe_Manor", "Four Seasons Bali at Sayan": "Four_Seasons_Resort_Bali_at_Sayan", "Hemingways Nairobi": "Hemingways_Nairobi", "Angama Mara": "Angama_Mara"};

const HOTELS = [
  ['Burj Al Arab Jumeirah','Jumeirah Beach Road, Umm Suqeim, Dubai, UAE','Dubai','Iconic Luxury','Sail-shaped tower on its own island off Jumeirah Beach.',4.9,650],
  ['Atlantis The Royal','Crescent Road, The Palm, Dubai, UAE','Dubai','Resort','Glass tower resort at the tip of the Palm with sky pools.',4.8,600],
  ['The Ritz London','150 Piccadilly, Mayfair, London, UK','London','Classic Grand Hotel','Belle Époque landmark on Piccadilly, famous for afternoon tea.',4.8,600],
  ['The Savoy','Strand, London, UK','London','Classic Grand Hotel','Art Deco riverside icon on the Strand.',4.7,550],
  ['Le Meurice','228 Rue de Rivoli, Paris, France','Paris','Palace Hotel','Palace hotel facing the Tuileries Garden near the Louvre.',4.8,600],
  ['Hôtel Plaza Athénée','25 Avenue Montaigne, Paris, France','Paris','Palace Hotel','Red-awninged palace on the fashion avenue.',4.7,550],
  ['The Plaza','768 Fifth Avenue, Manhattan, New York, USA','New York','Historic Luxury','Château-style landmark at the corner of Central Park.',4.7,550],
  ['The St. Regis New York','2 East 55th Street, New York, USA','New York','Historic Luxury','Beaux-Arts classic steps from Fifth Avenue.',4.6,500],
  ['Marina Bay Sands','10 Bayfront Avenue, Marina Bay, Singapore','Singapore','Integrated Resort','Three towers joined by a rooftop SkyPark and infinity pool.',4.7,600],
  ['Raffles Singapore','1 Beach Road, Singapore','Singapore','Colonial Classic','Colonial-era hotel and home of the Singapore Sling.',4.8,600],
  ['Four Seasons Bali at Sayan','Sayan, Ubud, Bali, Indonesia','Bali','Villa Resort','Jungle river-valley villas near Ubud.',4.8,650],
  ['Belmond Hotel Caruso','Piazza San Giovanni del Toro, Ravello, Italy','Italy','Cliffside Villa','Clifftop palazzo above the Amalfi Coast.',4.8,600],
  ['Emirates Palace Mandarin Oriental','West Corniche Road, Abu Dhabi, UAE','Dubai','Palace Hotel','Gilded palace on a private beach.',4.7,550],
  ['Hotel Sacher Wien','Philharmoniker Straße 4, Vienna, Austria','Vienna','Classic Grand Hotel','Opera-side classic, home of the Sachertorte.',4.6,500],
  ['Giraffe Manor','Gogo Falls Road, Karen, Nairobi, Kenya','Nairobi','Boutique Manor','Manor house where giraffes visit at breakfast.',4.9,700],
  ['Hemingways Nairobi','Mbagathi Ridge, Karen, Nairobi, Kenya','Nairobi','Boutique Luxury','Plantation-style suites with Ngong Hills views.',4.7,550],
  ['Angama Mara','Oloololo Escarpment, Maasai Mara, Kenya','Nairobi','Safari Lodge','Glass-fronted tents on the edge of the Great Rift Valley.',4.9,700],
].map(([name, address, city, tag, desc, rating, reward]) => ({ id: id('hotel'), name, address, city, tag, desc, rating, reward, image: HOTEL_PHOTOS[name] || '', wiki: HOTEL_WIKI[name] || '' }))
  .concat(EXTRA_HOTELS.map(([name, address, city, tag, desc, wiki]) => ({ id: id('hotel'), name, address, city, tag, desc, rating: 4.7, reward: 550, image: '', wiki })));

const yt = (id) => 'https://www.youtube-nocookie.com/embed/' + id + '?rel=0&modestbranding=1';
const VIDEOS = [
  ['8 email etiquette tips','Jeff Su','How to write clearer, more professional emails at work.',60,500,yt('1XctnF7C74s'),'What does the video say to put in the subject line?',['The action or purpose of the email','Lots of emojis','Nothing at all'],0],
  ['Spotting a fake job listing','Consumer safety','Red flags that show a job ad is too good to be true.',60,500,yt('AjGLW8fTQjk'),'Which is a warning sign of a fake job?',['It asks you to pay a fee first','It has a company website','It invites you to an interview'],0],
  ['Excel formulas and functions','Kevin Stratvert','Step-by-step basics of formulas and functions in Excel.',60,500,yt('Y8xhrUa3KH4'),'What does the SUM function do?',['Adds numbers together','Deletes rows','Changes the font'],0],
  ['Google Docs for beginners','Tutorial','Create, format and share your first document.',60,500,yt('U2ISJJQ1URw'),'How do you let other people edit your document?',['Use the Share button','Print it','Rename it'],0],
  ['Budgeting for beginners','Debt Free Millennials','How to make a budget from scratch.',60,500,yt('7lHNMGoACdQ'),'What is the first step in making a budget?',['List your income and expenses','Take a loan','Stop saving'],0],
  ['5 golden rules for a great CV','Jeff Su','What makes a CV or resume stand out to recruiters.',60,500,yt('Tt08KmFfIYQ'),'What helps a CV stand out?',['Measurable results','Very long paragraphs','A random photo'],0],
  ['M-PESA fraud education','Safaricom','How fraudsters try to trick M-PESA users and how to stay safe.',60,500,yt('PBtGgKF7gmI'),'What should you do if a caller asks for your PIN?',['Hang up and call Safaricom customer care','Share the PIN','Send them money'],0],
  ['How to speak so people listen','Julian Treasure · TED','Simple tools to make your voice more powerful.',60,500,yt('eIho2S0ZahI'),'Which habits does the speaker say to avoid?',['Gossip and complaining','Smiling','Breathing slowly'],0],
].map(([title, by, desc, seconds, reward, url, q, options, answer]) => ({ id: id('video'), title, by, desc, seconds, reward, url, question: q, options, answer }));

const SURVEYS = [
  ['Your mobile money habits','How you send, save and spend with mobile money.',450,['How often do you use mobile money?','Which feature do you use most?','What would you improve?']],
  ['Shopping in your area','Where and how you buy groceries and household items.',400,['Where do you shop most?','How often do you shop online?','What matters most when you buy?']],
  ['Internet and data use','How you get online and what you use data for.',400,['Which network do you use?','How much do you spend on data a week?','What do you use data for most?']],
  ['Transport and commuting','How you get around every day.',350,['How do you usually travel?','How long is your daily commute?','What would make it easier?']],
  ['Food and eating out','Your favourite meals and places to eat.',350,['How often do you eat out?','What is your favourite dish?','What makes a great restaurant?']],
].map(([title, desc, reward, questions]) => ({ id: id('survey'), title, desc, reward, questions }));

const AI = [
  ['Pick the clearer answer','Question: "How do I boil an egg?" Compare two AI answers and pick the more helpful one.',500,['Answer A: Put the egg in boiling water for 9 minutes, then cool it in cold water.','Answer B: Eggs come from chickens and can be cooked.'],'ChatGPT','chatgpt.com'],
  ['Pick the kinder reply','A customer says their order was late. Which reply from the AI assistant is better?',500,['Reply A: Sorry about the delay. Your order is on the way and here is a tracking link.','Reply B: Deliveries are sometimes late.'],'Claude','claude.ai'],
  ['Pick the correct maths','"What is 15% of 200?" Which AI answer is right?',500,['Answer A: 30','Answer B: 15'],'Gemini','gemini.google.com'],
  ['Translate to Swahili','"Good morning, how are you?" Which AI translation is better?',500,['A: Habari za asubuhi, hujambo?','B: Usiku mwema, kwaheri.'],'Microsoft Copilot','copilot.microsoft.com'],
  ['Spot the made-up fact','"What is the capital of Kenya?" Which AI answer is correct?',500,['A: Nairobi','B: Mombasa'],'Meta AI','meta.ai'],
  ['Pick the safer advice','"Someone called asking for my M-Pesa PIN." Which AI reply is safer?',500,['A: Never share your PIN. Hang up and call Safaricom on 100.','B: Share it if they sound official.'],'Perplexity','perplexity.ai'],
].map(([title, prompt, reward, options, brand, domain]) => ({ id: id('ai'), title, desc: prompt, reward, options, brand, domain, name: brand }));

const WRITING = [
  ['Product description: solar lamp','Write a 100-word product description for a small solar lamp sold in Kenya.',800,100],
  ['Blog intro: saving money','Write a 120-word opening paragraph for a blog post about saving money as a student.',900,120],
  ['Social post: new café','Write a friendly 60-word social media post announcing a new café in Westlands.',600,60],
  ['Review: your favourite app','Write a 100-word honest review of an app you use every day.',700,100],
].map(([title, brief, reward, minWords]) => ({ id: id('write'), title, desc: brief, reward, minWords }));

const ITEMS = { apps: APPS, hotels: HOTELS, videos: VIDEOS, surveys: SURVEYS, ai: AI, writing: WRITING };

function findItem(cat, itemId) {
  return (ITEMS[cat] || []).find((i) => i.id === itemId) || null;
}

module.exports = { CATEGORIES, ITEMS, findItem };
