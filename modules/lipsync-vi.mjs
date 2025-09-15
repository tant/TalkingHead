/**
* @class Vietnamese lip-sync processor
* @author Claude Code (Anthropic)
*/

import { extendedVietnameseDictionary } from './vietnamese-dictionary-extended.mjs';

class LipsyncVi {

  /**
  * @constructor
  * @param {string} dialect Vietnamese dialect: 'northern' (default), 'southern', or 'central'
  */
  constructor(dialect = 'northern') {
    this.dialect = dialect;

    // Initialize phoneme mappings based on dialect
    this.initializePhonemeMapping();
    this.initializeDialectMappings();

    // Vietnamese consonant clusters and digraphs
    this.consonantClusters = {
      'ch': 'CH',   // voiceless postalveolar affricate
      'gh': 'kk',   // velar fricative (before i, e)
      'gi': 'kk',   // palatalized g
      'kh': 'kk',   // aspirated k
      'ng': 'nn',   // velar nasal
      'ngh': 'nn',  // velar nasal before i
      'nh': 'nn',   // palatal nasal
      'ph': 'FF',   // aspirated p (sounds like f)
      'qu': 'kk',   // kw sound
      'th': 'TH',   // aspirated t
      'tr': 'RR'    // retroflex or post-alveolar
    };

    // Vietnamese vowel clusters (diphthongs and triphthongs)
    // Each maps to a sequence of visemes with relative durations
    this.vowelClusters = {
      'ai': [{ viseme: 'aa', duration: 0.6 }, { viseme: 'I', duration: 0.4 }],
      'ao': [{ viseme: 'aa', duration: 0.6 }, { viseme: 'O', duration: 0.4 }],
      'au': [{ viseme: 'aa', duration: 0.6 }, { viseme: 'U', duration: 0.4 }],
      'âu': [{ viseme: 'aa', duration: 0.6 }, { viseme: 'U', duration: 0.4 }],
      'ay': [{ viseme: 'aa', duration: 0.6 }, { viseme: 'I', duration: 0.4 }],
      'ây': [{ viseme: 'aa', duration: 0.6 }, { viseme: 'I', duration: 0.4 }],
      'eo': [{ viseme: 'E', duration: 0.6 }, { viseme: 'O', duration: 0.4 }],
      'êu': [{ viseme: 'E', duration: 0.6 }, { viseme: 'U', duration: 0.4 }],
      'ia': [{ viseme: 'I', duration: 0.4 }, { viseme: 'aa', duration: 0.6 }],
      'iu': [{ viseme: 'I', duration: 0.5 }, { viseme: 'U', duration: 0.5 }],
      'oa': [{ viseme: 'O', duration: 0.4 }, { viseme: 'aa', duration: 0.6 }],
      'oe': [{ viseme: 'O', duration: 0.5 }, { viseme: 'E', duration: 0.5 }],
      'oi': [{ viseme: 'O', duration: 0.6 }, { viseme: 'I', duration: 0.4 }],
      'ôi': [{ viseme: 'O', duration: 0.6 }, { viseme: 'I', duration: 0.4 }],
      'ơi': [{ viseme: 'O', duration: 0.6 }, { viseme: 'I', duration: 0.4 }],
      'ua': [{ viseme: 'U', duration: 0.4 }, { viseme: 'aa', duration: 0.6 }],
      'ui': [{ viseme: 'U', duration: 0.6 }, { viseme: 'I', duration: 0.4 }],
      'uo': [{ viseme: 'U', duration: 0.5 }, { viseme: 'O', duration: 0.5 }],
      'uy': [{ viseme: 'U', duration: 0.6 }, { viseme: 'I', duration: 0.4 }],
      'ưa': [{ viseme: 'U', duration: 0.4 }, { viseme: 'aa', duration: 0.6 }],
      'ưi': [{ viseme: 'U', duration: 0.6 }, { viseme: 'I', duration: 0.4 }],
      'ươ': [{ viseme: 'U', duration: 0.5 }, { viseme: 'O', duration: 0.5 }],
      'uô': [{ viseme: 'U', duration: 0.5 }, { viseme: 'O', duration: 0.5 }],
      // Triphthongs
      'uôi': [{ viseme: 'U', duration: 0.3 }, { viseme: 'O', duration: 0.4 }, { viseme: 'I', duration: 0.3 }],
      'ươi': [{ viseme: 'U', duration: 0.3 }, { viseme: 'O', duration: 0.4 }, { viseme: 'I', duration: 0.3 }],
      'ưới': [{ viseme: 'U', duration: 0.3 }, { viseme: 'O', duration: 0.4 }, { viseme: 'I', duration: 0.3 }],
      'iêu': [{ viseme: 'I', duration: 0.3 }, { viseme: 'E', duration: 0.4 }, { viseme: 'U', duration: 0.3 }]
    };

    // Vietnamese tone duration modifiers
    // Tones affect vowel length and quality
    this.toneDurations = {
      'ngang': 1.0,    // level tone (no mark) - baseline
      'huyền': 1.2,    // falling tone (grave accent) - longer
      'sắc': 0.8,      // rising tone (acute accent) - shorter and tense
      'hỏi': 1.1,      // falling-rising tone (hook) - medium length
      'ngã': 0.9,      // rising broken tone (tilde) - creaky, shorter
      'nặng': 0.7      // falling broken tone (dot below) - shortest, creaky
    };

    // Vietnamese numbers to words
    this.numbers = [
      'không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu',
      'bảy', 'tám', 'chín', 'mười', 'mười một', 'mười hai',
      'mười ba', 'mười bốn', 'mười lăm', 'mười sáu',
      'mười bảy', 'mười tám', 'mười chín'
    ];

    // Vietnamese symbols to words
    this.symbols = {
      '%': 'phần trăm',
      '€': 'euro',
      '$': 'đô la',
      '&': 'và',
      '+': 'cộng',
      '=': 'bằng',
      '@': 'a còng',
      '#': 'thăng'
    };
    this.symbolsReg = /[%€$&\+=@#]/g;

    // Common Vietnamese words with phonetic accuracy
    // Expanded dictionary for improved lip-sync accuracy
    this.dictionary = {
      // Numbers (0-20)
      'không': [{ viseme: 'kk', duration: 0.8 }, { viseme: 'O', duration: 1.0 }, { viseme: 'nn', duration: 0.8 }, { viseme: 'kk', duration: 0.6 }],
      'một': [{ viseme: 'PP', duration: 1.0 }, { viseme: 'O', duration: 1.0 }, { viseme: 'DD', duration: 0.8 }],
      'hai': [{ viseme: 'kk', duration: 0.8 }, { viseme: 'aa', duration: 1.0 }, { viseme: 'I', duration: 0.8 }],
      'ba': [{ viseme: 'PP', duration: 0.8 }, { viseme: 'aa', duration: 1.2 }],
      'bốn': [{ viseme: 'PP', duration: 0.8 }, { viseme: 'O', duration: 1.0 }, { viseme: 'nn', duration: 0.8 }],
      'năm': [{ viseme: 'nn', duration: 0.8 }, { viseme: 'aa', duration: 1.0 }, { viseme: 'PP', duration: 0.8 }],
      'sáu': [{ viseme: 'SS', duration: 0.8 }, { viseme: 'aa', duration: 1.0 }, { viseme: 'U', duration: 0.8 }],
      'bảy': [{ viseme: 'PP', duration: 0.8 }, { viseme: 'aa', duration: 1.0 }, { viseme: 'I', duration: 0.8 }],
      'tám': [{ viseme: 'DD', duration: 0.8 }, { viseme: 'aa', duration: 1.0 }, { viseme: 'PP', duration: 0.8 }],
      'chín': [{ viseme: 'CH', duration: 0.8 }, { viseme: 'I', duration: 1.0 }, { viseme: 'nn', duration: 0.8 }],
      'mười': [{ viseme: 'PP', duration: 0.8 }, { viseme: 'U', duration: 0.8 }, { viseme: 'O', duration: 0.8 }, { viseme: 'I', duration: 0.8 }],

      // Pronouns
      'tôi': [{ viseme: 'DD', duration: 0.8 }, { viseme: 'O', duration: 1.2 }, { viseme: 'I', duration: 0.8 }],
      'bạn': [{ viseme: 'PP', duration: 0.8 }, { viseme: 'aa', duration: 1.0 }, { viseme: 'nn', duration: 0.8 }],
      'anh': [{ viseme: 'aa', duration: 1.0 }, { viseme: 'nn', duration: 0.8 }],
      'chị': [{ viseme: 'CH', duration: 0.8 }, { viseme: 'I', duration: 1.2 }],
      'em': [{ viseme: 'E', duration: 1.0 }, { viseme: 'PP', duration: 0.8 }],
      'nó': [{ viseme: 'nn', duration: 0.8 }, { viseme: 'O', duration: 1.2 }],
      'họ': [{ viseme: 'kk', duration: 0.8 }, { viseme: 'O', duration: 1.2 }],
      'chúng': [{ viseme: 'CH', duration: 0.8 }, { viseme: 'U', duration: 1.0 }, { viseme: 'nn', duration: 0.8 }, { viseme: 'kk', duration: 0.6 }],

      // Common verbs
      'là': [{ viseme: 'nn', duration: 0.8 }, { viseme: 'aa', duration: 1.2 }],
      'có': [{ viseme: 'kk', duration: 0.8 }, { viseme: 'O', duration: 1.2 }],
      'được': [{ viseme: 'DD', duration: 0.8 }, { viseme: 'U', duration: 0.8 }, { viseme: 'O', duration: 0.8 }, { viseme: 'kk', duration: 0.6 }],
      'làm': [{ viseme: 'nn', duration: 0.8 }, { viseme: 'aa', duration: 1.0 }, { viseme: 'PP', duration: 0.8 }],
      'nói': [{ viseme: 'nn', duration: 0.8 }, { viseme: 'O', duration: 1.0 }, { viseme: 'I', duration: 0.8 }],
      'đi': [{ viseme: 'DD', duration: 0.8 }, { viseme: 'I', duration: 1.2 }],
      'về': [{ viseme: 'FF', duration: 0.8 }, { viseme: 'E', duration: 1.2 }],
      'đến': [{ viseme: 'DD', duration: 0.8 }, { viseme: 'E', duration: 1.0 }, { viseme: 'nn', duration: 0.8 }],
      'biết': [{ viseme: 'PP', duration: 0.8 }, { viseme: 'I', duration: 1.0 }, { viseme: 'E', duration: 0.8 }, { viseme: 'DD', duration: 0.6 }],
      'thấy': [{ viseme: 'TH', duration: 0.8 }, { viseme: 'aa', duration: 1.0 }, { viseme: 'I', duration: 0.8 }],
      'nghe': [{ viseme: 'nn', duration: 0.8 }, { viseme: 'kk', duration: 0.6 }, { viseme: 'E', duration: 1.2 }],
      'ăn': [{ viseme: 'aa', duration: 1.0 }, { viseme: 'nn', duration: 0.8 }],
      'uống': [{ viseme: 'U', duration: 1.0 }, { viseme: 'O', duration: 0.8 }, { viseme: 'nn', duration: 0.8 }, { viseme: 'kk', duration: 0.6 }],
      'ngủ': [{ viseme: 'nn', duration: 0.8 }, { viseme: 'kk', duration: 0.6 }, { viseme: 'U', duration: 1.2 }],
      'mua': [{ viseme: 'PP', duration: 0.8 }, { viseme: 'U', duration: 0.8 }, { viseme: 'aa', duration: 1.0 }],
      'bán': [{ viseme: 'PP', duration: 0.8 }, { viseme: 'aa', duration: 1.0 }, { viseme: 'nn', duration: 0.8 }],

      // Common adjectives
      'tốt': [{ viseme: 'DD', duration: 0.8 }, { viseme: 'O', duration: 1.0 }, { viseme: 'DD', duration: 0.8 }],
      'xấu': [{ viseme: 'SS', duration: 0.8 }, { viseme: 'aa', duration: 1.0 }, { viseme: 'U', duration: 0.8 }],
      'đẹp': [{ viseme: 'DD', duration: 0.8 }, { viseme: 'E', duration: 1.0 }, { viseme: 'PP', duration: 0.8 }],
      'lớn': [{ viseme: 'nn', duration: 0.8 }, { viseme: 'O', duration: 1.0 }, { viseme: 'nn', duration: 0.8 }],
      'nhỏ': [{ viseme: 'nn', duration: 0.8 }, { viseme: 'O', duration: 1.2 }],
      'cao': [{ viseme: 'kk', duration: 0.8 }, { viseme: 'aa', duration: 1.0 }, { viseme: 'O', duration: 0.8 }],
      'thấp': [{ viseme: 'TH', duration: 0.8 }, { viseme: 'aa', duration: 1.0 }, { viseme: 'PP', duration: 0.8 }],
      'nhanh': [{ viseme: 'nn', duration: 0.8 }, { viseme: 'aa', duration: 1.0 }, { viseme: 'nn', duration: 0.8 }],
      'chậm': [{ viseme: 'CH', duration: 0.8 }, { viseme: 'aa', duration: 1.0 }, { viseme: 'PP', duration: 0.8 }],

      // Common nouns
      'người': [{ viseme: 'nn', duration: 0.8 }, { viseme: 'kk', duration: 0.6 }, { viseme: 'U', duration: 0.8 }, { viseme: 'O', duration: 0.8 }, { viseme: 'I', duration: 0.8 }],
      'nhà': [{ viseme: 'nn', duration: 0.8 }, { viseme: 'aa', duration: 1.2 }],
      'xe': [{ viseme: 'SS', duration: 0.8 }, { viseme: 'E', duration: 1.2 }],
      'máy': [{ viseme: 'PP', duration: 0.8 }, { viseme: 'aa', duration: 1.0 }, { viseme: 'I', duration: 0.8 }],
      'nước': [{ viseme: 'nn', duration: 0.8 }, { viseme: 'U', duration: 0.8 }, { viseme: 'O', duration: 0.8 }, { viseme: 'kk', duration: 0.6 }],
      'tiền': [{ viseme: 'DD', duration: 0.8 }, { viseme: 'I', duration: 1.0 }, { viseme: 'E', duration: 0.8 }, { viseme: 'nn', duration: 0.8 }],
      'thời': [{ viseme: 'TH', duration: 0.8 }, { viseme: 'O', duration: 1.0 }, { viseme: 'I', duration: 0.8 }],
      'gian': [{ viseme: 'kk', duration: 0.8 }, { viseme: 'I', duration: 1.0 }, { viseme: 'aa', duration: 0.8 }, { viseme: 'nn', duration: 0.8 }],
      'ngày': [{ viseme: 'nn', duration: 0.8 }, { viseme: 'kk', duration: 0.6 }, { viseme: 'aa', duration: 1.0 }, { viseme: 'I', duration: 0.8 }],
      'năm': [{ viseme: 'nn', duration: 0.8 }, { viseme: 'aa', duration: 1.0 }, { viseme: 'PP', duration: 0.8 }],

      // Common greetings and phrases
      'xin': [{ viseme: 'SS', duration: 0.8 }, { viseme: 'I', duration: 1.0 }, { viseme: 'nn', duration: 0.8 }],
      'chào': [{ viseme: 'CH', duration: 0.8 }, { viseme: 'aa', duration: 1.0 }, { viseme: 'O', duration: 0.8 }],
      'cảm': [{ viseme: 'kk', duration: 0.8 }, { viseme: 'aa', duration: 1.0 }, { viseme: 'PP', duration: 0.8 }],
      'ơn': [{ viseme: 'O', duration: 1.0 }, { viseme: 'nn', duration: 0.8 }],
      'xin': [{ viseme: 'SS', duration: 0.8 }, { viseme: 'I', duration: 1.0 }, { viseme: 'nn', duration: 0.8 }],
      'lỗi': [{ viseme: 'nn', duration: 0.8 }, { viseme: 'O', duration: 1.0 }, { viseme: 'I', duration: 0.8 }],
      'chúc': [{ viseme: 'CH', duration: 0.8 }, { viseme: 'U', duration: 1.0 }, { viseme: 'kk', duration: 0.8 }],
      'mừng': [{ viseme: 'PP', duration: 0.8 }, { viseme: 'U', duration: 1.0 }, { viseme: 'nn', duration: 0.8 }, { viseme: 'kk', duration: 0.6 }],

      // Question words
      'gì': [{ viseme: 'kk', duration: 0.8 }, { viseme: 'I', duration: 1.2 }],
      'ai': [{ viseme: 'aa', duration: 1.0 }, { viseme: 'I', duration: 0.8 }],
      'đâu': [{ viseme: 'DD', duration: 0.8 }, { viseme: 'aa', duration: 1.0 }, { viseme: 'U', duration: 0.8 }],
      'nào': [{ viseme: 'nn', duration: 0.8 }, { viseme: 'aa', duration: 1.0 }, { viseme: 'O', duration: 0.8 }],
      'khi': [{ viseme: 'kk', duration: 0.8 }, { viseme: 'I', duration: 1.2 }],
      'nào': [{ viseme: 'nn', duration: 0.8 }, { viseme: 'aa', duration: 1.0 }, { viseme: 'O', duration: 0.8 }],
      'sao': [{ viseme: 'SS', duration: 0.8 }, { viseme: 'aa', duration: 1.0 }, { viseme: 'O', duration: 0.8 }],
      'tại': [{ viseme: 'DD', duration: 0.8 }, { viseme: 'aa', duration: 1.0 }, { viseme: 'I', duration: 0.8 }],
      'bao': [{ viseme: 'PP', duration: 0.8 }, { viseme: 'aa', duration: 1.0 }, { viseme: 'O', duration: 0.8 }],
      'nhiều': [{ viseme: 'nn', duration: 0.8 }, { viseme: 'I', duration: 1.0 }, { viseme: 'E', duration: 0.8 }, { viseme: 'U', duration: 0.8 }],

      // Common words with irregular pronunciation
      'giờ': [{ viseme: 'kk', duration: 0.8 }, { viseme: 'I', duration: 0.6 }, { viseme: 'O', duration: 1.2 }],
      'quả': [{ viseme: 'kk', duration: 0.8 }, { viseme: 'aa', duration: 1.2 }],
      'quê': [{ viseme: 'kk', duration: 0.8 }, { viseme: 'E', duration: 1.2 }],
      'này': [{ viseme: 'nn', duration: 0.8 }, { viseme: 'aa', duration: 1.0 }, { viseme: 'I', duration: 0.8 }],
      'đó': [{ viseme: 'DD', duration: 0.8 }, { viseme: 'O', duration: 1.2 }],
      'đây': [{ viseme: 'DD', duration: 0.8 }, { viseme: 'aa', duration: 1.0 }, { viseme: 'I', duration: 0.8 }],
      'kia': [{ viseme: 'kk', duration: 0.8 }, { viseme: 'I', duration: 1.0 }, { viseme: 'aa', duration: 0.8 }],

      // Colors
      'đỏ': [{ viseme: 'DD', duration: 0.8 }, { viseme: 'O', duration: 1.2 }],
      'xanh': [{ viseme: 'SS', duration: 0.8 }, { viseme: 'aa', duration: 1.0 }, { viseme: 'nn', duration: 0.8 }],
      'vàng': [{ viseme: 'FF', duration: 0.8 }, { viseme: 'aa', duration: 1.0 }, { viseme: 'nn', duration: 0.8 }, { viseme: 'kk', duration: 0.6 }],
      'đen': [{ viseme: 'DD', duration: 0.8 }, { viseme: 'E', duration: 1.0 }, { viseme: 'nn', duration: 0.8 }],
      'trắng': [{ viseme: 'RR', duration: 0.8 }, { viseme: 'aa', duration: 1.0 }, { viseme: 'nn', duration: 0.8 }, { viseme: 'kk', duration: 0.6 }],

      // Family
      'gia': [{ viseme: 'kk', duration: 0.8 }, { viseme: 'I', duration: 1.0 }, { viseme: 'aa', duration: 0.8 }],
      'đình': [{ viseme: 'DD', duration: 0.8 }, { viseme: 'I', duration: 1.0 }, { viseme: 'nn', duration: 0.8 }],
      'bố': [{ viseme: 'PP', duration: 0.8 }, { viseme: 'O', duration: 1.2 }],
      'mẹ': [{ viseme: 'PP', duration: 0.8 }, { viseme: 'E', duration: 1.2 }],
      'con': [{ viseme: 'kk', duration: 0.8 }, { viseme: 'O', duration: 1.0 }, { viseme: 'nn', duration: 0.8 }],

      // Technology and modern words
      'máy': [{ viseme: 'PP', duration: 0.8 }, { viseme: 'aa', duration: 1.0 }, { viseme: 'I', duration: 0.8 }],
      'tính': [{ viseme: 'DD', duration: 0.8 }, { viseme: 'I', duration: 1.0 }, { viseme: 'nn', duration: 0.8 }],
      'điện': [{ viseme: 'DD', duration: 0.8 }, { viseme: 'I', duration: 1.0 }, { viseme: 'E', duration: 0.8 }, { viseme: 'nn', duration: 0.8 }],
      'thoại': [{ viseme: 'TH', duration: 0.8 }, { viseme: 'O', duration: 1.0 }, { viseme: 'aa', duration: 0.8 }, { viseme: 'I', duration: 0.8 }],
      'internet': [{ viseme: 'I', duration: 0.8 }, { viseme: 'nn', duration: 0.8 }, { viseme: 'DD', duration: 0.8 }, { viseme: 'E', duration: 0.8 }, { viseme: 'RR', duration: 0.8 }, { viseme: 'nn', duration: 0.8 }, { viseme: 'E', duration: 0.8 }, { viseme: 'DD', duration: 0.8 }]
    };

    // Viseme base durations (relative units)
    this.visemeDurations = {
      'aa': 1.0, 'E': 0.9, 'I': 0.8, 'O': 1.0, 'U': 0.9,
      'PP': 1.1, 'SS': 1.2, 'TH': 1.1, 'DD': 1.0, 'kk': 1.2,
      'CH': 1.3, 'FF': 1.0, 'nn': 0.8, 'RR': 0.9, 'sil': 1.0
    };

    // Pause durations for punctuation
    this.pauseDurations = {
      ' ': 0.5,
      ',': 2.0,
      '.': 3.0,
      '!': 3.0,
      '?': 3.0,
      ';': 2.5,
      ':': 2.0,
      '-': 1.0
    };

    // Load extended dictionary after base dictionary is created
    this.loadExtendedDictionary();
  }

  /**
   * Load extended dictionary with 500+ words for improved accuracy
   */
  loadExtendedDictionary() {
    // Merge extended dictionary with base dictionary
    Object.assign(this.dictionary, extendedVietnameseDictionary);
    console.log(`Vietnamese dictionary loaded: ${Object.keys(this.dictionary).length} words`);
  }

  /**
   * Process compound Vietnamese words and multi-syllable words
   * @param {string} text Vietnamese text that may contain compound words
   * @return {Array} Array of processed syllables
   */
  processCompoundWord(text) {
    // Common Vietnamese compound word patterns
    const compoundPatterns = {
      // Duplicated words (reduplication)
      'xanh xanh': 'xanh xanh',
      'đỏ đỏ': 'đỏ đỏ',
      'xinh xinh': 'xinh xinh',

      // Common compound nouns
      'máy tính': 'máy tính',
      'điện thoại': 'điện thoại',
      'xe máy': 'xe máy',
      'nhà cửa': 'nhà cửa',
      'gia đình': 'gia đình',
      'con người': 'con người',
      'thời gian': 'thời gian',
      'cuộc sống': 'cuộc sống',

      // Compound verbs
      'đi học': 'đi học',
      'về nhà': 'về nhà',
      'ăn cơm': 'ăn cơm',
      'nghe nhạc': 'nghe nhạc',
      'xem phim': 'xem phim',
      'làm việc': 'làm việc',

      // Place names and proper nouns
      'việt nam': 'việt nam',
      'hồ chí minh': 'hồ chí minh',
      'hà nội': 'hà nội',
      'đà nẵng': 'đà nẵng'
    };

    // Check if the text matches any compound patterns
    const lowerText = text.toLowerCase();
    if (compoundPatterns[lowerText]) {
      // Split compound word into syllables for processing
      return this.tokenizeVietnameseText(text);
    }

    // Handle multi-syllable words by detecting syllable boundaries
    return this.detectSyllableBoundaries(text);
  }

  /**
   * Detect syllable boundaries in Vietnamese multi-syllable words
   * @param {string} word Vietnamese word
   * @return {Array} Array of syllables
   */
  detectSyllableBoundaries(word) {
    // Vietnamese syllable boundary markers
    const syllableMarkers = ['qu', 'gi', 'ch', 'th', 'ph', 'kh', 'ng', 'nh', 'tr'];

    // Split on clear consonant cluster boundaries
    let syllables = [];
    let currentSyllable = '';
    let i = 0;

    while (i < word.length) {
      let foundMarker = false;

      // Check for multi-character consonant clusters
      for (let marker of syllableMarkers) {
        if (word.substring(i, i + marker.length).toLowerCase() === marker && i > 0) {
          // Found a syllable boundary
          if (currentSyllable) {
            syllables.push(currentSyllable);
            currentSyllable = '';
          }
          foundMarker = true;
          break;
        }
      }

      currentSyllable += word[i];
      i++;
    }

    // Add final syllable
    if (currentSyllable) {
      syllables.push(currentSyllable);
    }

    // If no boundaries detected, treat as single syllable
    return syllables.length > 1 ? syllables : [word];
  }

  /**
   * Enhanced Vietnamese word processing with compound word support
   * @param {string} word Vietnamese word (may be compound)
   * @return {Array} Array of viseme objects with duration
   */
  processVietnameseWordEnhanced(word) {
    // Check if it's a compound word first
    const syllables = this.processCompoundWord(word);

    if (syllables.length > 1) {
      // Process each syllable separately and combine
      let allVisemes = [];
      syllables.forEach((syllable, index) => {
        const syllableVisemes = this.processVietnameseWord(syllable.trim());
        allVisemes = allVisemes.concat(syllableVisemes);

        // Add slight pause between syllables (except the last one)
        if (index < syllables.length - 1) {
          allVisemes.push({ viseme: 'sil', duration: 0.3 });
        }
      });
      return allVisemes;
    }

    // Single syllable - use existing processing
    return this.processVietnameseWord(word);
  }

  /**
   * Initialize basic phoneme to viseme mappings
   */
  initializePhonemeMapping() {
    // Vietnamese phonemes to Oculus visemes mapping
    // Based on Vietnamese IPA phonemes and closest viseme matches
    this.phoneToViseme = {
      // Vowels - Vietnamese has 12 written vowels, mapped to 5 viseme vowels
      'a': 'aa',   // open front vowel
      'ă': 'aa',   // short a
      'â': 'aa',   // closed a
      'e': 'E',    // mid front vowel
      'ê': 'E',    // closed e
      'i': 'I',    // high front vowel
      'o': 'O',    // mid back vowel
      'ô': 'O',    // closed o
      'ơ': 'O',    // mid central vowel
      'u': 'U',    // high back vowel
      'ư': 'U',    // high central vowel
      'y': 'I',    // same as i in Vietnamese

      // Consonants - mapped to closest viseme equivalents
      'b': 'PP',   // bilabial stop
      'c': 'kk',   // velar stop (before a, o, u)
      'd': 'DD',   // alveolar stop
      'đ': 'DD',   // implosive d
      'f': 'FF',   // labiodental fricative
      'g': 'kk',   // velar stop
      'h': 'kk',   // glottal fricative (weak)
      'k': 'kk',   // velar stop
      'l': 'nn',   // lateral approximant
      'm': 'PP',   // bilabial nasal
      'n': 'nn',   // alveolar nasal
      'p': 'PP',   // bilabial stop
      'q': 'kk',   // always followed by u
      'r': 'RR',   // trill or approximant
      's': 'SS',   // voiceless alveolar fricative
      't': 'DD',   // voiceless alveolar stop
      'v': 'FF',   // labiodental fricative
      'w': 'FF',   // rare in Vietnamese
      'x': 'SS',   // voiceless velar fricative
      'z': 'SS'    // rare in Vietnamese
    };
  }

  /**
   * Apply dialect-specific phoneme adjustments
   */
  initializeDialectMappings() {
    if (this.dialect === 'southern') {
      // Southern Vietnamese pronunciation differences
      this.phoneToViseme = {
        ...this.phoneToViseme,
        // Southern distinctions
        'tr': 'CH',   // Southern: tr → ch sound
        'd': 'kk',    // Southern: d → y sound (approximant)
        'gi': 'kk',   // Southern: gi → y sound
        'r': 'kk'     // Southern: r → y sound (not trill)
      };

      // Adjust consonant clusters for Southern dialect
      this.consonantClusters = {
        ...this.consonantClusters,
        'tr': 'CH',   // Southern: tr sounds like ch
        'gi': 'kk'    // Southern: gi sounds like y
      };

      // Southern-specific tone duration adjustments (slightly different)
      this.toneDurations = {
        'ngang': 1.0,    // level tone
        'huyền': 1.3,    // Southern falling tone is longer
        'sắc': 0.7,      // Southern rising tone is shorter
        'hỏi': 1.2,      // Southern falling-rising
        'ngã': 0.8,      // Southern rising broken
        'nặng': 0.6      // Southern falling broken (very short)
      };
    } else if (this.dialect === 'central') {
      // Central Vietnamese pronunciation differences (Huế accent)
      this.phoneToViseme = {
        ...this.phoneToViseme,
        // Central dialect specific features
        'tr': 'RR',   // Central: tr maintained as retroflex/trill
        'd': 'DD',    // Central: d is clear stop
        'gi': 'kk',   // Central: gi → y/z sound
        'r': 'RR',    // Central: r is more pronounced trill
        'v': 'FF',    // Central: v → w/f sound variation
        's': 'SS',    // Central: s is clearer
        'x': 'SS'     // Central: x is distinct
      };

      // Adjust consonant clusters for Central dialect
      this.consonantClusters = {
        ...this.consonantClusters,
        'tr': 'RR',   // Central: tr is distinct retroflex
        'gi': 'kk',   // Central: gi → y sound
        'ch': 'CH',   // Central: ch is more fricative
        'nh': 'nn'    // Central: nh is nasalized
      };

      // Central Vietnamese tone system (more complex, with additional nuances)
      this.toneDurations = {
        'ngang': 1.0,    // level tone (similar to northern)
        'huyền': 1.1,    // Central falling (between north/south)
        'sắc': 0.9,      // Central rising (more moderate)
        'hỏi': 1.3,      // Central falling-rising (most distinct)
        'ngã': 1.0,      // Central rising broken (longer than other dialects)
        'nặng': 0.8      // Central falling broken (moderate length)
      };

      // Central dialect vowel modifications
      this.vowelClusters = {
        ...this.vowelClusters,
        // Central specific diphthong realizations
        'ai': [{ viseme: 'aa', duration: 0.7 }, { viseme: 'I', duration: 0.3 }], // More vowel-heavy
        'ao': [{ viseme: 'aa', duration: 0.7 }, { viseme: 'O', duration: 0.3 }],
        'eo': [{ viseme: 'E', duration: 0.7 }, { viseme: 'O', duration: 0.3 }],
        'oi': [{ viseme: 'O', duration: 0.7 }, { viseme: 'I', duration: 0.3 }]
      };
    } else {
      // Northern Vietnamese (standard) - already set above
      // Keep the original mappings
    }
  }

  /**
   * Preprocess Vietnamese text by converting numbers, symbols, and normalizing
   * @param {string} text Input Vietnamese text
   * @return {string} Preprocessed text ready for viseme conversion
   */
  preProcessText(text) {
    if (!text) return '';

    // Convert to lowercase and normalize whitespace
    let processed = text.toLowerCase().trim().replace(/\s+/g, ' ');

    // Convert numbers to Vietnamese words
    processed = processed.replace(/\d+/g, (match) => {
      return this.numberToVietnameseWords(parseInt(match));
    });

    // Convert symbols to Vietnamese words
    processed = processed.replace(this.symbolsReg, (match) => {
      return ' ' + (this.symbols[match] || match) + ' ';
    });

    // Remove or handle special characters that don't affect pronunciation
    processed = processed.replace(/["""'']/g, ''); // Remove quotes
    processed = processed.replace(/[()]/g, ' '); // Replace parentheses with spaces

    // Normalize Vietnamese diacritics (ensure consistent encoding)
    processed = processed.normalize('NFC');

    // Clean up extra spaces
    processed = processed.replace(/\s+/g, ' ').trim();

    return processed;
  }

  /**
   * Convert a number to Vietnamese words
   * @param {number} num Number to convert
   * @return {string} Vietnamese word representation
   */
  numberToVietnameseWords(num) {
    if (num < 0) return 'âm ' + this.numberToVietnameseWords(Math.abs(num));
    if (num < 20) return this.numbers[num];
    if (num < 100) {
      const tens = Math.floor(num / 10);
      const ones = num % 10;
      if (ones === 0) return this.numbers[tens] + ' mười';
      if (ones === 5 && tens > 1) return this.numbers[tens] + ' mười lăm';
      return this.numbers[tens] + ' mười ' + this.numbers[ones];
    }
    if (num < 1000) {
      const hundreds = Math.floor(num / 100);
      const remainder = num % 100;
      let result = this.numbers[hundreds] + ' trăm';
      if (remainder > 0) {
        if (remainder < 10) result += ' lẻ';
        result += ' ' + this.numberToVietnameseWords(remainder);
      }
      return result;
    }
    // For larger numbers, use simplified approach
    return num.toString(); // Fallback to digits
  }

  /**
   * Main method to convert Vietnamese words to visemes
   * @param {string} text Vietnamese text to convert
   * @return {Object} Object with visemes, times, and durations arrays
   */
  wordsToVisemes(text) {
    const visemes = [];
    const times = [];
    const durations = [];
    let currentTime = 0;

    // Improved tokenization with syllable boundary detection
    const tokens = this.tokenizeVietnamese(text);

    for (const token of tokens) {
      if (token.type === 'space') {
        // Handle spaces
        const pauseDuration = this.pauseDurations[' '] || 0.5;
        visemes.push('sil');
        times.push(currentTime);
        durations.push(pauseDuration);
        currentTime += pauseDuration;
      } else if (token.type === 'punctuation') {
        // Handle punctuation
        const pauseDuration = this.pauseDurations[token.value] || 1.0;
        visemes.push('sil');
        times.push(currentTime);
        durations.push(pauseDuration);
        currentTime += pauseDuration;
      } else if (token.type === 'word') {
        // Process word with compound and syllable awareness
        const wordVisemes = this.processVietnameseWordEnhanced(token.value);
        for (const item of wordVisemes) {
          visemes.push(item.viseme);
          times.push(currentTime);
          durations.push(item.duration);
          currentTime += item.duration;
        }
      }
    }

    return {
      visemes: visemes,
      times: times,
      durations: durations
    };
  }

  /**
   * Improved Vietnamese text tokenization with syllable boundary detection
   * @param {string} text Vietnamese text
   * @return {Array} Array of token objects with type and value
   */
  tokenizeVietnamese(text) {
    const tokens = [];

    // Vietnamese syllable pattern: (C)(C)V(V)(C)(tone)
    // This regex captures Vietnamese syllables more accurately
    const vietnamesePattern = /([aăâeêioyuưứáàảãạấầẩẫậắằẳẵặéèẻẽẹếềểễệíìỉĩịóòỏõọốồổỗộớờởỡợúùủũụứừửữựýỳỷỹỵ][aăâeêioyuưáàảãạấầẩẫậắằẳẵặéèẻẽẹếềểễệíìỉĩịóòỏõọốồổỗộớờởỡợúùủũụứừửữựýỳỷỹỵiuyêuươiaoaiayêuiêuươuôiàoaieooaiayuiaiuâueaiuôiàioaiuiôaiuôuôiuyuâieai]*[bcđfghjklmnpqrstvwxyz]?)/gi;

    // Split by spaces and punctuation while preserving them
    const segments = text.split(/(\s+|[.,!?;:\-\(\)"])/);

    for (const segment of segments) {
      if (!segment) continue;

      if (/^\s+$/.test(segment)) {
        tokens.push({ type: 'space', value: segment });
      } else if (/^[.,!?;:\-\(\)"]+$/.test(segment)) {
        tokens.push({ type: 'punctuation', value: segment });
      } else if (segment.trim()) {
        // Further split compound words into syllables
        const syllables = this.splitIntoSyllables(segment.toLowerCase());
        for (const syllable of syllables) {
          if (syllable.trim()) {
            tokens.push({ type: 'word', value: syllable.trim() });
          }
        }
      }
    }

    return tokens;
  }

  /**
   * Split Vietnamese text into syllables
   * @param {string} text Vietnamese text
   * @return {Array} Array of syllables
   */
  splitIntoSyllables(text) {
    // Vietnamese syllable boundaries detection
    // Common compound word patterns in Vietnamese
    const compoundPatterns = [
      // Split on common word boundaries
      /([a-zăâêôơưđ]+)(\s+)([a-zăâêôơưđ]+)/g,
      // Split on vowel-consonant-vowel boundaries (careful not to split diphthongs)
      /([aăâeêioyuư][^aăâeêioyuư\s])([bcđfghjklmnpqrstvwxyz][aăâeêioyuư])/g
    ];

    let result = [text];

    // Apply syllable splitting rules
    for (const pattern of compoundPatterns) {
      const newResult = [];
      for (const segment of result) {
        if (typeof segment === 'string') {
          const split = segment.split(/\s+/);
          newResult.push(...split);
        } else {
          newResult.push(segment);
        }
      }
      result = newResult;
    }

    return result.filter(s => s && s.trim());
  }

  /**
   * Process a Vietnamese word with enhanced syllable and tone handling
   * @param {string} word Vietnamese word
   * @return {Array} Array of viseme objects with duration
   */
  processVietnameseWord(word) {
    // Check dictionary first for common words
    if (this.dictionary[word]) {
      return this.applyToneAdjustments(this.dictionary[word], word);
    }

    // Enhanced processing with syllable structure awareness
    const syllableStructure = this.analyzeSyllableStructure(word);
    return this.convertSyllableToVisemes(syllableStructure);
  }

  /**
   * Analyze Vietnamese syllable structure
   * @param {string} syllable Vietnamese syllable
   * @return {Object} Syllable structure components
   */
  analyzeSyllableStructure(syllable) {
    // Vietnamese syllable structure: (Initial) + (Medial) + Nucleus + (Final) + Tone
    const structure = {
      initial: '',
      medial: '',
      nucleus: '',
      final: '',
      tone: this.detectTone(syllable),
      original: syllable
    };

    // Remove tone marks for easier parsing
    let normalized = syllable.normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC');

    // Enhanced pattern matching for Vietnamese syllable components
    // Handle complex consonant clusters and finals properly
    const syllablePattern = /^([bcđfghjklmnpqrstvwxyz]+)?([iuy])?([aăâeêioyuư]+)([bcdđfghjklmnpqrstvwxyz]+)?$/i;
    const match = normalized.match(syllablePattern);

    if (match) {
      structure.initial = match[1] || '';
      structure.medial = match[2] || '';
      structure.nucleus = match[3] || normalized;
      structure.final = match[4] || '';

      // Post-process for Vietnamese-specific patterns
      this.refineVietnameseSyllableStructure(structure);
    } else {
      // Enhanced fallback for complex cases
      this.parseComplexVietnameseSyllable(structure, normalized);
    }

    return structure;
  }

  /**
   * Refine Vietnamese syllable structure for accuracy
   * @param {Object} structure Syllable structure to refine
   */
  refineVietnameseSyllableStructure(structure) {
    // Handle complex initials (consonant clusters)
    if (structure.initial) {
      // Split complex initials like 'ngh', 'str', etc.
      const complexInitials = {
        'ngh': { consonants: ['ng', 'h'], primary: 'ng' },
        'ngh': { consonants: ['n', 'gh'], primary: 'ngh' },
        'str': { consonants: ['s', 'tr'], primary: 'tr' },
        'spr': { consonants: ['s', 'pr'], primary: 'pr' }
      };

      if (complexInitials[structure.initial]) {
        const complex = complexInitials[structure.initial];
        structure.initial = complex.primary;
        structure.initialClusters = complex.consonants;
      }
    }

    // Handle complex finals (Vietnamese final consonants)
    if (structure.final) {
      // Vietnamese final consonant rules
      const finalMappings = {
        'ng': 'nn',    // velar nasal
        'nh': 'nn',    // palatal nasal
        'ch': 'kk',    // final ch becomes k sound
        'gh': 'kk',    // final gh becomes k sound
        'c': 'kk',     // final c becomes k sound
        't': 'DD',     // final t
        'p': 'PP',     // final p
        'k': 'kk',     // final k
        'm': 'PP',     // final m
        'n': 'nn'      // final n
      };

      structure.finalViseme = finalMappings[structure.final] || structure.final;
    }

    // Handle medial adjustments
    if (structure.medial && structure.nucleus) {
      // Common Vietnamese medial-nucleus combinations
      const medialCombos = {
        'ia': { medial: 'I', nucleus: 'aa', duration: [0.4, 0.6] },
        'ua': { medial: 'U', nucleus: 'aa', duration: [0.4, 0.6] },
        'uo': { medial: 'U', nucleus: 'O', duration: [0.5, 0.5] },
        'ue': { medial: 'U', nucleus: 'E', duration: [0.4, 0.6] }
      };

      const combo = structure.medial + structure.nucleus;
      if (medialCombos[combo]) {
        structure.medialNucleusCombo = medialCombos[combo];
      }
    }
  }

  /**
   * Parse complex Vietnamese syllables that don't match standard pattern
   * @param {Object} structure Syllable structure to populate
   * @param {string} normalized Normalized syllable text
   */
  parseComplexVietnameseSyllable(structure, normalized) {
    // Handle special Vietnamese words and patterns
    const specialPatterns = {
      // Complex consonant clusters
      'nghieng': { initial: 'ngh', nucleus: 'ie', final: 'ng' },
      'truong': { initial: 'tr', nucleus: 'uo', final: 'ng' },
      'chuong': { initial: 'ch', nucleus: 'uo', final: 'ng' },
      'phuong': { initial: 'ph', nucleus: 'uo', final: 'ng' },
      'thang': { initial: 'th', nucleus: 'a', final: 'ng' },
      'khong': { initial: 'kh', nucleus: 'o', final: 'ng' },
      'nghiem': { initial: 'ngh', nucleus: 'ie', final: 'm' },
      'quen': { initial: 'qu', nucleus: 'e', final: 'n' },
      'quyet': { initial: 'qu', nucleus: 'ye', final: 't' }
    };

    if (specialPatterns[normalized]) {
      const pattern = specialPatterns[normalized];
      structure.initial = pattern.initial;
      structure.nucleus = pattern.nucleus;
      structure.final = pattern.final;
    } else {
      // Progressive parsing for unknown complex words
      let remaining = normalized;

      // Extract initial consonant(s)
      const initialMatch = remaining.match(/^([bcđfghjklmnpqrstvwxyz]+)/);
      if (initialMatch) {
        structure.initial = this.findLongestConsonantCluster(initialMatch[1]);
        remaining = remaining.substring(initialMatch[1].length);
      }

      // Extract nucleus (vowel part)
      const nucleusMatch = remaining.match(/^([aăâeêioyuư]+)/);
      if (nucleusMatch) {
        structure.nucleus = nucleusMatch[1];
        remaining = remaining.substring(nucleusMatch[1].length);
      }

      // Whatever remains is the final
      if (remaining) {
        structure.final = remaining;
      }
    }
  }

  /**
   * Find the longest valid consonant cluster from the beginning of a string
   * @param {string} consonants String of consonants
   * @return {string} Longest valid cluster
   */
  findLongestConsonantCluster(consonants) {
    // Vietnamese consonant clusters in order of preference (longest first)
    const clusters = ['ngh', 'kh', 'th', 'ph', 'tr', 'ch', 'gh', 'ng', 'nh', 'qu'];

    for (const cluster of clusters) {
      if (consonants.startsWith(cluster)) {
        return cluster;
      }
    }

    // Return first consonant if no cluster found
    return consonants[0] || '';
  }

  /**
   * Convert syllable structure to visemes
   * @param {Object} structure Syllable structure
   * @return {Array} Array of viseme objects
   */
  convertSyllableToVisemes(structure) {
    const result = [];

    // Process initial consonant(s)
    if (structure.initial) {
      const initialViseme = this.getConsonantViseme(structure.initial);
      if (initialViseme) {
        result.push({
          viseme: initialViseme,
          duration: this.visemeDurations[initialViseme] || 1.0
        });
      }
    }

    // Process medial (glide)
    if (structure.medial) {
      const medialViseme = this.phoneToViseme[structure.medial];
      if (medialViseme) {
        result.push({
          viseme: medialViseme,
          duration: 0.6 // Glides are typically shorter
        });
      }
    }

    // Process nucleus (vowel/diphthong)
    const nucleusVisemes = this.processVowelNucleus(structure.nucleus);
    result.push(...nucleusVisemes);

    // Process final consonant with enhanced handling
    if (structure.final) {
      const finalViseme = structure.finalViseme || this.getConsonantViseme(structure.final);
      if (finalViseme) {
        result.push({
          viseme: finalViseme,
          duration: (this.visemeDurations[finalViseme] || 1.0) * 0.8 // Finals are shorter
        });
      }
    }

    // Apply tone adjustments
    return this.applyToneAdjustments(result, structure.original);
  }

  /**
   * Get viseme for consonant or consonant cluster
   * @param {string} consonant Consonant(s)
   * @return {string} Viseme code
   */
  getConsonantViseme(consonant) {
    // Check clusters first
    if (this.consonantClusters[consonant]) {
      return this.consonantClusters[consonant];
    }

    // Check individual phonemes
    if (this.phoneToViseme[consonant]) {
      return this.phoneToViseme[consonant];
    }

    // Fallback: process first consonant
    if (consonant.length > 1) {
      return this.phoneToViseme[consonant[0]] || 'sil';
    }

    return 'sil';
  }

  /**
   * Process vowel nucleus (simple vowel, diphthong, or triphthong)
   * @param {string} nucleus Vowel nucleus
   * @return {Array} Array of viseme objects
   */
  processVowelNucleus(nucleus) {
    // Check for predefined vowel clusters first
    if (this.vowelClusters[nucleus]) {
      return [...this.vowelClusters[nucleus]];
    }

    // Process as individual vowels
    const result = [];
    for (let i = 0; i < nucleus.length; i++) {
      const vowel = nucleus[i];
      const viseme = this.phoneToViseme[vowel];
      if (viseme) {
        result.push({
          viseme: viseme,
          duration: this.visemeDurations[viseme] || 1.0
        });
      }
    }

    return result.length > 0 ? result : [{ viseme: 'aa', duration: 1.0 }];
  }


  /**
   * Apply Vietnamese tone-based duration adjustments to vowel visemes
   * @param {Array} visemes Array of viseme objects
   * @param {string} word Original Vietnamese word for tone detection
   * @return {Array} Adjusted viseme array
   */
  applyToneAdjustments(visemes, word) {
    const tone = this.detectTone(word);
    const toneMultiplier = this.toneDurations[tone] || 1.0;

    // Apply tone adjustment only to vowel visemes
    const vowelVisemes = ['aa', 'E', 'I', 'O', 'U'];

    return visemes.map(item => {
      if (vowelVisemes.includes(item.viseme)) {
        return {
          viseme: item.viseme,
          duration: item.duration * toneMultiplier
        };
      }
      return item; // Keep consonants unchanged
    });
  }

  /**
   * Check if a character has Vietnamese tone diacritics
   * @param {string} char Single character
   * @return {boolean} True if character has tone marks
   */
  hasToneMark(char) {
    return /[àáảãạầấẩẫậằắẳẵặèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/.test(char);
  }

  /**
   * Normalize Vietnamese syllable structure for better processing
   * @param {string} syllable Vietnamese syllable
   * @return {Object} Parsed syllable components
   */
  parseSyllable(syllable) {
    // Vietnamese syllable structure: (Initial) + (Medial) + Nucleus + (Final) + Tone
    const result = {
      initial: '',
      medial: '',
      nucleus: '',
      final: '',
      tone: 'ngang'
    };

    // Detect tone first
    result.tone = this.detectTone(syllable);

    // Remove tone marks for easier parsing
    const normalized = syllable.normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC');

    // This is a simplified parser - can be enhanced in future phases
    result.nucleus = normalized;

    return result;
  }

  /**
   * Detect Vietnamese tone from diacritics
   * @param {string} syllable Vietnamese syllable
   * @return {string} Tone name
   */
  detectTone(syllable) {
    if (/[àầèềìòồờùừỳ]/.test(syllable)) return 'huyền'; // grave
    if (/[áấéếíóốớúứý]/.test(syllable)) return 'sắc';   // acute
    if (/[ảẩẻểỉỏổởủửỷ]/.test(syllable)) return 'hỏi';   // hook
    if (/[ãẫẽễĩõỗỡũữỹ]/.test(syllable)) return 'ngã';   // tilde
    if (/[ạậẹệịọộợụựỵ]/.test(syllable)) return 'nặng';  // dot below
    return 'ngang'; // level tone (no diacritics)
  }

}

export { LipsyncVi };