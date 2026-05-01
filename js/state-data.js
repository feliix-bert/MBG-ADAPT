// ============================
// STATE
// ============================
const state = {
  crisisMode: false,
  crisisLevel: 0,
  budgetCut: 0,
  unavailableItems: new Set(),
  selectedIngredients: new Set(),
  charts: {},
  leafletMap: null,
  mapInitialized: false,
};
// ============================
// DATA
// ============================
const bahanData = [
  { name:'Beras',       emoji:'🍚', harga:14000, baseHarga:14000, kalori:360,  protein:6.8,  karbo:79,  lemak:0.7,  stok:95, unit:'kg' },
  { name:'Telur Ayam',  emoji:'🥚', harga:28000, baseHarga:28000, kalori:155,  protein:13,   karbo:1.1, lemak:11,   stok:88, unit:'kg' },
  { name:'Tempe',       emoji:'🍫', harga:12000, baseHarga:12000, kalori:193,  protein:20.8, karbo:9.4, lemak:10.9, stok:82, unit:'kg' },
  { name:'Tahu',        emoji:'⬜', harga:8000,  baseHarga:8000,  kalori:76,   protein:8.1,  karbo:1.9, lemak:4.8,  stok:90, unit:'kg' },
  { name:'Ayam',        emoji:'🍗', harga:38000, baseHarga:38000, kalori:239,  protein:27.3, karbo:0,   lemak:13.6, stok:70, unit:'kg' },
  { name:'Ikan Laut',   emoji:'🐟', harga:25000, baseHarga:25000, kalori:105,  protein:22,   karbo:0,   lemak:1.5,  stok:75, unit:'kg' },
  { name:'Bayam',       emoji:'🥬', harga:5000,  baseHarga:5000,  kalori:23,   protein:2.9,  karbo:3.6, lemak:0.4,  stok:92, unit:'kg' },
  { name:'Kangkung',    emoji:'🌿', harga:4000,  baseHarga:4000,  kalori:19,   protein:2.6,  karbo:3.1, lemak:0.3,  stok:94, unit:'kg' },
  { name:'Wortel',      emoji:'🥕', harga:9000,  baseHarga:9000,  kalori:41,   protein:0.9,  karbo:9.6, lemak:0.2,  stok:87, unit:'kg' },
  { name:'Pisang',      emoji:'🍌', harga:12000, baseHarga:12000, kalori:89,   protein:1.1,  karbo:23,  lemak:0.3,  stok:85, unit:'kg' },
  { name:'Pepaya',      emoji:'🍈', harga:7000,  baseHarga:7000,  kalori:43,   protein:0.5,  karbo:11,  lemak:0.3,  stok:88, unit:'kg' },
  { name:'Susu UHT',   emoji:'🥛', harga:18000, baseHarga:18000, kalori:61,   protein:3.2,  karbo:4.8, lemak:3.3,  stok:78, unit:'L' },
];

// Real food images from Wikimedia Commons / public domain
const menuTemplates = [
  {
    name: 'Nasi Ayam Sayur',
    emoji: '🍱',
    bahan: ['Beras', 'Ayam', 'Bayam', 'Wortel'],
    color: '#22c55e',
    tags: ['protein tinggi', 'menu utama'],
    images: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/1/10/Nasi_kotak.jpg/480px-Nasi_kotak.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ef/Nasi_Bungkus.jpg/480px-Nasi_Bungkus.jpg',
    ]
  },
  {
    name: 'Nasi Tempe Tahu',
    emoji: '🥘',
    bahan: ['Beras', 'Tempe', 'Tahu', 'Kangkung'],
    color: '#14b8a6',
    tags: ['hemat', 'nabati'],
    images: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b0/Tempe_mendoan.JPG/480px-Tempe_mendoan.JPG',
      'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Tempeh-edit.jpg/480px-Tempeh-edit.jpg',
    ]
  },
  {
    name: 'Nasi Ikan Sayur',
    emoji: '🐟',
    bahan: ['Beras', 'Ikan Laut', 'Bayam', 'Pisang'],
    color: '#3b82f6',
    tags: ['protein laut', 'segar'],
    images: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/4/44/Ikan_goreng.jpg/480px-Ikan_goreng.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6d/Ikan_Bakar.jpg/480px-Ikan_Bakar.jpg',
    ]
  },
  {
    name: 'Nasi Telur Tempe',
    emoji: '🥚',
    bahan: ['Beras', 'Telur Ayam', 'Tempe', 'Kangkung'],
    color: '#f59e0b',
    tags: ['seimbang', 'favorit anak'],
    images: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b9/Above_Egg_and_rice.jpg/480px-Above_Egg_and_rice.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/thumb/2/21/Solid_white.svg/480px-Solid_white.svg.png',
    ]
  },
  {
    name: 'Nasi Tahu Bayam',
    emoji: '🥬',
    bahan: ['Beras', 'Tahu', 'Bayam', 'Pepaya'],
    color: '#10b981',
    tags: ['hemat', 'serat tinggi'],
    images: []
  },
  {
    name: 'Nasi Tempe Wortel',
    emoji: '🥕',
    bahan: ['Beras', 'Tempe', 'Wortel', 'Pepaya'],
    color: '#f97316',
    tags: ['lokal', 'warna cerah'],
    images: []
  },
  {
    name: 'Nasi Telur Bayam',
    emoji: '🌿',
    bahan: ['Beras', 'Telur Ayam', 'Bayam', 'Susu UHT'],
    color: '#06b6d4',
    tags: ['protein tinggi', 'kalsium'],
    images: []
  },
  {
    name: 'Nasi Ayam Kangkung',
    emoji: '🍗',
    bahan: ['Beras', 'Ayam', 'Kangkung', 'Wortel'],
    color: '#84cc16',
    tags: ['menu utama', 'popular'],
    images: []
  },
  {
    name: 'Nasi Ikan Wortel',
    emoji: '🐟',
    bahan: ['Beras', 'Ikan Laut', 'Wortel', 'Bayam'],
    color: '#0ea5e9',
    tags: ['omega', 'sayur segar'],
    images: []
  },
  {
    name: 'Nasi Tahu Kangkung',
    emoji: '⬜',
    bahan: ['Beras', 'Tahu', 'Kangkung', 'Pisang'],
    color: '#22c55e',
    tags: ['hemat', 'ringan'],
    images: []
  },
  {
    name: 'Nasi Ayam Tempe',
    emoji: '🍛',
    bahan: ['Beras', 'Ayam', 'Tempe', 'Bayam'],
    color: '#14b8a6',
    tags: ['protein tinggi', 'seimbang'],
    images: []
  },
  {
    name: 'Nasi Ikan Pepaya',
    emoji: '🍽️',
    bahan: ['Beras', 'Ikan Laut', 'Pepaya', 'Kangkung'],
    color: '#8b5cf6',
    tags: ['segar', 'buah'],
    images: []
  },
  {
    name: 'Bubur Beras Telur',
    emoji: '🥣',
    bahan: ['Beras', 'Telur Ayam', 'Bayam', 'Susu UHT'],
    color: '#f59e0b',
    tags: ['lembut', 'anak kecil'],
    images: []
  },
  {
    name: 'Nasi Tempe Bayam',
    emoji: '🍃',
    bahan: ['Beras', 'Tempe', 'Bayam', 'Wortel'],
    color: '#16a34a',
    tags: ['lokal', 'serat tinggi'],
    images: []
  },
];


const provinsiData = [
  { name:'Aceh',              lat:4.70,  lng:96.75,  penerima:480000,  sppg:156, targetSppg:200,  status:'normal',  keracunan:0 },
  { name:'Sumatera Utara',    lat:2.10,  lng:99.50,  penerima:920000,  sppg:298, targetSppg:350,  status:'optimal', keracunan:12 },
  { name:'Sumatera Barat',    lat:-0.70, lng:100.40, penerima:380000,  sppg:124, targetSppg:160,  status:'normal',  keracunan:5 },
  { name:'Riau',              lat:0.50,  lng:101.40, penerima:420000,  sppg:138, targetSppg:180,  status:'waspada', keracunan:18 },
  { name:'Jambi',             lat:-1.60, lng:103.60, penerima:280000,  sppg:92,  targetSppg:130,  status:'normal',  keracunan:3 },
  { name:'Sumatera Selatan',  lat:-3.30, lng:104.00, penerima:560000,  sppg:182, targetSppg:220,  status:'normal',  keracunan:7 },
  { name:'Bengkulu',          lat:-3.80, lng:102.30, penerima:175000,  sppg:58,  targetSppg:90,   status:'waspada', keracunan:4 },
  { name:'Lampung',           lat:-4.60, lng:105.30, penerima:620000,  sppg:201, targetSppg:250,  status:'optimal', keracunan:8 },
  { name:'Kep. Bangka Belitung', lat:-2.70, lng:106.10, penerima:110000, sppg:36, targetSppg:55, status:'normal',  keracunan:0 },
  { name:'Kepulauan Riau',    lat:3.90,  lng:108.10, penerima:165000,  sppg:54,  targetSppg:80,   status:'normal',  keracunan:2 },
  { name:'DKI Jakarta',       lat:-6.20, lng:106.80, penerima:1240000, sppg:401, targetSppg:450,  status:'optimal', keracunan:45 },
  { name:'Jawa Barat',        lat:-6.90, lng:107.60, penerima:2800000, sppg:890, targetSppg:1000, status:'waspada', keracunan:1333 },
  { name:'Jawa Tengah',       lat:-7.10, lng:110.40, penerima:2200000, sppg:712, targetSppg:800,  status:'optimal', keracunan:120 },
  { name:'DI Yogyakarta',     lat:-7.80, lng:110.40, penerima:320000,  sppg:104, targetSppg:120,  status:'optimal', keracunan:10 },
  { name:'Jawa Timur',        lat:-7.50, lng:112.20, penerima:2600000, sppg:840, targetSppg:900,  status:'optimal', keracunan:95 },
  { name:'Banten',            lat:-6.40, lng:106.10, penerima:2900000, sppg:1084,targetSppg:1172, status:'optimal', keracunan:22 },
  { name:'Bali',              lat:-8.30, lng:115.10, penerima:380000,  sppg:124, targetSppg:150,  status:'optimal', keracunan:5 },
  { name:'NTB',               lat:-8.70, lng:117.40, penerima:420000,  sppg:138, targetSppg:170,  status:'normal',  keracunan:8 },
  { name:'NTT',               lat:-8.70, lng:121.10, penerima:480000,  sppg:158, targetSppg:200,  status:'waspada', keracunan:15 },
  { name:'Kalimantan Barat',  lat:0.00,  lng:109.30, penerima:410000,  sppg:134, targetSppg:170,  status:'normal',  keracunan:6 },
  { name:'Kalimantan Tengah', lat:-1.70, lng:113.90, penerima:280000,  sppg:92,  targetSppg:130,  status:'normal',  keracunan:4 },
  { name:'Kalimantan Selatan',lat:-3.10, lng:115.30, penerima:350000,  sppg:114, targetSppg:150,  status:'normal',  keracunan:5 },
  { name:'Kalimantan Timur',  lat:0.50,  lng:116.40, penerima:480000,  sppg:156, targetSppg:200,  status:'optimal', keracunan:3 },
  { name:'Kalimantan Utara',  lat:3.10,  lng:117.10, penerima:98000,   sppg:32,  targetSppg:55,   status:'waspada', keracunan:2 },
  { name:'Sulawesi Utara',    lat:1.50,  lng:124.80, penerima:215000,  sppg:70,  targetSppg:100,  status:'normal',  keracunan:8 },
  { name:'Sulawesi Tengah',   lat:-1.40, lng:121.40, penerima:310000,  sppg:101, targetSppg:140,  status:'waspada', keracunan:12 },
  { name:'Sulawesi Selatan',  lat:-3.70, lng:120.00, penerima:720000,  sppg:234, targetSppg:280,  status:'optimal', keracunan:25 },
  { name:'Sulawesi Tenggara', lat:-4.10, lng:122.50, penerima:280000,  sppg:92,  targetSppg:130,  status:'normal',  keracunan:6 },
  { name:'Gorontalo',         lat:0.70,  lng:122.40, penerima:110000,  sppg:36,  targetSppg:60,   status:'normal',  keracunan:3 },
  { name:'Sulawesi Barat',    lat:-2.80, lng:119.20, penerima:145000,  sppg:48,  targetSppg:75,   status:'waspada', keracunan:5 },
  { name:'Maluku',            lat:-3.20, lng:130.10, penerima:180000,  sppg:59,  targetSppg:100,  status:'normal',  keracunan:4 },
  { name:'Maluku Utara',      lat:1.60,  lng:127.80, penerima:120000,  sppg:39,  targetSppg:70,   status:'waspada', keracunan:5 },
  { name:'Papua Barat',       lat:-1.30, lng:133.20, penerima:85000,   sppg:28,  targetSppg:60,   status:'krisis',  keracunan:18 },
  { name:'Papua',             lat:-5.00, lng:141.10, penerima:190000,  sppg:62,  targetSppg:120,  status:'krisis',  keracunan:22 },
  { name:'Papua Selatan',     lat:-7.00, lng:138.00, penerima:55000,   sppg:18,  targetSppg:40,   status:'krisis',  keracunan:10 },
  { name:'Papua Pegunungan',  lat:-4.20, lng:138.50, penerima:48000,   sppg:16,  targetSppg:45,   status:'krisis',  keracunan:8 },
  { name:'Papua Tengah',      lat:-3.50, lng:135.50, penerima:62000,   sppg:20,  targetSppg:50,   status:'krisis',  keracunan:12 },
  { name:'Papua Barat Daya',  lat:-1.50, lng:131.20, penerima:42000,   sppg:14,  targetSppg:35,   status:'krisis',  keracunan:7 },
];
