'use strict';
const EXTRA_APPS = `
M-PESA|Finance|Safaricom|safaricom.co.ke
Airtel Money|Finance|Airtel Africa|airtelkenya.com
Equitel|Banking|Equity Group|equitybank.co.ke
Absa Kenya|Banking|Absa|absabank.co.ke
NCBA Loop|Finance|NCBA|loop.co.ke
MCo-op Cash|Banking|Co-operative Bank|co-opbank.co.ke
PesaLink|Finance|PesaLink|pesalink.co.ke
Pesapal|Finance|Pesapal|pesapal.com
Tingg|Finance|Cellulant|tingg.africa
M-KOPA|Utilities|M-KOPA|m-kopa.com
T-Kash|Finance|Telkom Kenya|telkom.co.ke
Truecaller|Utilities|Truecaller|truecaller.com
Bitwarden|Productivity|Bitwarden|bitwarden.com
1Password|Productivity|1Password|1password.com
Microsoft 365|Productivity|Microsoft|microsoft.com
Microsoft Word|Productivity|Microsoft|microsoft.com
Microsoft PowerPoint|Productivity|Microsoft|microsoft.com
Microsoft OneNote|Productivity|Microsoft|microsoft.com
Microsoft OneDrive|Cloud storage|Microsoft|microsoft.com
Google Drive|Cloud storage|Google|drive.google.com
Google Calendar|Productivity|Google|calendar.google.com
Google Keep|Productivity|Google|keep.google.com
Google Meet|Communication|Google|meet.google.com
Google Maps|Travel|Google|maps.google.com
Google Photos|Photography|Google|photos.google.com
Google Translate|Education|Google|translate.google.com
Google Wallet|Finance|Google|wallet.google
Google Authenticator|Security|Google|google.com
Google Classroom|Education|Google|classroom.google.com
Google Play Books|Books|Google|play.google.com
Google News|News|Google|news.google.com
Google Home|Utilities|Google|home.google.com
Firefox|Browser|Mozilla|mozilla.org
Microsoft Edge|Browser|Microsoft|microsoft.com
Brave Browser|Browser|Brave|brave.com
DuckDuckGo Browser|Browser|DuckDuckGo|duckduckgo.com
Samsung Internet|Browser|Samsung|samsung.com
Vivaldi Browser|Browser|Vivaldi|vivaldi.com
Microsoft Teams|Communication|Microsoft|microsoft.com
Slack|Communication|Slack|slack.com
Discord|Communication|Discord|discord.com
Signal|Communication|Signal|signal.org
Telegram|Communication|Telegram|telegram.org
WhatsApp Business|Communication|Meta|whatsapp.com
Messenger|Communication|Meta|messenger.com
Instagram|Social|Meta|instagram.com
Threads|Social|Meta|threads.net
TikTok|Social|ByteDance|tiktok.com
Snapchat|Social|Snap|snapchat.com
Pinterest|Social|Pinterest|pinterest.com
Reddit|Social|Reddit|reddit.com
X|Social|X|x.com
Indeed Job Search|Jobs|Indeed|indeed.com
Glassdoor|Jobs|Glassdoor|glassdoor.com
Upwork|Freelance|Upwork|upwork.com
Fiverr|Freelance|Fiverr|fiverr.com
Coursera|Education|Coursera|coursera.org
Udemy|Education|Udemy|udemy.com
Khan Academy|Education|Khan Academy|khanacademy.org
Duolingo|Education|Duolingo|duolingo.com
Moodle|Education|Moodle|moodle.org
Quizlet|Education|Quizlet|quizlet.com
Photomath|Education|Photomath|photomath.com
Brilliant|Education|Brilliant|brilliant.org
WolframAlpha|Education|Wolfram|wolframalpha.com
Notion|Productivity|Notion|notion.so
Evernote|Productivity|Evernote|evernote.com
Todoist|Productivity|Doist|todoist.com
Trello|Productivity|Atlassian|trello.com
Asana|Productivity|Asana|asana.com
Monday.com|Productivity|Monday.com|monday.com
ClickUp|Productivity|ClickUp|clickup.com
Canva|Design|Canva|canva.com
Adobe Express|Design|Adobe|adobe.com
Adobe Lightroom|Photography|Adobe|adobe.com
Photoshop Express|Photography|Adobe|adobe.com
CapCut|Video editing|ByteDance|capcut.com
InShot|Video editing|InShot|inshot.com
VN Video Editor|Video editing|Ubiquiti Labs|vlognow.me
KineMaster|Video editing|KineMaster|kinemaster.com
Snapseed|Photography|Google|snapseed.online
Picsart|Photography|Picsart|picsart.com
Remini|Photography|Bending Spoons|remini.ai
VSCO|Photography|VSCO|vsco.co
Shazam|Music|Apple|shazam.com
Spotify|Music|Spotify|spotify.com
YouTube Music|Music|Google|music.youtube.com
Apple Music|Music|Apple|apple.com
SoundCloud|Music|SoundCloud|soundcloud.com
Deezer|Music|Deezer|deezer.com
Audiomack|Music|Audiomack|audiomack.com
Netflix|Entertainment|Netflix|netflix.com
Showmax|Entertainment|MultiChoice|showmax.com
Prime Video|Entertainment|Amazon|primevideo.com
Disney+|Entertainment|Disney|disneyplus.com
Twitch|Entertainment|Twitch|twitch.tv
Plex|Entertainment|Plex|plex.tv
Kindle|Books|Amazon|amazon.com
Audible|Books|Amazon|audible.com
Libby|Books|OverDrive|libbyapp.com
Booking.com|Travel|Booking.com|booking.com
Airbnb|Travel|Airbnb|airbnb.com
Expedia|Travel|Expedia|expedia.com
Tripadvisor|Travel|Tripadvisor|tripadvisor.com
Skyscanner|Travel|Skyscanner|skyscanner.net
KAYAK|Travel|KAYAK|kayak.com
Uber|Transport|Uber|uber.com
Bolt|Transport|Bolt|bolt.eu
Uber Eats|Food delivery|Uber|ubereats.com
Glovo|Food delivery|Glovo|glovoapp.com
Jumia|Shopping|Jumia|jumia.com
Amazon Shopping|Shopping|Amazon|amazon.com
eBay|Shopping|eBay|ebay.com
AliExpress|Shopping|Alibaba|aliexpress.com
Etsy|Shopping|Etsy|etsy.com
Temu|Shopping|Whaleco|temu.com
SHEIN|Shopping|SHEIN|shein.com
Walmart|Shopping|Walmart|walmart.com
Target|Shopping|Target|target.com
Carrefour|Shopping|Carrefour|carrefour.com
IKEA|Shopping|IKEA|ikea.com
Zara|Shopping|Inditex|zara.com
Nike|Shopping|Nike|nike.com
Adidas|Shopping|Adidas|adidas.com
StockX|Shopping|StockX|stockx.com
KRA iTax|Government|KRA|kra.go.ke
SHA Kenya|Health|SHA|sha.go.ke
NTSA Kenya|Government|NTSA|ntsa.go.ke
MyGov Kenya|Government|Government of Kenya|mygov.go.ke
Kenya Airways|Travel|Kenya Airways|kenya-airways.com
Tala|Finance|Tala|tala.co.ke
Branch|Finance|Branch|branch.co
TradingView|Finance|TradingView|tradingview.com
PayPal|Finance|PayPal|paypal.com
Wise|Finance|Wise|wise.com
Binance|Finance|Binance|binance.com
Coinbase|Finance|Coinbase|coinbase.com
Strava|Health|Strava|strava.com
Nike Run Club|Health|Nike|nike.com
Fitbit|Health|Google|fitbit.com
Samsung Health|Health|Samsung|samsung.com
MyFitnessPal|Health|MyFitnessPal|myfitnesspal.com
Calm|Health|Calm|calm.com
Headspace|Health|Headspace|headspace.com
Flo|Health|Flo Health|flo.health
Medito|Health|Medito|meditofoundation.org
Subway Surfers|Games|SYBO|sybogames.com
Candy Crush Saga|Games|King|king.com
PUBG Mobile|Games|Level Infinite|pubgmobile.com
Call of Duty Mobile|Games|Activision|callofduty.com
Minecraft|Games|Mojang|minecraft.net
Among Us|Games|Innersloth|innersloth.com
Pokémon GO|Games|Niantic|pokemongolive.com
Brawl Stars|Games|Supercell|supercell.com
8 Ball Pool|Games|Miniclip|miniclip.com
Asphalt 9 Legends|Games|Gameloft|gameloft.com
Hill Climb Racing|Games|Fingersoft|fingersoft.com
Steam|Games|Valve|steampowered.com
Epic Games Store|Games|Epic Games|epicgames.com
PlayStation App|Games|Sony|playstation.com
Xbox|Games|Microsoft|xbox.com
Nintendo Switch Online|Games|Nintendo|nintendo.com
VLC|Entertainment|VideoLAN|videolan.org
MX Player|Entertainment|Amazon|mxplayer.in
WeTransfer|Productivity|WeTransfer|wetransfer.com
Dropbox|Cloud storage|Dropbox|dropbox.com
MEGA|Cloud storage|Mega|mega.io
Proton Mail|Email|Proton|proton.me
Yahoo Mail|Email|Yahoo|mail.yahoo.com
Outlook|Email|Microsoft|outlook.com
BBC News|News|BBC|bbc.com
Al Jazeera|News|Al Jazeera|aljazeera.com
Reuters News|News|Reuters|reuters.com
The Guardian|News|Guardian|theguardian.com
CNN|News|CNN|cnn.com
Citizen TV Kenya|News|Royal Media|citizen.digital
NTV Kenya|News|Nation Media|ntvkenya.co.ke
AccuWeather|Utilities|AccuWeather|accuweather.com
Windy|Utilities|Windy|windy.com
`.trim().split('\n').map(row => { const [name, category, publisher, domain] = row.split('|'); return [name, category, publisher, `${name} provides useful ${category.toLowerCase()} tools and services for everyday use.`, 500, domain]; });

const EXTRA_HOTELS = `
Taj Mahal Palace|Mumbai|India|Taj_Mahal_Palace
Hotel de Paris Monte-Carlo|Monaco|Monaco|Hotel_de_Paris_Monte-Carlo
The Peninsula Hong Kong|Hong Kong|Hong Kong|The_Peninsula_Hong_Kong
The Beverly Hills Hotel|Beverly Hills|United States|The_Beverly_Hills_Hotel
Hotel Danieli|Venice|Italy|Hotel_Danieli
Hôtel de Crillon|Paris|France|Hôtel_de_Crillon
Hotel Adlon Kempinski|Berlin|Germany|Hotel_Adlon
The Langham London|London|United Kingdom|The_Langham,_London
Claridge's|London|United Kingdom|Claridge's
The Connaught|London|United Kingdom|The_Connaught
Hotel du Cap-Eden-Roc|Antibes|France|Hôtel_du_Cap-Eden-Roc
The Dorchester|London|United Kingdom|The_Dorchester
The Pierre|New York|United States|The_Pierre_(hotel)
Waldorf Astoria New York|New York|United States|Waldorf_Astoria_New_York
The Breakers|Palm Beach|United States|The_Breakers
The Greenbrier|White Sulphur Springs|United States|The_Greenbrier
The Broadmoor|Colorado Springs|United States|The_Broadmoor
The Ahwahnee|Yosemite|United States|The_Ahwahnee
Hotel del Coronado|Coronado|United States|Hotel_del_Coronado
Omni Grove Park Inn|Asheville|United States|Grove_Park_Inn
The Peabody Memphis|Memphis|United States|Peabody_Hotel
Drake Hotel Chicago|Chicago|United States|Drake_Hotel_(Chicago)
Palmer House Hilton|Chicago|United States|Palmer_House_Hilton
Brown Palace Hotel|Denver|United States|Brown_Palace_Hotel
Fairmont San Francisco|San Francisco|United States|Fairmont_San_Francisco
Fairmont Hotel Vancouver|Vancouver|Canada|Hotel_Vancouver
Fairmont Empress|Victoria|Canada|The_Empress_(hotel)
Fairmont Banff Springs|Banff|Canada|Banff_Springs_Hotel
Château Frontenac|Québec City|Canada|Château_Frontenac
The Algonquin Hotel|New York|United States|Algonquin_Hotel
The Roosevelt New Orleans|New Orleans|United States|The_Roosevelt_New_Orleans
King David Hotel|Jerusalem|Israel|King_David_Hotel
The Oberoi Mumbai|Mumbai|India|The_Oberoi_(hotel)
Taj Lake Palace|Udaipur|India|Taj_Lake_Palace
Rambagh Palace|Jaipur|India|Rambagh_Palace
The Imperial New Delhi|New Delhi|India|The_Imperial_(hotel)
The Oberoi Udaivilas|Udaipur|India|The_Oberoi_Udaivilas
Umaid Bhawan Palace|Jodhpur|India|Umaid_Bhawan_Palace
The Leela Palace New Delhi|New Delhi|India|The_Leela_Palace_New_Delhi
Taj Falaknuma Palace|Hyderabad|India|Falaknuma_Palace
The Oberoi Amarvilas|Agra|India|The_Oberoi_Amarvilas
ITC Grand Chola|Chennai|India|ITC_Grand_Chola
The Taj Mahal Hotel Delhi|New Delhi|India|Taj_Mahal_Hotel_(New_Delhi)
The Peninsula Bangkok|Bangkok|Thailand|The_Peninsula_Bangkok
Mandarin Oriental Bangkok|Bangkok|Thailand|Mandarin_Oriental,_Bangkok
The Siam Bangkok|Bangkok|Thailand|The_Siam_(hotel)
Capella Bangkok|Bangkok|Thailand|Capella_Bangkok
The Datai Langkawi|Langkawi|Malaysia|The_Datai
Eastern and Oriental Hotel|George Town|Malaysia|Eastern_%26_Oriental_Hotel
The Fullerton Hotel Singapore|Singapore|Singapore|Fullerton_Hotel_Singapore
The Ritz-Carlton Millenia Singapore|Singapore|Singapore|The_Ritz-Carlton,_Millenia_Singapore
Capella Singapore|Singapore|Singapore|Capella_Singapore
The Peninsula Manila|Manila|Philippines|The_Peninsula_Manila
Shangri-La Hotel Manila|Manila|Philippines|Makati_Shangri-La
Raffles Hotel Le Royal|Phnom Penh|Cambodia|Raffles_Hotel_Le_Royal
Amangiri|Canyon Point|United States|Amangiri
The Resort at Pelican Hill|Newport Coast|United States|The_Resort_at_Pelican_Hill
Post Ranch Inn|Big Sur|United States|Post_Ranch_Inn
Little Palm Island Resort|Florida Keys|United States|Little_Palm_Island
The Little Nell|Aspen|United States|The_Little_Nell
The Lodge at Sea Island|St. Simons Island|United States|Sea_Island,_Georgia
The Langham Chicago|Chicago|United States|The_Langham,_Chicago
The Ritz-Carlton Kyoto|Kyoto|Japan|The_Ritz-Carlton,_Kyoto
Aman Tokyo|Tokyo|Japan|Aman_Tokyo
Park Hyatt Tokyo|Tokyo|Japan|Park_Hyatt_Tokyo
The Okura Tokyo|Tokyo|Japan|Hotel_Okura_Tokyo
Hoshinoya Tokyo|Tokyo|Japan|Hoshinoya_Tokyo
Aman Kyoto|Kyoto|Japan|Aman_Kyoto
The Ritz-Carlton Osaka|Osaka|Japan|The_Ritz-Carlton,_Osaka
The Peninsula Tokyo|Tokyo|Japan|The_Peninsula_Tokyo
The Upper House Hong Kong|Hong Kong|Hong Kong|The_Upper_House
Rosewood Hong Kong|Hong Kong|Hong Kong|Rosewood_Hong_Kong
The Ritz-Carlton Hong Kong|Hong Kong|Hong Kong|The_Ritz-Carlton,_Hong_Kong
The Landmark Mandarin Oriental|Hong Kong|Hong Kong|The_Landmark_Mandarin_Oriental
Raffles Hotel Dubai|Dubai|United Arab Emirates|Raffles_Dubai
One&Only The Palm|Dubai|United Arab Emirates|One%26Only_The_Palm
The Chedi Muscat|Muscat|Oman|The_Chedi_Muscat
Al Bustan Palace|Muscat|Oman|Al_Bustan_Palace
Burj Al Arab|Dubai|United Arab Emirates|Burj_Al_Arab
The Ned Doha|Doha|Qatar|The_Ned_(hotel)
The St. Regis Doha|Doha|Qatar|The_St._Regis_Doha
Banyan Tree AlUla|AlUla|Saudi Arabia|Banyan_Tree_AlUla
The Ritz-Carlton Riyadh|Riyadh|Saudi Arabia|The_Ritz-Carlton,_Riyadh
The Oberoi Marrakech|Marrakech|Morocco|The_Oberoi,_Marrakech
La Mamounia|Marrakech|Morocco|La_Mamounia
Royal Mansour Marrakech|Marrakech|Morocco|Royal_Mansour_Marrakech
Four Seasons Hotel Casablanca|Casablanca|Morocco|Four_Seasons_Hotel_Casablanca
The Oyster Box|Durban|South Africa|The_Oyster_Box
Mount Nelson Hotel|Cape Town|South Africa|Mount_Nelson_Hotel
The Saxon Hotel|Johannesburg|South Africa|Saxon_Hotel
One&Only Cape Town|Cape Town|South Africa|One%26Only_Cape_Town
The Table Bay Hotel|Cape Town|South Africa|The_Table_Bay_Hotel
Fairmont Mount Kenya Safari Club|Nanyuki|Kenya|Mount_Kenya_Safari_Club
Sarova Stanley|Nairobi|Kenya|Sarova_Stanley
The Norfolk Hotel|Nairobi|Kenya|The_Norfolk_Hotel
Tribe Hotel|Nairobi|Kenya|Tribe_Hotel_(Nairobi)
Villa Rosa Kempinski Nairobi|Nairobi|Kenya|Villa_Rosa_Kempinski
Mövenpick Hotel Nairobi|Nairobi|Kenya|Mövenpick_Hotel_%26_Residences_Nairobi
Nihi Sumba|Sumba|Indonesia|Nihi_Sumba
The Mulia Bali|Bali|Indonesia|The_Mulia
Bulgari Resort Bali|Bali|Indonesia|Bulgari_Resort_Bali
The Brando|Tetiaroa|French Polynesia|The_Brando
Four Seasons Resort Bora Bora|Bora Bora|French Polynesia|Four_Seasons_Resort_Bora_Bora
Conrad Bora Bora Nui|Bora Bora|French Polynesia|Conrad_Bora_Bora_Nui
Jade Mountain|Soufrière|Saint Lucia|Jade_Mountain
Sandy Lane|Barbados|Barbados|Sandy_Lane_(hotel)
Round Hill Hotel and Villas|Montego Bay|Jamaica|Round_Hill_Hotel_and_Villas
Rosewood Little Dix Bay|Virgin Gorda|British Virgin Islands|Rosewood_Little_Dix_Bay
Hotel Esencia|Xpu-Ha|Mexico|Hotel_Esencia
Rosewood Mayakoba|Playa del Carmen|Mexico|Rosewood_Mayakoba
One&Only Mandarina|Riviera Nayarit|Mexico|One%26Only_Mandarina
The Cape a Thompson Hotel|Cabo San Lucas|Mexico|The_Cape,_a_Thompson_Hotel
Nayara Springs|La Fortuna|Costa Rica|Nayara_Springs
Grand Hotel Tremezzo|Lake Como|Italy|Grand_Hotel_Tremezzo
Villa d'Este|Lake Como|Italy|Villa_d%27Este_(Cernobbio)
Il San Pietro di Positano|Positano|Italy|Il_San_Pietro_di_Positano
Hotel Santa Caterina|Amalfi|Italy|Hotel_Santa_Caterina
Belmond Villa San Michele|Fiesole|Italy|Villa_San_Michele
Belmond Hotel Splendido|Portofino|Italy|Hotel_Splendido
Badrutt's Palace Hotel|St. Moritz|Switzerland|Badrutt%27s_Palace_Hotel
Kulm Hotel St. Moritz|St. Moritz|Switzerland|Kulm_Hotel_St._Moritz
Gstaad Palace|Gstaad|Switzerland|Gstaad_Palace
The Dolder Grand|Zürich|Switzerland|The_Dolder_Grand
Bürgenstock Resort|Lake Lucerne|Switzerland|Bürgenstock_Resort
Hotel de Russie|Rome|Italy|Hotel_de_Russie
Hotel Hassler Roma|Rome|Italy|Hotel_Hassler
Portrait Firenze|Florence|Italy|Portrait_Firenze
The Gritti Palace|Venice|Italy|Gritti_Palace
Aman Venice|Venice|Italy|Aman_Venice
Hotel Alfonso XIII|Seville|Spain|Hotel_Alfonso_XIII
Marbella Club Hotel|Marbella|Spain|Marbella_Club_Hotel
Hotel Arts Barcelona|Barcelona|Spain|Hotel_Arts
Mandarin Oriental Barcelona|Barcelona|Spain|Mandarin_Oriental,_Barcelona
The Ritz-Carlton Abama|Tenerife|Spain|The_Ritz-Carlton,_Abama
Hotel Maria Cristina|San Sebastián|Spain|Hotel_Maria_Cristina
Hotel de la Cité|Carcassonne|France|Hôtel_de_la_Cité
Les Airelles|Courchevel|France|Les_Airelles
Cheval Blanc Courchevel|Courchevel|France|Cheval_Blanc_Courchevel
Hotel Royal Evian|Évian-les-Bains|France|Hôtel_Royal,_Évian-les-Bains
La Réserve Paris|Paris|France|La_Réserve_Paris
The Ritz Paris|Paris|France|Ritz_Paris
Le Bristol Paris|Paris|France|Le_Bristol_Paris
Four Seasons Hotel George V|Paris|France|Four_Seasons_Hotel_George_V
Shangri-La Paris|Paris|France|Shangri-La_Hotel_Paris
The Peninsula Paris|Paris|France|The_Peninsula_Paris
Hotel de Rome|Berlin|Germany|Hotel_de_Rome
Brenners Park-Hotel & Spa|Baden-Baden|Germany|Brenners_Park-Hotel_%26_Spa
Ashford Castle|Cong|Ireland|Ashford_Castle
Dromoland Castle|County Clare|Ireland|Dromoland_Castle
Gleneagles Hotel|Auchterarder|United Kingdom|Gleneagles_Hotel
The Balmoral Hotel|Edinburgh|United Kingdom|The_Balmoral_(hotel)
Cliveden House|Taplow|United Kingdom|Cliveden
Estelle Manor|Oxfordshire|United Kingdom|Estelle_Manor
The Newt in Somerset|Somerset|United Kingdom|The_Newt_in_Somerset
Hotel Endsleigh|Devon|United Kingdom|Hotel_Endsleigh
Hotel Tresanton|Cornwall|United Kingdom|Hotel_Tresanton
Heckfield Place|Hampshire|United Kingdom|Heckfield_Place
The Emory|London|United Kingdom|The_Emory_(hotel)
The OWO|London|United Kingdom|Old_War_Office
The Ned London|London|United Kingdom|The_Ned_(hotel)
Belmond Reid's Palace|Funchal|Portugal|Reid%27s_Palace
`.trim().split('\n').slice(0, 110).map(row => { const [name, city, country, wiki] = row.split('|'); return [name, `${city}, ${country}`, city, 'Recognised Hotel', `A real hotel in ${city}, featured in the WealthWay hotel review catalogue.`, decodeURIComponent(wiki)]; });
module.exports = { EXTRA_APPS, EXTRA_HOTELS };
