// 畫面上直接列出的出發地：[城市, 機場代碼, 別名]。別名只用來搜尋，用空格分開
export const ORIGINS = [
  ['台北桃園', 'TPE', 'taipei taoyuan'], ['台北松山', 'TSA', 'taipei songshan'], ['台中', 'RMQ', 'taichung 清泉崗'],
  ['高雄', 'KHH', 'kaohsiung 小港'], ['台南', 'TNN', 'tainan'],
];

// 有好幾個機場的城市，多一筆代表整個城市，排在各個機場前面：[城市, Google 的城市編號, 別名, [機場代碼, ...]]。
// 這些編號在後端的 cities.js 也要有。
// [地區, [[國家, [[城市, 機場代碼, 別名], ...], 別名], ...]]
const REGIONS = [
  ['東亞', [
    ['台灣', [['台北', '/m/0ftkx', 'taipei', ['TPE', 'TSA']], ...ORIGINS], 'taiwan 中華民國'],
    ['日本', [
      ['東京', '/m/07dfk', 'tokyo 關東', ['NRT', 'HND']],
      ['東京成田', 'NRT', 'tokyo narita 關東'], ['東京羽田', 'HND', 'tokyo haneda 關東'],
      ['大阪', '/m/0dqyw', 'osaka 關西 京都 kyoto 奈良', ['KIX', 'ITM']],
      ['大阪關西', 'KIX', 'osaka kansai 京都 kyoto 奈良'], ['大阪伊丹', 'ITM', 'osaka itami 關西 京都 kyoto'], ['神戶', 'UKB', 'kobe 關西'],
      ['名古屋', 'NGO', 'nagoya 中部 愛知'], ['福岡', 'FUK', 'fukuoka 九州 kyushu 博多'], ['札幌', 'CTS', 'sapporo 新千歲 chitose 北海道 hokkaido'],
      ['沖繩', 'OKA', 'okinawa 那霸 naha 琉球'], ['石垣島', 'ISG', 'ishigaki 沖繩 okinawa'],
      ['宮古島下地島', 'SHI', 'miyako shimojishima 沖繩 okinawa'], ['宮古島', 'MMY', 'miyako 沖繩 okinawa'],
      ['仙台', 'SDJ', 'sendai 東北 宮城'], ['青森', 'AOJ', 'aomori 東北'], ['花卷', 'HNA', 'hanamaki 東北 岩手'], ['秋田', 'AXT', 'akita 東北'],
      ['福島', 'FKS', 'fukushima 東北'], ['茨城', 'IBR', 'ibaraki 關東'], ['新潟', 'KIJ', 'niigata 新瀉'], ['靜岡', 'FSZ', 'shizuoka 富士山'],
      ['富山', 'TOY', 'toyama 北陸'], ['小松', 'KMQ', 'komatsu 金澤 kanazawa 北陸 石川'],
      ['廣島', 'HIJ', 'hiroshima 中國地方'], ['岡山', 'OKJ', 'okayama'], ['米子', 'YGJ', 'yonago 鳥取 島根'],
      ['高松', 'TAK', 'takamatsu 四國 香川'], ['松山', 'MYJ', 'matsuyama 四國 愛媛'], ['高知', 'KCZ', 'kochi 四國'], ['德島', 'TKS', 'tokushima 四國'],
      ['熊本', 'KMJ', 'kumamoto 九州 kyushu'], ['鹿兒島', 'KOJ', 'kagoshima 九州 kyushu'], ['宮崎', 'KMI', 'miyazaki 九州 kyushu'],
      ['長崎', 'NGS', 'nagasaki 九州 kyushu'], ['大分', 'OIT', 'oita 別府 由布院 九州 kyushu'], ['佐賀', 'HSG', 'saga 九州 kyushu'],
      ['北九州', 'KKJ', 'kitakyushu kyushu 小倉'], ['函館', 'HKD', 'hakodate 北海道 hokkaido'], ['旭川', 'AKJ', 'asahikawa 北海道 hokkaido 富良野'],
    ], 'japan'],
    ['韓國', [
      ['首爾', '/m/0hsqf', 'seoul', ['ICN', 'GMP']],
      ['首爾仁川', 'ICN', 'seoul incheon'], ['首爾金浦', 'GMP', 'seoul gimpo'], ['釜山', 'PUS', 'busan pusan 金海'], ['濟州', 'CJU', 'jeju 濟州島'],
      ['大邱', 'TAE', 'daegu'], ['清州', 'CJJ', 'cheongju'], ['襄陽', 'YNY', 'yangyang 江原道'], ['務安', 'MWX', 'muan 光州'],
    ], 'korea 南韓 大韓民國'],
    ['蒙古', [['烏蘭巴托', 'UBN', 'ulaanbaatar']], 'mongolia'],
  ]],
  ['港澳與中國', [
    ['香港', [['香港', 'HKG', 'hong kong']], 'hongkong'],
    ['澳門', [['澳門', 'MFM', 'macau macao']]],
    ['中國', [
      ['上海', '/m/06wjf', 'shanghai', ['PVG', 'SHA']], ['北京', '/m/01914', 'beijing', ['PEK', 'PKX']], ['成都', '/m/016v46', 'chengdu', ['TFU', 'CTU']],
      ['上海浦東', 'PVG', 'shanghai pudong'], ['上海虹橋', 'SHA', 'shanghai hongqiao'], ['北京首都', 'PEK', 'beijing capital'],
      ['北京大興', 'PKX', 'beijing daxing'], ['廣州', 'CAN', 'guangzhou'], ['深圳', 'SZX', 'shenzhen'], ['廈門', 'XMN', 'xiamen'],
      ['福州', 'FOC', 'fuzhou'], ['成都天府', 'TFU', 'chengdu'], ['成都雙流', 'CTU', 'chengdu'], ['重慶', 'CKG', 'chongqing'],
      ['杭州', 'HGH', 'hangzhou'], ['南京', 'NKG', 'nanjing'], ['寧波', 'NGB', 'ningbo'], ['青島', 'TAO', 'qingdao'], ['武漢', 'WUH', 'wuhan'],
      ['長沙', 'CSX', 'changsha 張家界'], ['西安', 'XIY', 'xian'], ['昆明', 'KMG', 'kunming 雲南'], ['桂林', 'KWL', 'guilin'],
      ['海口', 'HAK', 'haikou 海南島'], ['三亞', 'SYX', 'sanya 海南島'], ['天津', 'TSN', 'tianjin'], ['大連', 'DLC', 'dalian'],
      ['瀋陽', 'SHE', 'shenyang'], ['哈爾濱', 'HRB', 'harbin'],
    ], 'china 大陸'],
  ]],
  ['東南亞與太平洋島嶼', [
    ['泰國', [
      ['曼谷', '/m/0fn2g', 'bangkok', ['BKK', 'DMK']],
      ['曼谷蘇凡納布', 'BKK', 'bangkok suvarnabhumi 素萬那普'], ['曼谷廊曼', 'DMK', 'bangkok don mueang'], ['清邁', 'CNX', 'chiang mai chiangmai'],
      ['清萊', 'CEI', 'chiang rai'], ['普吉島', 'HKT', 'phuket'], ['喀比', 'KBV', 'krabi 甲米'], ['蘇美島', 'USM', 'samui koh'],
      ['芭達雅', 'UTP', 'pattaya utapao 芭堤雅'],
    ], 'thailand'],
    ['越南', [
      ['胡志明市', 'SGN', 'ho chi minh saigon 西貢'], ['河內', 'HAN', 'hanoi ha noi 下龍灣'], ['峴港', 'DAD', 'da nang danang 會安'],
      ['富國島', 'PQC', 'phu quoc'], ['芽莊', 'CXR', 'nha trang'], ['大叻', 'DLI', 'da lat dalat'], ['海防', 'HPH', 'hai phong 下龍灣'],
    ], 'vietnam'],
    ['新加坡', [['新加坡', 'SIN', 'singapore 樟宜']]],
    ['馬來西亞', [
      ['吉隆坡', 'KUL', 'kuala lumpur'], ['檳城', 'PEN', 'penang'], ['亞庇', 'BKI', 'kota kinabalu 沙巴 sabah'], ['蘭卡威', 'LGK', 'langkawi'],
      ['新山', 'JHB', 'johor bahru'], ['古晉', 'KCH', 'kuching 砂拉越 沙勞越'],
    ], 'malaysia 大馬'],
    ['菲律賓', [
      ['馬尼拉', 'MNL', 'manila'], ['宿霧', 'CEB', 'cebu'], ['長灘島', 'KLO', 'boracay kalibo 卡利博'], ['長灘島卡蒂克蘭', 'MPH', 'boracay caticlan'],
      ['克拉克', 'CRK', 'clark'], ['巴拉望', 'PPS', 'palawan puerto princesa 公主港'], ['薄荷島', 'TAG', 'bohol panglao'],
    ], 'philippines'],
    ['印尼', [
      ['峇里島', 'DPS', 'bali denpasar 巴里島 巴厘島 丹帕沙'], ['雅加達', 'CGK', 'jakarta'], ['泗水', 'SUB', 'surabaya'], ['日惹', 'YIA', 'yogyakarta jogja'],
      ['龍目島', 'LOP', 'lombok'], ['棉蘭', 'KNO', 'medan'], ['峇里巴板', 'BPN', 'balikpapan 巴里巴伴'], ['巴東', 'PDG', 'padang 巴塘'],
    ], 'indonesia 印度尼西亞'],
    ['柬埔寨', [['金邊', 'KTI', 'phnom penh'], ['暹粒', 'SAI', 'siem reap 吳哥窟']], 'cambodia'],
    ['寮國', [['永珍', 'VTE', 'vientiane'], ['龍坡邦', 'LPQ', 'luang prabang 琅勃拉邦']], 'laos 老撾'],
    ['緬甸', [['仰光', 'RGN', 'yangon']], 'myanmar burma'],
    ['汶萊', [['斯里巴卡旺', 'BWN', 'bandar seri begawan']], 'brunei 文萊'],
    ['帛琉', [['科羅', 'ROR', 'koror']], 'palau 帕勞'],
    ['關島', [['關島', 'GUM', 'guam']]],
    ['北馬利安納群島', [['塞班', 'SPN', 'saipan']], 'mariana 塞班島'],
  ]],
  ['南亞與中東', [
    ['印度', [['新德里', 'DEL', 'new delhi 德里'], ['孟買', 'BOM', 'mumbai bombay'], ['班加羅爾', 'BLR', 'bangalore bengaluru'], ['清奈', 'MAA', 'chennai 金奈']], 'india'],
    ['尼泊爾', [['加德滿都', 'KTM', 'kathmandu']], 'nepal'],
    ['斯里蘭卡', [['可倫坡', 'CMB', 'colombo']], 'sri lanka'],
    ['馬爾地夫', [['馬列', 'MLE', 'male']], 'maldives 馬爾代夫'],
    ['阿聯', [['杜拜', 'DXB', 'dubai 迪拜'], ['阿布達比', 'AUH', 'abu dhabi'], ['夏迦', 'SHJ', 'sharjah 沙迦']], 'uae emirates 阿拉伯聯合大公國'],
    ['卡達', [['杜哈', 'DOH', 'doha']], 'qatar 卡塔爾'],
    ['土耳其', [['伊斯坦堡', '/m/09949m', 'istanbul 伊斯坦布爾', ['IST', 'SAW']], ['伊斯坦堡機場', 'IST', 'istanbul 伊斯坦布爾'], ['伊斯坦堡薩比哈', 'SAW', 'istanbul sabiha 伊斯坦布爾']], 'turkey turkiye'],
    ['以色列', [['特拉維夫', 'TLV', 'tel aviv 耶路撒冷']], 'israel'],
    ['約旦', [['安曼', 'AMM', 'amman 佩特拉']], 'jordan'],
  ]],
  ['歐洲', [
    ['英國', [
      ['倫敦', '/m/04jpl', 'london', ['LHR', 'LGW']],
      ['倫敦希斯洛', 'LHR', 'london heathrow'], ['倫敦蓋威克', 'LGW', 'london gatwick'], ['曼徹斯特', 'MAN', 'manchester'], ['愛丁堡', 'EDI', 'edinburgh 蘇格蘭'],
    ], 'uk united kingdom england britain'],
    ['法國', [['巴黎', '/m/05qtj', 'paris', ['CDG', 'ORY']], ['巴黎戴高樂', 'CDG', 'paris'], ['巴黎奧利', 'ORY', 'paris orly'], ['尼斯', 'NCE', 'nice']], 'france'],
    ['德國', [['法蘭克福', 'FRA', 'frankfurt'], ['慕尼黑', 'MUC', 'munich'], ['柏林', 'BER', 'berlin']], 'germany'],
    ['荷蘭', [['阿姆斯特丹', 'AMS', 'amsterdam']], 'netherlands holland'],
    ['比利時', [['布魯塞爾', 'BRU', 'brussels']], 'belgium'],
    ['瑞士', [['蘇黎世', 'ZRH', 'zurich'], ['日內瓦', 'GVA', 'geneva']], 'switzerland'],
    ['奧地利', [['維也納', 'VIE', 'vienna']], 'austria'],
    ['義大利', [['羅馬', 'FCO', 'rome'], ['米蘭', 'MXP', 'milan'], ['威尼斯', 'VCE', 'venice']], 'italy 意大利'],
    ['西班牙', [['馬德里', 'MAD', 'madrid'], ['巴塞隆納', 'BCN', 'barcelona 巴塞羅那']], 'spain'],
    ['葡萄牙', [['里斯本', 'LIS', 'lisbon'], ['波多', 'OPO', 'porto 波爾圖']], 'portugal'],
    ['希臘', [['雅典', 'ATH', 'athens 聖托里尼']], 'greece'],
    ['捷克', [['布拉格', 'PRG', 'prague']], 'czech'],
    ['匈牙利', [['布達佩斯', 'BUD', 'budapest']], 'hungary'],
    ['波蘭', [['華沙', 'WAW', 'warsaw']], 'poland'],
    ['克羅埃西亞', [['札格瑞布', 'ZAG', 'zagreb']], 'croatia 克羅地亞'],
    ['愛爾蘭', [['都柏林', 'DUB', 'dublin']], 'ireland'],
    ['冰島', [['雷克雅維克', 'KEF', 'reykjavik']], 'iceland'],
    ['丹麥', [['哥本哈根', 'CPH', 'copenhagen']], 'denmark'],
    ['瑞典', [['斯德哥爾摩', 'ARN', 'stockholm']], 'sweden'],
    ['挪威', [['奧斯陸', 'OSL', 'oslo']], 'norway'],
    ['芬蘭', [['赫爾辛基', 'HEL', 'helsinki']], 'finland'],
  ]],
  ['美洲', [
    ['美國', [
      ['紐約', '/m/02_286', 'new york nyc', ['JFK', 'EWR']],
      ['洛杉磯', 'LAX', 'los angeles la 加州 california'], ['舊金山', 'SFO', 'san francisco 三藩市 加州 california'], ['西雅圖', 'SEA', 'seattle'],
      ['拉斯維加斯', 'LAS', 'las vegas'], ['紐約甘迺迪', 'JFK', 'new york nyc kennedy'], ['紐約紐華克', 'EWR', 'new york nyc newark'],
      ['華盛頓', 'IAD', 'washington dulles 華府'], ['安大略', 'ONT', 'ontario 加州 california'], ['鳳凰城', 'PHX', 'phoenix'],
      ['達拉斯', 'DFW', 'dallas 德州 texas'], ['休士頓', 'IAH', 'houston 德州 texas'], ['芝加哥', 'ORD', 'chicago'], ['波士頓', 'BOS', 'boston'],
      ['檀香山', 'HNL', 'honolulu 夏威夷 hawaii 歐胡島'], ['茂宜島', 'OGG', 'maui kahului 夏威夷 hawaii'], ['安克拉治', 'ANC', 'anchorage 阿拉斯加 alaska'],
    ], 'usa united states america'],
    ['加拿大', [['溫哥華', 'YVR', 'vancouver'], ['多倫多', 'YYZ', 'toronto']], 'canada'],
    ['墨西哥', [['墨西哥城', 'MEX', 'mexico city'], ['坎昆', 'CUN', 'cancun']], 'mexico'],
    ['巴西', [['聖保羅', 'GRU', 'sao paulo']], 'brazil'],
    ['秘魯', [['利馬', 'LIM', 'lima 馬丘比丘']], 'peru 祕魯'],
    ['阿根廷', [['布宜諾斯艾利斯', 'EZE', 'buenos aires']], 'argentina'],
    ['智利', [['聖地牙哥', 'SCL', 'santiago']], 'chile'],
  ]],
  ['大洋洲', [
    ['澳洲', [
      ['雪梨', 'SYD', 'sydney 悉尼'], ['墨爾本', 'MEL', 'melbourne'], ['布里斯本', 'BNE', 'brisbane'], ['黃金海岸', 'OOL', 'gold coast'],
      ['伯斯', 'PER', 'perth'], ['阿得雷德', 'ADL', 'adelaide'], ['凱恩斯', 'CNS', 'cairns 大堡礁'],
    ], 'australia 澳大利亞'],
    ['紐西蘭', [['奧克蘭', 'AKL', 'auckland'], ['基督城', 'CHC', 'christchurch'], ['皇后鎮', 'ZQN', 'queenstown']], 'new zealand 新西蘭'],
    ['斐濟', [['楠迪', 'NAN', 'nadi']], 'fiji'],
  ]],
  ['非洲', [
    ['埃及', [['開羅', 'CAI', 'cairo']], 'egypt'],
    ['摩洛哥', [['卡薩布蘭卡', 'CMN', 'casablanca']], 'morocco'],
    ['南非', [['開普敦', 'CPT', 'cape town'], ['約翰尼斯堡', 'JNB', 'johannesburg']], 'south africa'],
    ['肯亞', [['奈洛比', 'NBO', 'nairobi']], 'kenya 肯尼亞'],
  ]],
];

const BY_CODE = new Map(REGIONS.flatMap(([region, countries]) =>
  countries.flatMap(([country, cities]) => cities.map(([city, code, , airports]) =>
    [code, { region, country, city, code, whole: Boolean(airports) }]))));
const CITY_OF = new Map(REGIONS.flatMap(([, countries]) => countries.flatMap(([, cities]) =>
  cities.flatMap(([, code, , airports = []]) => airports.map((airport) => [airport, code])))));
// 同一個國家的各種叫法，例如 Google 把韓國寫成南韓
const COUNTRY_BY_NAME = new Map(REGIONS.flatMap(([, countries]) =>
  countries.flatMap(([country, , aliases = '']) => [country, ...aliases.split(' ')].map((name) => [name, country]))));

/** 一個地點。whole 代表整個城市的機場一起查。 */
export const place = (code) => BY_CODE.get(code) ?? { region: null, country: null, city: code, code, whole: false };

/** 例如「台北到東京，來回 5 天」。stayDays 是 null 代表單程。 */
export const routeText = ({ origin, destination, stayDays }) =>
  `${place(origin).city}到${place(destination).city}，${stayDays === null ? '單程' : `來回${stayDays ? ` ${stayDays} 天` : ''}`}`;

/** 機場所在的城市；那個城市只有一個機場時，就是機場自己 */
export const cityOf = (code) => CITY_OF.get(code) ?? code;

/** 全形、大小寫和「臺」都當成一樣 */
const plain = (text) => text.normalize('NFKC').toLowerCase().replaceAll('臺', '台');

/**
 * 搜尋地點，結果和 REGIONS 一樣依地區、國家分組。打好幾個詞時，每個詞都要符合。
 * 英文從字首開始比對，打 ali 才不會找到 Bali；完整的機場代碼只找那個機場。
 */
export function findPlaces(term = '') {
  const words = plain(term).replace(/國際機場|機場/g, ' ').split(/[\s,、，/]+/).filter(Boolean);
  const group = (list, pick) => list.map(pick).filter(([, children]) => children.length);
  return group(REGIONS, ([region, countries]) => [region, group(countries, ([country, cities, aliases = '']) =>
    [country, cities.filter(([city, code, more = '']) => {
      const text = plain(` ${[region, country, aliases, city, more, code].join(' ')}`);
      return words.every((word) => (BY_CODE.has(word.toUpperCase()) ? code === word.toUpperCase()
        : text.includes(/^[a-z]/.test(word) ? ` ${word}` : word)));
    })])]);
}

/** 每個國家只留最便宜的一筆票價，由低到高排 */
export function cheapestByCountry(fares) {
  const best = new Map();
  for (const fare of fares) {
    const country = place(fare.code).country ?? COUNTRY_BY_NAME.get(fare.country) ?? fare.country;
    if (!best.has(country) || fare.price < best.get(country).price) best.set(country, { ...fare, country });
  }
  return [...best.values()].sort((a, b) => a.price - b.price);
}
