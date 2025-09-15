// Simple test for Vietnamese lip-sync module
// Run with: node test-vietnamese.js

import { LipsyncVi } from './modules/lipsync-vi.mjs';

console.log('🇻🇳 Testing Vietnamese Lip-sync Module\n');

const lipsync = new LipsyncVi();

// Test 1: Basic text preprocessing
console.log('1. Testing text preprocessing:');
const testTexts = [
  'Xin chào!',
  'Tôi có 5 quyển sách.',
  'Giá 100% tăng.',
  'Email: user@domain.com'
];

testTexts.forEach(text => {
  const processed = lipsync.preProcessText(text);
  console.log(`   "${text}" -> "${processed}"`);
});

// Test 2: Number conversion
console.log('\n2. Testing number conversion:');
const numbers = [0, 1, 5, 10, 15, 25, 100, 123];
numbers.forEach(num => {
  const words = lipsync.numberToVietnameseWords(num);
  console.log(`   ${num} -> "${words}"`);
});

// Test 3: Tone detection
console.log('\n3. Testing tone detection:');
const toneWords = ['ma', 'mà', 'má', 'mả', 'mã', 'mạ'];
toneWords.forEach(word => {
  const tone = lipsync.detectTone(word);
  console.log(`   "${word}" -> tone: ${tone}`);
});

// Test 4: Simple word to visemes
console.log('\n4. Testing word to visemes conversion:');
const testWords = ['xin', 'chào', 'một', 'hai', 'không'];
testWords.forEach(word => {
  const visemes = lipsync.processVietnameseWord(word);
  const visemeStr = visemes.map(v => `${v.viseme}(${v.duration.toFixed(1)})`).join(' ');
  console.log(`   "${word}" -> ${visemeStr}`);
});

// Test 5: Full sentence processing
console.log('\n5. Testing full sentence processing:');
const sentence = 'Xin chào, tôi là trợ lý ảo.';
const result = lipsync.wordsToVisemes(sentence);

console.log(`   Input: "${sentence}"`);
console.log(`   Visemes: [${result.visemes.join(', ')}]`);
console.log(`   Times: [${result.times.map(t => t.toFixed(1)).join(', ')}]`);
console.log(`   Durations: [${result.durations.map(d => d.toFixed(1)).join(', ')}]`);
console.log(`   Total duration: ${result.times[result.times.length - 1] + result.durations[result.durations.length - 1]} units`);

// Test 6: Vowel clusters
console.log('\n6. Testing vowel clusters:');
const clusterWords = ['mai', 'bao', 'tiều', 'ươi'];
clusterWords.forEach(word => {
  const visemes = lipsync.processVietnameseWord(word);
  const visemeStr = visemes.map(v => `${v.viseme}(${v.duration.toFixed(1)})`).join(' ');
  console.log(`   "${word}" -> ${visemeStr}`);
});

// Test 7: Dialect differences
console.log('\n7. Testing dialect differences:');
const northernLipsync = new lipsync.constructor('northern');
const southernLipsync = new lipsync.constructor('southern');

const dialectTestWords = ['tre', 'đi', 'giá'];
dialectTestWords.forEach(word => {
  const northernVisemes = northernLipsync.processVietnameseWord(word);
  const southernVisemes = southernLipsync.processVietnameseWord(word);
  const northernStr = northernVisemes.map(v => `${v.viseme}(${v.duration.toFixed(1)})`).join(' ');
  const southernStr = southernVisemes.map(v => `${v.viseme}(${v.duration.toFixed(1)})`).join(' ');
  console.log(`   "${word}" Northern: ${northernStr}`);
  console.log(`   "${word}" Southern: ${southernStr}`);
});

console.log('\n✅ Vietnamese lip-sync module test completed!\n');
console.log('📝 To test with audio:');
console.log('   1. Add your Google TTS API key to examples/vietnamese-test.html');
console.log('   2. Start web server: python -m http.server 8000');
console.log('   3. Open: http://localhost:8000/examples/vietnamese-test.html');