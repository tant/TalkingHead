# Vietnamese Language Support Implementation Plan

## Executive Summary

This document outlines a comprehensive plan to add Vietnamese language support to the TalkingHead (3D) lip-sync system. Based on analysis of existing language modules and Vietnamese phonetic characteristics, we propose a hybrid rule-based approach targeting 75-85% accuracy for Vietnamese text-to-viseme conversion.

## Vietnamese Language Analysis

### Phonetic Characteristics
- **19 consonant phonemes** (+ 5 Southern dialect, 4 Northern dialect exclusive)
- **14 vowel nuclei** with complex diphthongs and triphthongs
- **6 tones** with register complexity (pitch + phonation + length + vowel quality)
- **Monosyllabic structure** with complex vowel clusters
- **Two major dialects**: Hanoi (Northern) and Ho Chi Minh City (Southern)

### Orthographic Complexity
Vietnamese presents **medium complexity** for grapheme-to-phoneme mapping:
- **Advantages**: Latin script with diacritics, relatively consistent spelling
- **Challenges**: Tone marks affect pronunciation, vowel clusters have non-obvious pronunciations, regional variations
- **Comparison**: More complex than Finnish (99.9% accuracy possible), simpler than English (80% baseline)

## Technical Implementation Strategy

### Approach: Hybrid Rule-Based System

Following the successful English model (`lipsync-en.mjs`) but adapted for Vietnamese characteristics:

1. **Direct Grapheme Mapping**: Simple consonants and single vowels
2. **Contextual Rules**: Vowel clusters, tone-affected pronunciations
3. **Dictionary Fallback**: Common words with irregular pronunciations
4. **Preprocessing**: Numbers, symbols, Vietnamese-specific text normalization

### Architecture Design

```javascript
// modules/lipsync-vi.mjs
class LipsyncVi {
  constructor() {
    // Core Vietnamese phoneme to viseme mapping
    this.phoneToViseme = {
      // Vowels
      'a': 'aa', 'ă': 'aa', 'â': 'aa', 'e': 'E', 'ê': 'E',
      'i': 'I', 'o': 'O', 'ô': 'O', 'ơ': 'O', 'u': 'U',
      'ư': 'U', 'y': 'I',

      // Consonants
      'b': 'PP', 'c': 'kk', 'ch': 'CH', 'd': 'DD', 'đ': 'DD',
      'f': 'FF', 'g': 'kk', 'gh': 'kk', 'gi': 'kk', 'h': 'kk',
      'k': 'kk', 'kh': 'kk', 'l': 'nn', 'm': 'PP', 'n': 'nn',
      'ng': 'nn', 'ngh': 'nn', 'nh': 'nn', 'p': 'PP', 'ph': 'FF',
      'qu': 'kk', 'r': 'RR', 's': 'SS', 't': 'DD', 'th': 'TH',
      'tr': 'RR', 'v': 'FF', 'x': 'SS'
    };

    // Vowel cluster rules
    this.vowelClusters = {
      'ai': ['aa', 'I'], 'ao': ['aa', 'O'], 'au': ['aa', 'U'],
      'âu': ['aa', 'U'], 'ay': ['aa', 'I'], 'ây': ['aa', 'I'],
      'eo': ['E', 'O'], 'êu': ['E', 'U'], 'ia': ['I', 'aa'],
      'iu': ['I', 'U'], 'oa': ['O', 'aa'], 'oe': ['O', 'E'],
      'oi': ['O', 'I'], 'ôi': ['O', 'I'], 'ơi': ['O', 'I'],
      'ua': ['U', 'aa'], 'ui': ['U', 'I'], 'uo': ['U', 'O'],
      'uy': ['U', 'I'], 'ưa': ['U', 'aa'], 'ưi': ['U', 'I'],
      'ươ': ['U', 'O'], 'uô': ['U', 'O']
    };

    // Common irregular words
    this.dictionary = {
      'một': [{ phone: 'PP', duration: 1.0 }, { phone: 'O', duration: 1.0 }, { phone: 'DD', duration: 1.0 }],
      'hai': [{ phone: 'kk', duration: 1.0 }, { phone: 'aa', duration: 1.0 }, { phone: 'I', duration: 1.0 }],
      'ba': [{ phone: 'PP', duration: 1.0 }, { phone: 'aa', duration: 1.5 }],
      // ... expand with common words
    };

    // Vietnamese numbers
    this.numbers = [
      'không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu',
      'bảy', 'tám', 'chín', 'mười'
    ];

    // Tone duration modifiers
    this.toneDurations = {
      'ngang': 1.0,    // level tone
      'huyền': 1.2,    // falling tone (longer)
      'sắc': 0.8,      // rising tone (shorter)
      'hỏi': 1.1,      // falling-rising
      'ngã': 0.9,      // rising broken
      'nặng': 0.7      // falling broken (shortest)
    };
  }

  preProcessText(text) {
    // Vietnamese-specific preprocessing
    return text
      .toLowerCase()
      .replace(/[0-9]+/g, this.numberToVietnameseWords.bind(this))
      .replace(/[%€&\+\$]/g, this.symbolsToWords.bind(this))
      .replace(/\s+/g, ' ')
      .trim();
  }

  wordsToVisemes(text) {
    // Main conversion logic
    // Returns { visemes: [], times: [], durations: [] }
  }
}
```

## Implementation Plan

### Phase 1: Foundation (Week 1-2)
- **Set up module structure** following existing pattern
- **Implement basic phoneme-to-viseme mapping** for simple cases
- **Create Vietnamese text preprocessing** (numbers, symbols, normalization)
- **Build basic vowel and consonant rules**
- **Target**: 40-50% accuracy on simple Vietnamese text

### Phase 2: Core Rules (Week 3-4)
- **Implement vowel cluster processing** for diphthongs/triphthongs
- **Add contextual consonant rules** (ch, gh, ng, nh, ph, th, tr)
- **Develop tone-aware duration adjustments**
- **Create common word dictionary** (top 100 Vietnamese words)
- **Target**: 65-70% accuracy

### Phase 3: Optimization (Week 5-6)
- **Expand dictionary** to 500-1000 common words
- **Fine-tune viseme durations** based on Vietnamese speech patterns
- **Add regional variation support** (Northern vs Southern)
- **Implement syllable boundary detection**
- **Target**: 75-85% accuracy

### Phase 4: Integration & Testing (Week 7-8)
- **Integrate with TalkingHead class**
- **Add to module loading system**
- **Create test cases** with Vietnamese audio samples
- **Performance optimization** for real-time use
- **Documentation and examples**

## Technical Challenges & Solutions

### Challenge 1: Vowel Cluster Complexity
Vietnamese has complex vowel clusters (ưa, ươu, ươi) that don't map directly to individual phonemes.

**Solution**: Pre-define mappings for all major vowel clusters as viseme sequences with appropriate timing.

### Challenge 2: Tone Impact on Timing
Vietnamese tones affect not just pitch but also vowel length and voice quality.

**Solution**: Apply tone-specific duration modifiers to vowel visemes while maintaining lip-sync accuracy.

### Challenge 3: Regional Variations
Northern and Southern Vietnamese have different pronunciations for some phonemes.

**Solution**: Implement dialect parameter with different mapping tables, defaulting to Northern (standard).

### Challenge 4: Limited Vietnamese TTS Timestamps
Few TTS services provide Vietnamese word-level timestamps.

**Solution**: Design for compatibility with Google TTS Vietnamese voices and provide fallback syllable estimation.

## Accuracy Targets & Validation

### Expected Accuracy Levels
- **Simple words (single syllables)**: 85-90%
- **Common vocabulary (top 1000 words)**: 80-85%
- **Complex text with rare words**: 65-75%
- **Overall target**: 75-85% (between Finnish 99.9% and English 80%)

### Validation Methods
1. **Manual phonetic validation** against Vietnamese IPA transcriptions
2. **Audio comparison** with native Vietnamese speakers
3. **TTS synchronization testing** with Google TTS Vietnamese voices
4. **User acceptance testing** with Vietnamese-speaking developers

## Resource Requirements

### Development Resources
- **Primary developer**: 40-60 hours over 8 weeks
- **Vietnamese language consultant**: 10-15 hours for validation
- **Testing coordinator**: 10 hours for user testing

### Technical Resources
- **Vietnamese phonetic reference materials** (IPA charts, linguistic papers)
- **Vietnamese text corpus** for testing (news articles, literature)
- **Vietnamese TTS access** (Google Cloud TTS Vietnamese voices)
- **Native speaker validation** for accuracy assessment

## Integration with Existing System

### Module Loading
Add Vietnamese to supported languages:
```javascript
// In TalkingHead constructor options
lipsyncModules: ["en", "fi", "vi"], // Add Vietnamese
lipsyncLang: "vi" // Set as default for Vietnamese content
```

### UI Integration
Update `siteconfig.js` to include Vietnamese options:
```javascript
googleVoices: {
  "vi-F": { id: "vi-VN-Standard-A" },
  "vi-M": { id: "vi-VN-Standard-B" },
  // ... additional Vietnamese voices
}
```

## Success Metrics

### Technical Metrics
- **Accuracy**: 75-85% viseme accuracy vs. manual phonetic transcription
- **Performance**: <10ms processing time for typical Vietnamese sentences
- **Coverage**: Support for 95% of common Vietnamese vocabulary
- **Compatibility**: Works with Google TTS Vietnamese voices

### User Experience Metrics
- **Naturalness**: Vietnamese speakers rate lip-sync as "natural" or "acceptable"
- **Responsiveness**: Real-time lip-sync without noticeable delay
- **Robustness**: Handles Vietnamese text with numbers, punctuation, mixed case

## Future Enhancements

### Short-term (3-6 months)
- **Expand dictionary** to 5000+ common Vietnamese words
- **Add support for Vietnamese proper names** and place names
- **Optimize for different Vietnamese accents** (Central region)

### Long-term (6-12 months)
- **Neural network approach** for higher accuracy (if resources allow)
- **Integration with Vietnamese-specific TTS** services
- **Support for Vietnamese poetry and literature** with proper rhythm

## Conclusion

This implementation plan provides a realistic path to adding Vietnamese language support to TalkingHead with 75-85% accuracy. The hybrid rule-based approach balances development complexity with performance requirements, following proven patterns from existing language modules while addressing Vietnamese-specific challenges.

The estimated 8-week development timeline includes proper testing and validation phases to ensure quality Vietnamese lip-sync that meets user expectations for natural avatar speech.