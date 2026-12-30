/* Dynamic's personal picture slots and video loop, using the functions served to Home. */
var assert = require('assert');
var path = require('path');
var src = require('fs').readFileSync(path.join(__dirname, '..', 'server', 'assets', 'home.html'), 'utf8');

function between(first, last) {
  var a = src.indexOf(first), b = src.indexOf(last, a);
  assert.ok(a >= 0 && b > a, first);
  return src.slice(a, b);
}

var solar = new Function('layout', 'wallSlots', 'preview',
  'var wallChoice = "own";' +
  between('  var WALL_SLOTS = [', '  var wallShown =') +
  between('  function sunAt()', '  function readWallpapers(') +
  'return { key: wallSlot().key, phase: sunPhase, times: sunRiseSet };');
var place = { weatherPlace: { lat: -27.47, lon: 153.03 } };
assert.strictEqual(solar({}, {}, { hour: 8 }).key, 'morning');
assert.strictEqual(solar(place, { dawn: true }, { wall: 'dawn' }).key, 'dawn');
assert.strictEqual(solar(place, {}, { wall: 'dawn' }).key, 'night');
assert.strictEqual(solar(place, {}, { wall: 'dusk' }).key, 'evening');
assert.strictEqual(solar({ weatherPlace: { lat: 90, lon: 0 } }, {}, { hour: 12 }).key, 'afternoon');
var sun = solar(place, {}, {}), times = sun.times(new Date(2026, 11, 31, 12));
// Relative to the computed solar day so host time zones do not affect the test.
function at(offset) {
  var date = new Date(2026, 11, 31, 12);
  date.getTime = function () { return times.up + offset * 60000; };
  return sun.phase(date);
}
assert.strictEqual(at(-90), 'night');
assert.strictEqual(at(-40), 'dawn');
assert.strictEqual(at(0), 'sunrise');
assert.strictEqual(at(60), 'morning');
assert.strictEqual(at(360), 'afternoon');
var day = (times.down - times.up) / 60000;
assert.strictEqual(at(day - 60), 'late');
assert.strictEqual(at(day), 'evening');
assert.strictEqual(at(day + 25), 'dusk');

var clip = new Function('wallVideoEl', 'wallVideoSources', 'show',
  'var wallVideoItems = [], wallStillShown, wallLoadGeneration = 0, WALL_VIDEO_FADE_S = 2;' +
  'var wallVideoNeedsRestart, wallVideoIndex, wallVideoLoadedAt, wallVideoPlaying;' +
  'function previewHoldsVideo() { return false; } function wallVideoHide() {}' +
  'function wallStillOn() {} function wallVideoShow(n) { show.push(n); }' +
  'function $() { return { textContent: "" }; }' +
  between('  function wallPosterUrl(', '  function nextWallVideoIndex(') +
  'playWallVideo(0, 0.7); wallVideoEl.onplaying(); wallVideoEl.ontimeupdate();' +
  'return wallPosterUrl(wallVideoEl.src);');
var video = { duration: 10, currentTime: 9, pause: function () {}, load: function () {} };
var show = [];
assert.strictEqual(clip(video, ['sky.mp4?t=1'], show), 'sky.jpg?t=1');
assert.strictEqual(video.loop, true);
assert.deepEqual(show, []);
assert.strictEqual(clip(video, ['bay.mov', 'sky.mp4'], show), '');
assert.strictEqual(video.loop, false);
assert.deepEqual(show, [0]);
console.log('test-home-dynamic.js passed');
