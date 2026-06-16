/* ═══════════════════════════════════════════════════════
   CURRENCY.JS — Exchange Rates & Currency Data
   Uses open.er-api.com (free, no key needed, ~150 currencies)
═══════════════════════════════════════════════════════ */

'use strict';

// ── Currency data: code → { name, symbol, flag } ──
const CURRENCIES = {
  AED: { name: 'UAE Dirham',            symbol: 'د.إ', flag: '🇦🇪' },
  AFN: { name: 'Afghan Afghani',         symbol: '؋',   flag: '🇦🇫' },
  ALL: { name: 'Albanian Lek',           symbol: 'L',   flag: '🇦🇱' },
  AMD: { name: 'Armenian Dram',          symbol: '֏',   flag: '🇦🇲' },
  ANG: { name: 'Netherlands Antillean Guilder', symbol: 'ƒ', flag: '🇨🇼' },
  AOA: { name: 'Angolan Kwanza',         symbol: 'Kz',  flag: '🇦🇴' },
  ARS: { name: 'Argentine Peso',         symbol: '$',   flag: '🇦🇷' },
  AUD: { name: 'Australian Dollar',      symbol: 'A$',  flag: '🇦🇺' },
  AWG: { name: 'Aruban Florin',          symbol: 'ƒ',   flag: '🇦🇼' },
  AZN: { name: 'Azerbaijani Manat',      symbol: '₼',   flag: '🇦🇿' },
  BAM: { name: 'Bosnia-Herzegovina Mark', symbol: 'KM',  flag: '🇧🇦' },
  BBD: { name: 'Barbadian Dollar',       symbol: 'Bds$',flag: '🇧🇧' },
  BDT: { name: 'Bangladeshi Taka',       symbol: '৳',   flag: '🇧🇩' },
  BGN: { name: 'Bulgarian Lev',          symbol: 'лв',  flag: '🇧🇬' },
  BHD: { name: 'Bahraini Dinar',         symbol: '.د.ب',flag: '🇧🇭' },
  BMD: { name: 'Bermudian Dollar',       symbol: '$',   flag: '🇧🇲' },
  BND: { name: 'Brunei Dollar',          symbol: 'B$',  flag: '🇧🇳' },
  BOB: { name: 'Bolivian Boliviano',     symbol: 'Bs.',  flag: '🇧🇴' },
  BRL: { name: 'Brazilian Real',         symbol: 'R$',  flag: '🇧🇷' },
  BSD: { name: 'Bahamian Dollar',        symbol: 'B$',  flag: '🇧🇸' },
  BTN: { name: 'Bhutanese Ngultrum',     symbol: 'Nu',  flag: '🇧🇹' },
  BWP: { name: 'Botswana Pula',          symbol: 'P',   flag: '🇧🇼' },
  BYN: { name: 'Belarusian Ruble',       symbol: 'Br',  flag: '🇧🇾' },
  BZD: { name: 'Belize Dollar',          symbol: 'BZ$', flag: '🇧🇿' },
  CAD: { name: 'Canadian Dollar',        symbol: 'C$',  flag: '🇨🇦' },
  CHF: { name: 'Swiss Franc',            symbol: 'Fr',  flag: '🇨🇭' },
  CLP: { name: 'Chilean Peso',           symbol: '$',   flag: '🇨🇱' },
  CNY: { name: 'Chinese Yuan',           symbol: '¥',   flag: '🇨🇳' },
  COP: { name: 'Colombian Peso',         symbol: '$',   flag: '🇨🇴' },
  CRC: { name: 'Costa Rican Colón',      symbol: '₡',   flag: '🇨🇷' },
  CUP: { name: 'Cuban Peso',             symbol: '$',   flag: '🇨🇺' },
  CVE: { name: 'Cape Verdean Escudo',    symbol: '$',   flag: '🇨🇻' },
  CZK: { name: 'Czech Koruna',           symbol: 'Kč',  flag: '🇨🇿' },
  DJF: { name: 'Djiboutian Franc',       symbol: 'Fdj', flag: '🇩🇯' },
  DKK: { name: 'Danish Krone',           symbol: 'kr',  flag: '🇩🇰' },
  DOP: { name: 'Dominican Peso',         symbol: 'RD$', flag: '🇩🇴' },
  DZD: { name: 'Algerian Dinar',         symbol: 'دج',  flag: '🇩🇿' },
  EGP: { name: 'Egyptian Pound',         symbol: 'E£',  flag: '🇪🇬' },
  ERN: { name: 'Eritrean Nakfa',         symbol: 'Nfk', flag: '🇪🇷' },
  ETB: { name: 'Ethiopian Birr',         symbol: 'Br',  flag: '🇪🇹' },
  EUR: { name: 'Euro',                   symbol: '€',   flag: '🇪🇺' },
  FJD: { name: 'Fijian Dollar',          symbol: 'FJ$', flag: '🇫🇯' },
  GBP: { name: 'British Pound',          symbol: '£',   flag: '🇬🇧' },
  GEL: { name: 'Georgian Lari',          symbol: '₾',   flag: '🇬🇪' },
  GHS: { name: 'Ghanaian Cedi',          symbol: 'GH₵', flag: '🇬🇭' },
  GMD: { name: 'Gambian Dalasi',         symbol: 'D',   flag: '🇬🇲' },
  GTQ: { name: 'Guatemalan Quetzal',     symbol: 'Q',   flag: '🇬🇹' },
  GYD: { name: 'Guyanese Dollar',        symbol: 'G$',  flag: '🇬🇾' },
  HKD: { name: 'Hong Kong Dollar',       symbol: 'HK$', flag: '🇭🇰' },
  HNL: { name: 'Honduran Lempira',       symbol: 'L',   flag: '🇭🇳' },
  HRK: { name: 'Croatian Kuna',          symbol: 'kn',  flag: '🇭🇷' },
  HTG: { name: 'Haitian Gourde',         symbol: 'G',   flag: '🇭🇹' },
  HUF: { name: 'Hungarian Forint',       symbol: 'Ft',  flag: '🇭🇺' },
  IDR: { name: 'Indonesian Rupiah',      symbol: 'Rp',  flag: '🇮🇩' },
  ILS: { name: 'Israeli New Shekel',     symbol: '₪',   flag: '🇮🇱' },
  INR: { name: 'Indian Rupee',           symbol: '₹',   flag: '🇮🇳' },
  IQD: { name: 'Iraqi Dinar',            symbol: 'ع.د', flag: '🇮🇶' },
  IRR: { name: 'Iranian Rial',           symbol: '﷼',   flag: '🇮🇷' },
  ISK: { name: 'Icelandic Króna',        symbol: 'kr',  flag: '🇮🇸' },
  JMD: { name: 'Jamaican Dollar',        symbol: 'J$',  flag: '🇯🇲' },
  JOD: { name: 'Jordanian Dinar',        symbol: 'JD',  flag: '🇯🇴' },
  JPY: { name: 'Japanese Yen',           symbol: '¥',   flag: '🇯🇵' },
  KES: { name: 'Kenyan Shilling',        symbol: 'KSh', flag: '🇰🇪' },
  KGS: { name: 'Kyrgyzstani Som',        symbol: 'лв',  flag: '🇰🇬' },
  KHR: { name: 'Cambodian Riel',         symbol: '៛',   flag: '🇰🇭' },
  KRW: { name: 'South Korean Won',       symbol: '₩',   flag: '🇰🇷' },
  KWD: { name: 'Kuwaiti Dinar',          symbol: 'KD',  flag: '🇰🇼' },
  KZT: { name: 'Kazakhstani Tenge',      symbol: '₸',   flag: '🇰🇿' },
  LAK: { name: 'Lao Kip',               symbol: '₭',   flag: '🇱🇦' },
  LBP: { name: 'Lebanese Pound',         symbol: 'L£',  flag: '🇱🇧' },
  LKR: { name: 'Sri Lankan Rupee',       symbol: '₨',   flag: '🇱🇰' },
  LYD: { name: 'Libyan Dinar',           symbol: 'LD',  flag: '🇱🇾' },
  MAD: { name: 'Moroccan Dirham',        symbol: 'MAD', flag: '🇲🇦' },
  MDL: { name: 'Moldovan Leu',           symbol: 'L',   flag: '🇲🇩' },
  MKD: { name: 'Macedonian Denar',       symbol: 'ден', flag: '🇲🇰' },
  MMK: { name: 'Myanmar Kyat',           symbol: 'K',   flag: '🇲🇲' },
  MNT: { name: 'Mongolian Tugrik',       symbol: '₮',   flag: '🇲🇳' },
  MOP: { name: 'Macanese Pataca',        symbol: 'P',   flag: '🇲🇴' },
  MUR: { name: 'Mauritian Rupee',        symbol: '₨',   flag: '🇲🇺' },
  MVR: { name: 'Maldivian Rufiyaa',      symbol: 'Rf',  flag: '🇲🇻' },
  MWK: { name: 'Malawian Kwacha',        symbol: 'MK',  flag: '🇲🇼' },
  MXN: { name: 'Mexican Peso',           symbol: '$',   flag: '🇲🇽' },
  MYR: { name: 'Malaysian Ringgit',      symbol: 'RM',  flag: '🇲🇾' },
  MZN: { name: 'Mozambican Metical',     symbol: 'MT',  flag: '🇲🇿' },
  NAD: { name: 'Namibian Dollar',        symbol: 'N$',  flag: '🇳🇦' },
  NGN: { name: 'Nigerian Naira',         symbol: '₦',   flag: '🇳🇬' },
  NIO: { name: 'Nicaraguan Córdoba',     symbol: 'C$',  flag: '🇳🇮' },
  NOK: { name: 'Norwegian Krone',        symbol: 'kr',  flag: '🇳🇴' },
  NPR: { name: 'Nepalese Rupee',         symbol: '₨',   flag: '🇳🇵' },
  NZD: { name: 'New Zealand Dollar',     symbol: 'NZ$', flag: '🇳🇿' },
  OMR: { name: 'Omani Rial',             symbol: '﷼',   flag: '🇴🇲' },
  PAB: { name: 'Panamanian Balboa',      symbol: 'B/.',  flag: '🇵🇦' },
  PEN: { name: 'Peruvian Sol',           symbol: 'S/.',  flag: '🇵🇪' },
  PGK: { name: 'Papua New Guinean Kina', symbol: 'K',   flag: '🇵🇬' },
  PHP: { name: 'Philippine Peso',        symbol: '₱',   flag: '🇵🇭' },
  PKR: { name: 'Pakistani Rupee',        symbol: '₨',   flag: '🇵🇰' },
  PLN: { name: 'Polish Zloty',           symbol: 'zł',  flag: '🇵🇱' },
  PYG: { name: 'Paraguayan Guarani',     symbol: '₲',   flag: '🇵🇾' },
  QAR: { name: 'Qatari Riyal',           symbol: '﷼',   flag: '🇶🇦' },
  RON: { name: 'Romanian Leu',           symbol: 'lei', flag: '🇷🇴' },
  RSD: { name: 'Serbian Dinar',          symbol: 'din', flag: '🇷🇸' },
  RUB: { name: 'Russian Ruble',          symbol: '₽',   flag: '🇷🇺' },
  SAR: { name: 'Saudi Riyal',            symbol: '﷼',   flag: '🇸🇦' },
  SCR: { name: 'Seychellois Rupee',      symbol: '₨',   flag: '🇸🇨' },
  SDG: { name: 'Sudanese Pound',         symbol: '£',   flag: '🇸🇩' },
  SEK: { name: 'Swedish Krona',          symbol: 'kr',  flag: '🇸🇪' },
  SGD: { name: 'Singapore Dollar',       symbol: 'S$',  flag: '🇸🇬' },
  SLL: { name: 'Sierra Leonean Leone',   symbol: 'Le',  flag: '🇸🇱' },
  SOS: { name: 'Somali Shilling',        symbol: 'Sh',  flag: '🇸🇴' },
  SRD: { name: 'Surinamese Dollar',      symbol: '$',   flag: '🇸🇷' },
  STN: { name: 'São Tomé Dobra',         symbol: 'Db',  flag: '🇸🇹' },
  SVC: { name: 'Salvadoran Colón',       symbol: '₡',   flag: '🇸🇻' },
  SYP: { name: 'Syrian Pound',           symbol: '£',   flag: '🇸🇾' },
  SZL: { name: 'Swazi Lilangeni',        symbol: 'L',   flag: '🇸🇿' },
  THB: { name: 'Thai Baht',              symbol: '฿',   flag: '🇹🇭' },
  TJS: { name: 'Tajikistani Somoni',     symbol: 'SM',  flag: '🇹🇯' },
  TMT: { name: 'Turkmenistani Manat',    symbol: 'T',   flag: '🇹🇲' },
  TND: { name: 'Tunisian Dinar',         symbol: 'DT',  flag: '🇹🇳' },
  TRY: { name: 'Turkish Lira',           symbol: '₺',   flag: '🇹🇷' },
  TTD: { name: 'Trinidad & Tobago Dollar', symbol: 'TT$', flag: '🇹🇹' },
  TWD: { name: 'New Taiwan Dollar',      symbol: 'NT$', flag: '🇹🇼' },
  TZS: { name: 'Tanzanian Shilling',     symbol: 'Sh',  flag: '🇹🇿' },
  UAH: { name: 'Ukrainian Hryvnia',      symbol: '₴',   flag: '🇺🇦' },
  UGX: { name: 'Ugandan Shilling',       symbol: 'Sh',  flag: '🇺🇬' },
  USD: { name: 'US Dollar',              symbol: '$',   flag: '🇺🇸' },
  UYU: { name: 'Uruguayan Peso',         symbol: '$U',  flag: '🇺🇾' },
  UZS: { name: 'Uzbekistani Som',        symbol: 'лв',  flag: '🇺🇿' },
  VES: { name: 'Venezuelan Bolívar',     symbol: 'Bs.S',flag: '🇻🇪' },
  VND: { name: 'Vietnamese Dong',        symbol: '₫',   flag: '🇻🇳' },
  VUV: { name: 'Vanuatu Vatu',           symbol: 'VT',  flag: '🇻🇺' },
  WST: { name: 'Samoan Tala',            symbol: 'T',   flag: '🇼🇸' },
  XAF: { name: 'Central African CFA',   symbol: 'Fr',  flag: '🌍' },
  XCD: { name: 'East Caribbean Dollar', symbol: '$',   flag: '🌎' },
  XOF: { name: 'West African CFA',      symbol: 'Fr',  flag: '🌍' },
  XPF: { name: 'CFP Franc',             symbol: 'Fr',  flag: '🌏' },
  YER: { name: 'Yemeni Rial',           symbol: '﷼',   flag: '🇾🇪' },
  ZAR: { name: 'South African Rand',    symbol: 'R',   flag: '🇿🇦' },
  ZMW: { name: 'Zambian Kwacha',        symbol: 'ZK',  flag: '🇿🇲' },
  ZWL: { name: 'Zimbabwean Dollar',     symbol: 'Z$',  flag: '🇿🇼' },
};

// ── State ──
let exchangeRates    = {};         // USD-based rates from API
let ratesBaseCurrency = 'USD';     // base of cached rates
let ratesLastFetched = 0;          // timestamp
const RATES_TTL_MS   = 60 * 60 * 1000; // 1 hour cache

// ── Fetch rates from open.er-api.com ──
async function fetchExchangeRates(base = 'USD') {
  const cacheKey = `spendly_rates_${base}`;
  const tsKey    = `spendly_rates_ts_${base}`;
  const now      = Date.now();

  // Check cache
  const cachedTs = parseInt(localStorage.getItem(tsKey) || '0', 10);
  if (now - cachedTs < RATES_TTL_MS) {
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      try {
        exchangeRates    = JSON.parse(cached);
        ratesBaseCurrency = base;
        ratesLastFetched = cachedTs;
        return { success: true, cached: true };
      } catch {}
    }
  }

  try {
    const resp = await fetch(`https://open.er-api.com/v6/latest/${base}`);
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const data = await resp.json();
    if (data.result !== 'success') throw new Error('API error: ' + data['error-type']);

    exchangeRates    = data.rates;
    ratesBaseCurrency = base;
    ratesLastFetched  = now;

    localStorage.setItem(cacheKey, JSON.stringify(exchangeRates));
    localStorage.setItem(tsKey, now.toString());

    return { success: true, cached: false };
  } catch (err) {
    console.warn('[Currency] Fetch failed, using cache or fallback:', err.message);
    // Try any cached data as fallback
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      try {
        exchangeRates    = JSON.parse(cached);
        ratesBaseCurrency = base;
        return { success: true, cached: true, stale: true };
      } catch {}
    }
    return { success: false, error: err.message };
  }
}

// ── Convert amount between currencies ──
function convertAmount(amount, fromCurrency, toCurrency) {
  if (!amount || isNaN(amount)) return 0;
  if (fromCurrency === toCurrency) return parseFloat(amount);
  if (!exchangeRates || Object.keys(exchangeRates).length === 0) return parseFloat(amount);

  const from = fromCurrency.toUpperCase();
  const to   = toCurrency.toUpperCase();
  const base = ratesBaseCurrency.toUpperCase();

  let amountInBase;
  if (from === base) {
    amountInBase = parseFloat(amount);
  } else if (exchangeRates[from]) {
    amountInBase = parseFloat(amount) / exchangeRates[from];
  } else {
    return parseFloat(amount); // Can't convert, return as-is
  }

  if (to === base) return amountInBase;
  if (!exchangeRates[to]) return amountInBase;
  return amountInBase * exchangeRates[to];
}

// ── Get currency symbol ──
function getCurrencySymbol(code) {
  return CURRENCIES[code]?.symbol || code;
}

// ── Get currency flag ──
function getCurrencyFlag(code) {
  return CURRENCIES[code]?.flag || '🌐';
}

// ── Get currency name ──
function getCurrencyName(code) {
  return CURRENCIES[code]?.name || code;
}

// ── Format amount with currency symbol ──
function formatAmount(amount, currencyCode, decimals = 2) {
  const num = parseFloat(amount);
  if (isNaN(num)) return `${getCurrencySymbol(currencyCode)}0.00`;
  const sym = getCurrencySymbol(currencyCode);
  // Some currencies don't use decimals
  const noDecimalCurrencies = ['JPY','KRW','VND','IDR','HUF','CLP','PYG','UGX','RWF','BIF','GNF','MGA','XAF','XOF','XPF'];
  const d = noDecimalCurrencies.includes(currencyCode) ? 0 : decimals;
  return `${sym}${num.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })}`;
}

// ── Sorted currency list for dropdowns ──
function getCurrencyList() {
  return Object.entries(CURRENCIES)
    .sort((a, b) => a[1].name.localeCompare(b[1].name))
    .map(([code, info]) => ({ code, ...info }));
}

// ── Get last updated string ──
function getRatesLastUpdatedText() {
  if (!ratesLastFetched) return 'Not yet fetched';
  const diff = Date.now() - ratesLastFetched;
  const mins = Math.floor(diff / 60000);
  if (mins < 1)  return 'Just now';
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24)  return `${hrs} hr ago`;
  return `${Math.floor(hrs / 24)} day(s) ago`;
}
