// ============================================================
// data.js —— 全站数据层
// 首页、栏目页、详情页都只从这里取数据，改内容只需要改这个文件
// ============================================================

// 四个栏目（key 就是栏目页地址里的 ?cat=xxx）
const CATEGORIES = {
  heritage: {
    name: '地理标志与传统名品',
    short: '传统名品',
    emoji: '🏮',
    desc: '国家地理标志产品与百年传承的眉山老味道'
  },
  fruit: {
    name: '眉山优势鲜果',
    short: '优势鲜果',
    emoji: '🍊',
    desc: '应季而熟、甜润多汁的眉山果园鲜果'
  },
  guozihao: {
    name: '2026「国字号」新品',
    short: '国字号新品',
    emoji: '🏅',
    desc: '入选全国名特优新农产品名录的 5 款新名片'
  },
  brand: {
    name: '品牌与产业链',
    short: '品牌产业链',
    emoji: '🌾',
    desc: '从田间到餐桌，一条链带富一方产业'
  }
};

// 18 款特色农产品 / 产业名片
const PRODUCTS = [
  // ---------- 一、地理标志与传统名品 ----------
  {
    id: 'dongpo-paocai',
    name: '东坡泡菜',
    category: 'heritage',
    tags: ['国家地理标志', '1500 多年历史'],
    emoji: '🥬',
    image: '',
    season: '全年 · 四季皆宜',
    origin: '眉山市东坡区',
    brief: '色泽红亮、麻辣酸甜俱佳，“中国泡菜之乡”的当家招牌。',
    intro: '东坡泡菜是国家地理标志产品，制作历史已有 1500 多年。以新鲜青菜为原料，经传统工艺腌制发酵，色泽红亮、麻辣酸甜俱佳，是“中国泡菜之乡”眉山的代表性产品。',
    highlights: [
      '1500 多年制作历史，传统工艺腌制发酵',
      '色泽红亮，麻辣酸甜四味俱佳',
      '国家地理标志产品，可佐餐也可入菜'
    ],
    why: '一碗白粥配一碟东坡泡菜，是眉山人最日常的乡愁。它既承载着东坡先生的饮食雅趣，也撑起了 30 余万亩青菜基地的大产业。',
    visit: '推荐搭配：东坡肘子、白粥、面条；可到东坡区泡菜企业参观现代化生产线。',
    buy: {
      label: '去品牌官网 ↗',
      url: 'https://www.jxjfood.com/',
      note: '跳转眉山泡菜龙头企业「吉香居」官网，可了解品牌与泡菜产品（官网为品牌展示站，非在线商城）。'
    }
  },
  {
    id: 'dongpo-zhouzi',
    name: '东坡肘子',
    category: 'heritage',
    tags: ['国家地理标志', '眉山传统名菜'],
    emoji: '🍖',
    image: '',
    season: '全年 · 宴席常客',
    origin: '眉山市东坡区',
    brief: '汤汁乳白、肥而不腻，眉山传统名菜，国家地理标志保护产品。',
    intro: '东坡肘子是眉山传统名菜，也是国家地理标志保护产品。成品汤汁乳白、肥而不腻，肉质软糯入味，相传因与苏东坡有关而得名，是眉山宴席上的压轴硬菜。',
    highlights: [
      '汤汁乳白、肥而不腻、软糯入味',
      '相传与苏东坡相关的传统名菜',
      '国家地理标志保护产品'
    ],
    why: '到眉山不吃一顿东坡肘子等于没来。它把“东坡文化”端上了餐桌，是最有故事的一道家乡菜。',
    visit: '推荐吃法：趁热蘸姜汁或原汤拌饭；眉山城区多数川菜馆均有点单。',
    buy: {
      label: '查看商品与比价 ↗',
      url: 'https://wiki.smzdm.com/p/nzr97v9/',
      note: '东坡肘子为地理标志名菜，无单一官方商城；跳转「眉州东坡东坡肘子 750g」商品百科与比价页（什么值得买，非官方商城，内有好价爆料与电商购买入口）。'
    }
  },
  {
    id: 'hongya-lvcha',
    name: '洪雅绿茶',
    category: 'heritage',
    tags: ['全国农产品地理标志', '生态茶山'],
    emoji: '🍵',
    image: '',
    season: '春茶 3–5 月最佳',
    origin: '眉山市洪雅县',
    brief: '芽头秀雅、香气清长，来自生态茶山的一杯好茶。',
    intro: '洪雅绿茶是全国农产品地理标志产品，产自生态环境优越的洪雅县。茶叶芽头秀雅、香气清长，汤色清亮，滋味鲜醇回甘。',
    highlights: [
      '全国农产品地理标志产品',
      '芽头秀雅、香气清长',
      '洪雅生态茶山孕育，鲜醇回甘'
    ],
    why: '好山好水出好茶。洪雅是眉山的生态担当，一杯绿茶就是眉山“生态农业”最直观的名片。',
    visit: '推荐体验：春季到洪雅茶园采茶、制茶、品茶，适合周末短途游。',
    buy: {
      label: '去惠农网选购 ↗',
      url: 'https://www.cnhnb.com/supply/search/?k=%E6%B4%AA%E9%9B%85%E7%BB%BF%E8%8C%B6',
      note: '洪雅绿茶为地理标志区域品牌，无单一官方商城；跳转惠农网「洪雅绿茶」货源列表（洪雅县茶企与茶农货源，非品牌官方专店）。'
    }
  },
  {
    id: 'yalian',
    name: '雅连（黄连）',
    category: 'heritage',
    tags: ['贡品级中药材', '名贵药材'],
    emoji: '🌿',
    image: '',
    season: '高山多年生 · 采挖周期长',
    origin: '眉山市洪雅县',
    brief: '条肥壮、质坚硬，昔日贡品级中药材，洪雅高山的馈赠。',
    intro: '雅连（黄连）主产于洪雅高山地区，是贡品级中药材，以条肥壮、质坚硬、味极苦而著称，生长周期长，产量珍稀。',
    highlights: [
      '贡品级中药材，历史底蕴深厚',
      '条肥壮、质坚硬，品质上乘',
      '高山冷凉环境慢生长，产量珍稀'
    ],
    why: '“哑巴吃黄连”的黄连就是它。雅连代表了眉山除美食之外的另一面——高山药材的珍贵物产。',
    visit: '雅连以药用为主，不建议自行采食；可在洪雅中药材基地了解种植与炮制工艺。',
    buy: {
      label: '去惠农网看货源 ↗',
      url: 'https://www.cnhnb.com/supply/search/?k=%E5%9B%9B%E5%B7%9D%E9%BB%84%E8%BF%9E',
      note: '雅连极珍稀、市面正品零售极少；跳转惠农网「四川黄连」货源页（所示为川连/鸡爪连类黄连，非洪雅雅连专品），仅供了解药材行情，药用请遵医嘱。'
    }
  },
  {
    id: 'renshou-zhimagao',
    name: '仁寿芝麻糕',
    category: 'heritage',
    tags: ['百年传统糕点', '甜而不腻'],
    emoji: '🍰',
    image: '',
    season: '全年 · 伴手礼佳选',
    origin: '眉山市仁寿县',
    brief: '百年传统糕点，甜而不腻、香甜化渣。',
    intro: '仁寿芝麻糕是仁寿县传承百年的传统糕点，以芝麻、糯米等为原料精制而成，口感松软细腻，甜而不腻、香甜化渣。',
    highlights: [
      '百年传承的老字号糕点',
      '甜而不腻、香甜化渣',
      '芝麻香浓郁，老少皆宜的茶点'
    ],
    why: '一块芝麻糕配一杯洪雅绿茶，是眉山人待客的经典组合；作为伴手礼也体面又地道。',
    visit: '推荐搭配：洪雅绿茶；仁寿县城老字号糕点铺可现买现尝。',
    buy: {
      label: '去惠农网选购 ↗',
      url: 'https://www.cnhnb.com/supply/search/?k=%E8%8A%9D%E9%BA%BB%E7%B3%95%20%E7%9C%89%E5%B1%B1',
      note: '仁寿芝麻糕为地理标志产品，无统一官方商城；跳转惠农网「芝麻糕 眉山」列表，前两条为眉山市商家供应的张三芝麻糕（16元/盒起，可在线咨询购买，非品牌官方店）。'
    }
  },
  {
    id: 'wengong-pipa',
    name: '文宫枇杷',
    category: 'heritage',
    tags: ['百年种植历史', '仁寿文宫镇'],
    emoji: '🍑',
    image: '',
    season: '4–5 月',
    origin: '眉山市仁寿县文宫镇',
    brief: '百年种植历史，果大汁多、风味独特。',
    intro: '文宫枇杷产自仁寿县文宫镇，已有百年种植历史。果实个大饱满、皮薄肉厚，果大汁多、风味独特，是仁寿传统名果。',
    highlights: [
      '百年种植历史的老牌名果',
      '果大汁多、风味独特',
      '皮薄肉厚，鲜食清甜润口'
    ],
    why: '仁寿“仁礼寿香”公共品牌里的明星单品，春夏之交来一颗文宫枇杷，是眉山人的季节仪式感。',
    visit: '推荐体验：4–5 月枇杷成熟季到文宫镇果园采摘，边摘边吃。',
    buy: {
      label: '去惠农网选购 ↗',
      url: 'https://www.cnhnb.com/supply/search/?k=%E4%BB%81%E5%AF%BF%E6%9E%87%E6%9D%B7',
      note: '文宫镇为仁寿枇杷核心产区；跳转惠农网仁寿县枇杷货源列表（内含文宫大五星枇杷商家）。鲜果 4–5 月集中上市，非当季以预售或询价为主。'
    }
  },
  {
    id: 'qingshen-zhubian',
    name: '青神竹编',
    category: 'heritage',
    tags: ['国家地理标志', '纯手工编织'],
    emoji: '🧺',
    image: '',
    season: '全年 · 手作好礼',
    origin: '眉山市青神县',
    brief: '纯手工编织，艺术价值高，可看可用的非遗好手艺。',
    intro: '青神竹编是国家地理标志产品，以竹子为原料，经选料、刮青、分丝等多道工序纯手工编织而成，器物精巧细腻，艺术价值高。',
    highlights: [
      '国家地理标志产品',
      '纯手工编织，细如发丝',
      '既是生活器物，也是艺术收藏品'
    ],
    why: '从竹篮、竹扇到瓷胎竹编，一根竹子在一双手里变成艺术品。它是眉山“农旅融合 + 研学体验”的绝佳代表。',
    visit: '推荐体验：青神竹编博物馆 + 竹编研学工坊，亲手编一件小竹器。',
    buy: {
      label: '去惠农网看货源 ↗',
      url: 'https://www.cnhnb.com/gongying/8062840/',
      note: '青神竹编为国家级非遗与区域技艺品牌，无统一官方商城；跳转惠农网青神县竹编商家制品页（图示为竹编藤面太师椅，1个起批可询价，非瓷胎竹编小件专品）。'
    }
  },

  // ---------- 二、眉山优势水果 ----------
  {
    id: 'danling-buzhihuo',
    name: '丹棱不知火丑柑',
    category: 'fruit',
    tags: ['皮易剥', '味极甜', '维 C 满满'],
    emoji: '🍊',
    image: '',
    season: '3–4 月上市',
    origin: '眉山市丹棱县',
    brief: '别看长得“丑”，皮易剥、味极甜，维 C 含量高。',
    intro: '丹棱不知火丑柑因顶部凸起、果皮粗糙得名“丑柑”。虽然外表不出众，但皮易剥、果肉细嫩、味极甜，维生素 C 含量高，每年 3–4 月上市。',
    highlights: [
      '皮易剥、果肉细嫩、味极甜',
      '维生素 C 含量高',
      '3–4 月应季上市，错峰尝鲜'
    ],
    why: '它教会我们“不要以貌取果”。丹棱县凭借丑柑走出了一条柑橘产业致富路，是眉山水果的头牌之一。',
    visit: '推荐体验：3–4 月到丹棱果园体验“采丑柑”，感受果树满山金黄。',
    buy: {
      label: '去惠农网选购 ↗',
      url: 'https://www.cnhnb.com/supply/search/?k=%E4%B8%B9%E6%A3%B1%E4%B8%8D%E7%9F%A5%E7%81%AB',
      note: '丹棱不知火为区域公共品牌，无单一官方商城；跳转惠农网丹棱县不知火产地货源列表（丹棱县果园直发，含包邮与一件代发规格）。'
    }
  },
  {
    id: 'meishan-qicheng',
    name: '眉山脐橙',
    category: 'fruit',
    tags: ['全国优质果金杯奖', '12 万亩产区'],
    emoji: '🍊',
    image: '',
    season: '冬季 11 月 – 次年 1 月',
    origin: '眉山市',
    brief: '曾获全国优质果“金杯奖”，12 万余亩的甜蜜产业。',
    intro: '眉山脐橙曾获全国优质果“金杯奖”，全市种植面积超过 12 万亩。果形圆润、色泽橙红，果肉脆嫩多汁，酸甜适口。',
    highlights: [
      '荣获全国优质果“金杯奖”',
      '全市种植面积超 12 万亩',
      '果肉脆嫩、汁水丰盈、酸甜适口'
    ],
    why: '脐橙是眉山水果产业的基本盘，也是冬季家家果盘里的常客，规模与口碑双在线。',
    visit: '推荐体验：冬季到眉山脐橙园采摘，顺带尝尝当地农家菜。',
    buy: {
      label: '去惠农网选购 ↗',
      url: 'https://www.cnhnb.com/supply/search/?k=%E7%9C%89%E5%B1%B1%E8%84%90%E6%A9%99',
      note: '眉山脐橙为产地公用名片；跳转惠农网「眉山脐橙」货源列表（眉山市及东坡区果园的纽荷尔等脐橙货源，非单一品牌专店）。'
    }
  },

  // ---------- 三、2026「国字号」新品 ----------
  {
    id: 'renshou-aiyuan',
    name: '仁寿爱媛柑橘',
    category: 'guozihao',
    tags: ['2026 国字号', '4000 公顷'],
    emoji: '🍊',
    image: '',
    season: '10–12 月',
    origin: '眉山市仁寿县',
    brief: '果冻般细嫩多汁的“果冻橙”，4000 公顷规模产区。',
    intro: '仁寿爱媛柑橘入选 2026 年全国名特优新农产品名录，种植规模 4000 公顷。果肉细嫩如果冻，汁水丰盈，入口化渣，是眉山柑橘家族的人气新星。',
    highlights: [
      '入选 2026 全国名特优新农产品名录',
      '种植规模 4000 公顷，品质稳定',
      '果肉细嫩如“果冻”，汁多化渣'
    ],
    why: '爱媛被称为“果冻橙”，用勺子挖着吃是它的招牌吃法。仁寿的规模化种植让好果走进更多家庭。',
    visit: '推荐吃法：切开用勺挖食；10–12 月应季尝鲜最佳。',
    buy: {
      label: '去惠农网选购 ↗',
      url: 'https://www.cnhnb.com/supply/search/?k=%E4%BB%81%E5%AF%BF%E7%88%B1%E5%AA%9B',
      note: '跳转惠农网「仁寿爱媛」货源列表，所列商家均位于仁寿县（爱媛38号果冻橙产地直供），非单一品牌官方店。'
    }
  },
  {
    id: 'renshou-chunjian',
    name: '仁寿春见柑橘',
    category: 'guozihao',
    tags: ['2026 国字号', '10000 公顷'],
    emoji: '🍊',
    image: '',
    season: '12 月 – 次年 2 月',
    origin: '眉山市仁寿县',
    brief: '又名“耙耙柑”，果皮柔软易剥，万亩规模的冬日甜心。',
    intro: '仁寿春见柑橘（俗称“耙耙柑”）入选 2026 年全国名特优新农产品名录，种植规模达 10000 公顷，是 5 款“国字号”中面积最大的一款。果皮松软易剥，果肉清甜多汁。',
    highlights: [
      '入选 2026 全国名特优新农产品名录',
      '种植规模 10000 公顷，居 5 款之首',
      '果皮柔软易剥，清甜多汁'
    ],
    why: '“春见”意为春天相见，是冬春之交最受欢迎的柑橘之一。规模大、品质稳，是仁寿柑橘的拳头产品。',
    visit: '推荐体验：12 月至次年 2 月到仁寿柑橘园采摘，亲手剥一颗耙耙柑。',
    buy: {
      label: '去惠农网购买 ↗',
      url: 'https://www.cnhnb.com/gongying/8450890/',
      note: '跳转惠农网仁寿县商家「小样爱水果」的耙耙柑（春见）单品页，4.5斤 21元/件起，页面支持「立即下单」。'
    }
  },
  {
    id: 'qingshen-nanguagan',
    name: '青神南瓜柑',
    category: 'guozihao',
    tags: ['2026 国字号', '200 公顷'],
    emoji: '🎃',
    image: '',
    season: '冬季应季',
    origin: '眉山市青神县',
    brief: '形似小南瓜、色泽金黄的特色柑橘，小而精的 200 公顷产区。',
    intro: '青神南瓜柑入选 2026 年全国名特优新农产品名录，种植规模 200 公顷。果形扁圆似小南瓜，皮色金黄亮丽，果肉清甜，是青神县“小而精”的特色柑橘。',
    highlights: [
      '入选 2026 全国名特优新农产品名录',
      '果形似南瓜，皮色金黄',
      '200 公顷精品产区，特色鲜明'
    ],
    why: '名字讨喜、外形有记忆点，是眉山柑橘里最有辨识度的一款，很适合当“推介名片”。',
    visit: '推荐体验：冬季到青神县柑橘园采摘，顺便逛竹编工坊。',
    buy: {
      label: '去惠农网看产地货源 ↗',
      url: 'https://www.cnhnb.com/supply/search/?k=%E9%9D%92%E7%A5%9E%E6%A4%AA%E6%9F%91',
      note: '南瓜柑是青神本地椪柑自然芽变选育的晚熟品种（又称灯笼柑、发财柑），1月集中上市，线上专品较少；跳转惠农网青神县椪柑货源列表供参考（非南瓜柑专品）。'
    }
  },
  {
    id: 'qingshen-ningmenggan',
    name: '青神柠檬柑',
    category: 'guozihao',
    tags: ['2026 国字号', '200 公顷'],
    emoji: '🍋',
    image: '',
    season: '冬季应季',
    origin: '眉山市青神县',
    brief: '带柠檬清香的柑橘新贵，200 公顷精品产区。',
    intro: '青神柠檬柑入选 2026 年全国名特优新农产品名录，种植规模 200 公顷。果肉带着清新柠檬香气，酸甜爽口，风味独特，是青神县又一特色柑橘。',
    highlights: [
      '入选 2026 全国名特优新农产品名录',
      '果肉带清新柠檬香，风味独特',
      '200 公顷精品产区，品质优良'
    ],
    why: '既有柑橘的甜，又有柠檬的清香，一款“闻着就不一样”的小众柑橘。',
    visit: '推荐吃法：鲜食或切片泡水；冬季到青神采摘尝鲜。',
    buy: {
      label: '去有赞购买 ↗',
      url: 'https://shop44724257.m.youzan.com/wscgoods/detail/1yfgtjr2y85q55m',
      note: '跳转有赞「黄老五食品旗舰店」柠檬不知火下单页，可直接在线购买。柠檬不知火与青神柠檬柑同为柠檬香型柑橘、风味相近，非青神柠檬柑专品。'
    }
  },
  {
    id: 'hanyang-huasheng',
    name: '汉阳花生',
    category: 'guozihao',
    tags: ['2026 国字号', '650 公顷'],
    emoji: '🥜',
    image: '',
    season: '秋季收获 · 全年可食',
    origin: '眉山市青神县汉阳镇',
    brief: '入选 2026“国字号”的香脆花生，650 公顷规模产区。',
    intro: '汉阳花生入选 2026 年全国名特优新农产品名录，种植规模 650 公顷。籽粒饱满、香脆可口，既可炒食、煮食，也是川菜中重要的油料与配料。',
    highlights: [
      '入选 2026 全国名特优新农产品名录',
      '种植规模 650 公顷',
      '籽粒饱满、香脆可口，吃法多样'
    ],
    why: '一颗小花生成就了一个“国字号”，是眉山特色种植业的新名片。',
    visit: '推荐吃法：原味炒花生、水煮花生；到汉阳古镇还能顺路逛逛老街。',
    buy: {
      label: '去惠农网看产地货源 ↗',
      url: 'https://www.cnhnb.com/supply/search/?k=%E8%8A%B1%E7%94%9F%20%E9%9D%92%E7%A5%9E',
      note: '汉阳镇属青神县；跳转惠农网青神县花生货源列表，内含「青神汉阳鲜花生」等本地货源。鲜花生集中于夏秋季上市，产地货源以批量询价为主。'
    }
  },

  // ---------- 四、品牌与产业链 ----------
  {
    id: 'dongpo-dami',
    name: '东坡大米',
    category: 'brand',
    tags: ['产业链代表', '东坡品牌'],
    emoji: '🍚',
    image: '',
    season: '全年 · 新米秋季上市',
    origin: '眉山市',
    brief: '借力“链长制”实现价值倍增的眉山好米。',
    intro: '东坡大米是眉山“东坡”农业品牌矩阵中的粮油代表。依托“链长制”推动的全产业链，从种植、加工到品牌销售形成闭环，实现价值倍增。',
    highlights: [
      '“东坡”品牌旗下的粮油代表',
      '全产业链闭环，从田间到餐桌',
      '链长制赋能，品牌价值倍增'
    ],
    why: '一碗好饭是一桌好菜的基础。东坡大米展示了眉山如何用品牌和产业链把普通稻米做出附加值。',
    visit: '推荐搭配：配东坡肘子、东坡泡菜，一桌“东坡家宴”就齐了。',
    buy: {
      label: '去运营方官网 ↗',
      url: 'https://www.msgtjt.cn/',
      note: '东坡大米运营主体官网（眉山兴眉投资集团，原眉山农投集团），可了解企业及其农业产业板块（官网为展示站，非在线商城）。'
    }
  },
  {
    id: 'chuanwazi-shaojiaojiang',
    name: '川娃子烧椒酱',
    category: 'brand',
    tags: ['年销破亿元', '深加工代表'],
    emoji: '🌶️',
    image: '',
    season: '全年 · 下饭神器',
    origin: '眉山市',
    brief: '依托泡菜产业链成长起来的亿元级调味品牌。',
    intro: '川娃子烧椒酱是眉山调味品产业的亮眼名片，依托本地蔬菜原料与产业链配套，年销售额突破亿元，是“眉山味道”走向全国的深加工代表。',
    highlights: [
      '年销售额突破亿元',
      '依托本地产业链配套发展',
      '烧椒风味浓郁，拌饭拌面皆宜'
    ],
    why: '它证明了农产品不只卖原料——深加工和品牌化能让一罐酱卖出大产业。',
    visit: '推荐吃法：拌饭、拌面、夹馒头，配稀饭绝佳。',
    buy: {
      label: '去惠农网选购 ↗',
      url: 'https://www.cnhnb.com/supply/search/?k=%E8%BE%A3%E6%A4%92%E9%85%B1%20%E7%9C%89%E5%B1%B1',
      note: '川娃子官网设有防护拦截、主流电商未登录会跳登录；跳转惠农网「辣椒酱 眉山」货源页，展示眉山市本地厂家的烧椒酱/辣椒酱（非川娃子官方店）。'
    }
  },
  {
    id: 'renli-shouxiang',
    name: '仁礼寿香',
    category: 'brand',
    tags: ['区域公共品牌', '仁寿县'],
    emoji: '🎁',
    image: '',
    season: '全年 · 伴手礼集合',
    origin: '眉山市仁寿县',
    brief: '仁寿县区域公共品牌，整合柑橘、枇杷、粮油等特色产品。',
    intro: '“仁礼寿香”是仁寿县打造的区域公共品牌，整合全县柑橘、枇杷、粮油等特色产品，统一标准、统一形象，提升品牌影响力。',
    highlights: [
      '仁寿县官方区域公共品牌',
      '整合柑橘、枇杷、粮油等特产',
      '统一品牌形象，提升市场影响力'
    ],
    why: '单打独斗不如抱团出圈。公共品牌让仁寿的分散好物拧成一股绳，是乡村振兴的品牌化样本。',
    visit: '选购建议：认准“仁礼寿香”品牌标识，一站买齐仁寿好物。',
    buy: {
      label: '去惠农网选购 ↗',
      url: 'https://www.cnhnb.com/supply/search/?k=%E4%BB%81%E5%AF%BF%E7%89%B9%E4%BA%A7',
      note: '仁礼寿香为仁寿县区域公共品牌（整合柑橘、粮油、特色农产品等），无单一官方商城；跳转惠农网仁寿县特产货源列表（非品牌官方专店）。'
    }
  },
  {
    id: 'paocai-chain',
    name: '东坡泡菜产业链',
    category: 'brand',
    tags: ['链长制', '30 余万亩基地'],
    emoji: '🔗',
    image: '',
    season: '全年',
    origin: '眉山市',
    brief: '30 余万亩青菜基地做后盾，从一颗青菜到一坛泡菜的完整链条。',
    intro: '眉山以“链长制”推动泡菜全产业链发展：上游有 30 余万亩青菜原料基地，中游是泡菜加工企业集群，下游是品牌销售网络，形成从种植、加工到品牌销售的闭环，让东坡泡菜实现价值倍增。',
    highlights: [
      '30 余万亩青菜原料基地支撑',
      '种植—加工—品牌销售全链条闭环',
      '“链长制”推动产业价值倍增'
    ],
    why: '一坛泡菜的背后是一条完整产业链。它解释了眉山农产品为什么能做成大产业，是“品牌与产业链”栏目最核心的故事。',
    visit: '关注方向：泡菜原料基地的订单农业模式，是农旅研学和产业调研的好案例。',
    buy: {
      label: '去官网产品中心 ↗',
      url: 'https://www.jxjfood.com/product.html',
      note: '跳转吉香居官网产品中心，了解眉山泡菜代表企业的泡菜、下饭菜等系列产品（官网为品牌展示站，非在线商城）。'
    }
  }
];

// 真实影像资料：第一段保存在本地，另外两段跳转到央视网原页播放
const MEDIA = [
  {
    id: 'paocai-cctv',
    title: '为纪念苏轼，眉山人把腌制的泡菜统称为“东坡泡菜”',
    source: '央视网 ·《地理·中国》',
    date: '2025-05-07',
    duration: '02:13',
    url: 'https://tv.cctv.cn/2025/05/07/VIDE5JsK8xgxcquqjditGlvG250507.shtml',
    file: 'media/video/dongpo-paocai-cctv.mp4',
    poster: 'images/banners/video-paocai.jpg'
  },
  {
    id: 'paocai-interview',
    title: '土特产金招牌：小菜“泡”出大产业',
    source: '央视网 ·《焦点访谈》',
    date: '2023-05-28',
    duration: '完整节目',
    url: 'https://tv.cctv.cn/2023/05/28/VIDE1lh1Do1sf58UU6nz1UGt230528.shtml',
    poster: 'images/products/paocai-chain.jpg'
  },
  {
    id: 'zhubian-cctv',
    title: '走近青神竹编：体验国家级非遗的制作步骤',
    source: '央视网 ·《快乐体验》',
    date: '2026-04-30',
    duration: '完整节目',
    url: 'https://tv.cctv.cn/2026/04/30/VIDE5mzKUWLtNMS12g9rdA9n260430.shtml',
    poster: 'images/products/qingshen-zhubian.jpg'
  }
];

// 内容参考资料：用于核对产品身份、入选名录和产业数据
const REFERENCES = [
  {
    title: '眉山5款农产品获得“国字号”权威认证',
    author: '眉山市人民政府（来源：眉山日报）',
    date: '2026-06-22',
    url: 'https://www.ms.gov.cn/info/6774/1200453.htm',
    use: '核对 2026 年第一批全国名特优新农产品名录及 5 款产品种植规模'
  },
  {
    title: '眉山全产业链激活乡村振兴新动能',
    author: '眉山市人民政府',
    date: '2026-06-22',
    url: 'https://www.ms.gov.cn/info/6774/1200455.htm',
    use: '核对 30 余万亩青菜原料基地、川娃子烧椒酱年销破亿元等产业链信息'
  },
  {
    title: '青神南瓜柑、柠檬柑、汉阳花生上榜全国名特优新农产品名录',
    author: '四川新闻网',
    date: '2026-06-11',
    url: 'https://ms.newssc.org/system/20260611/003620384.html',
    use: '核对青神三款产品的品种特点，并使用其对应实拍图'
  },
  {
    title: '东坡泡菜',
    author: '眉山市人民政府',
    date: '2025-02-23',
    url: 'https://www.ms.gov.cn/xxgk/xxgk_content.jsp?urltype=news.NewsContentUrl&wbnewsid=1037341&wbtreeid=4922',
    use: '核对东坡泡菜地理标志保护及产业发展历程'
  },
  {
    title: '洪雅绿茶',
    author: '眉山市人民政府',
    date: '2018-09-17',
    url: 'https://www.ms.gov.cn/info/4921/1039969.htm',
    use: '核对洪雅绿茶地理标志与产区生态环境介绍'
  },
  {
    title: '仁寿县农业农村局对县政协第十一届委员会第五次会议第67号提案二次答复的函',
    author: '仁寿县农业农村局',
    date: '2026-06-23',
    url: 'https://www.rs.gov.cn/info/3524/175968.htm',
    use: '核对“仁礼寿香”区域公用品牌及“五统一”运营机制'
  },
  {
    title: '跨越千里 青与凤行',
    author: '中国网',
    date: '2024-08-13',
    url: 'http://www.china.com.cn/guoqing/2024-08/13/content_117364436.htm',
    use: '核对青神竹编的非遗背景与技艺介绍'
  },
  {
    title: '《焦点访谈》土特产金招牌：小菜“泡”出大产业',
    author: '央视网',
    date: '2023-05-28',
    url: 'https://tv.cctv.cn/2023/05/28/VIDE1lh1Do1sf58UU6nz1UGt230528.shtml',
    use: '东坡泡菜历史、制作与产业发展的影像及文字报道'
  }
];

// 图片素材出处：本地仅保存压缩副本，原始文件可通过链接核验
const IMAGE_CREDITS = {
  'dongpo-paocai': { label: '搜狐网图片 · 东坡泡菜', url: 'http://q7.itc.cn/q_70/images03/20250919/7fb8d0584eb548caba75f34175ed8dc6.jpeg' },
  'dongpo-zhouzi': { label: '百家号图片 · 眉山东坡肘子', url: 'http://pic.rmb.bdstatic.com/bjh/3f17849674e/241206/42446544dea5d58f5347a912aa63751b.jpeg' },
  'hongya-lvcha': { label: '搜狐网图片 · 洪雅青杠坪生态茶园', url: 'http://q7.itc.cn/q_70/images03/20260329/38c96c3569a2476d8b4654f18372dbe1.jpeg' },
  'yalian': { label: '天猫商品素材 · 雅连（黄连）', url: 'http://img.alicdn.com/i3/643614820/O1CN01hHhZNc1lTc8t9CP7M_!!643614820.jpg' },
  'renshou-zhimagao': { label: '《中国食品》期刊图片 · 仁寿芝麻糕', url: 'http://img.resource.qikan.cn/qkimages/zgsp/zgsp202505/zgsp20250540-1-l.jpg' },
  'wengong-pipa': { label: '中国经济网 · 仁寿县文宫镇枇杷', url: 'http://tuopin.ce.cn/news/202505/W020250506563165323178_ORIGIN.jpg' },
  'qingshen-zhubian': { label: '搜狐网图片 · 青神竹编制作', url: 'http://q9.itc.cn/images01/20250801/85e5909b81144a0ab644d2abc6a52a95.jpeg' },
  'danling-buzhihuo': { label: '惠农网 · 四川丹棱不知火丑橘', url: 'http://image.cnhnb.com/image/jpeg/head/2020/04/03/3a814f093e5341349e98b1ad57d74521.jpeg' },
  'meishan-qicheng': { label: '惠农网 · 眉山脐橙', url: 'http://image.cnhnb.com/image/jpeg/head/2020/04/08/d0cd1ac5e8c048288993fa6df465e98c.jpeg' },
  'renshou-aiyuan': { label: '搜狐网图片 · 仁寿爱媛橙', url: 'http://q4.itc.cn/images01/20261027/a3363368c4fa4e02a3e1a0c91f05030f.jpeg' },
  'renshou-chunjian': { label: '一亩田 · 仁寿春见柑橘', url: 'http://img.yimutian.com/sells/69437692b82773179d74e7440320042d-800-.jpeg' },
  'qingshen-nanguagan': { label: '四川新闻网 · 青神南瓜柑', url: 'https://imge.newssc.org/cbs-ya-1255000045/default/20260611/f63bb5312e0a4ecca373e9490042873c.png?_t=2064885602630037505' },
  'qingshen-ningmenggan': { label: '四川新闻网 · 青神柠檬柑', url: 'https://imge.newssc.org/cbs-ya-1255000045/default/20260611/8119d70e263e4ebda43be53b3d78c124.png?_t=2064885646959636482' },
  'hanyang-huasheng': { label: '四川新闻网 · 汉阳花生', url: 'https://imge.newssc.org/cbs-ya-1255000045/default/20260611/85404e6f6b184c569c7285ef766af48f.png?_t=2064885688551301121' },
  'dongpo-dami': { label: '搜狐网图片 · 东坡大米', url: 'http://q2.itc.cn/q_70/images03/20260707/d1332084e7e94767bcb4c7a3efb230d1.png' },
  'chuanwazi-shaojiaojiang': { label: '什么值得买 · 川娃子烧椒酱', url: 'http://qna.smzdm.com/202501/13/6784b426934336627.jpg_e680.jpg' },
  'renli-shouxiang': { label: '一亩田 · 文宫枇杷（公共品牌旗下品类展示，非品牌标识）', url: 'http://img.yimutian.com/sells/62760ec52d211f7102cc9741043805a0-800-.jpeg' },
  'paocai-chain': { label: '澎湃新闻图片 · 眉山东坡区青菜种植基地', url: 'http://imagepphcloud.thepaper.cn/pph/image/334/253/263.jpg' }
};

const PAGE_IMAGE_CREDITS = [
  {
    name: '首页横幅：眉山秋粮稻田',
    label: '新浪图片 ·《市州观察丨“丰”景在望 眉山秋粮如何“盈仓”？》',
    url: 'http://n.sinaimg.cn/spider20240923/255/w1700h955/20240923/63c6-3a74d30470684c1d4182826d6fcf6ac1.jpg'
  },
  {
    name: '视频封面：央视《地理·中国》东坡泡菜片段',
    label: '央视网视频原始封面',
    url: 'https://p3.img.cntv.cn/fmspic/2025/05/07/11ff38e1e075475bb00864710ef34f55-1.jpg'
  }
];

const MODEL_CREDITS = [
  {
    id: 'lemon',
    name: 'Lemon（柠檬 3D 扫描模型）',
    author: 'Kuutti Siitonen / Poly Haven',
    license: 'CC0 1.0',
    url: 'https://polyhaven.com/a/lemon',
    note: '青神柠檬柑详情页“果形 3D 参考”：辅助观察柑橘果形与表皮，非产品实拍扫描'
  },
  {
    id: 'tea_set_01',
    name: 'Tea Set 01（茶具 3D 模型）',
    author: 'Rico Cilliers、James Ray Cock、Jurita Burger / Poly Haven',
    license: 'CC0 1.0',
    url: 'https://polyhaven.com/a/tea_set_01',
    note: '洪雅绿茶详情页“茶器 3D 场景”：辅助呈现品茗器具，使用通用茶器模型'
  },
  {
    id: 'wicker_basket_01',
    name: 'Wicker Basket 01（编织篮 3D 模型）',
    author: 'Kuutti Siitonen / Poly Haven',
    license: 'CC0 1.0',
    url: 'https://polyhaven.com/a/wicker_basket_01',
    note: '青神竹编详情页“编织 3D 结构”：辅助观察编织结构，非青神竹编代表作扫描'
  }
];

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { CATEGORIES, PRODUCTS };
}