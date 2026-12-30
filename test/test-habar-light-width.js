/* A mixed Home Assistant row scrolls to measured edges. No browser or TV needed. */
var assert = require('assert');
var fs = require('fs');
var path = require('path');
var vm = require('vm');
function page(name) {
  return fs.readFileSync(path.join(__dirname, '..', 'server', 'assets', name + '.html'), 'utf8');
}
var home = page('home'), bar = page('habar');
assert.ok(/\.tile\.ha\.dom-light\{width:156px/.test(home));
assert.ok(/\.tile\.dom-light\{width:168px/.test(bar));
var begin = bar.indexOf('  var tileLefts ='), end = bar.indexOf('  function render(skipScroll)', begin);
assert.ok(begin > 0 && end > begin);
var el = { bar: {style:{}}, head: {style:{}}, row: {style:{}} };
var c = { ROOM:1728, shift:0, focus:0, $:function (id) { return el[id]; },
  setFocus:function (i) { c.focus = i; } };
vm.runInNewContext(bar.slice(begin, end), c);
function measure(widths) {
  var x = 0;
  c.tiles = widths.map(function (width) {
    var tile = {offsetLeft:x, offsetWidth:width};
    x += width + 22;
    return tile;
  });
  c.measureRow(c.tiles);
  assert.strictEqual(c.maxShift, Math.max(0, x - 22 - c.ROOM));
  for (var i = 0; i < widths.length; i++) {
    c.focus = i;
    c.scrollToFocus();
    assert.ok(c.tiles[i].offsetLeft >= c.shift);
    assert.ok(c.tiles[i].offsetLeft + widths[i] <= c.shift + c.ROOM);
  }
}
measure([168,168,168,168,168,228,228,228,228,228,228]);
assert.strictEqual(c.shift, c.maxShift);
c.slide(-1);
assert.strictEqual(c.shift, 570);
c.slide(1);
assert.strictEqual(c.shift, c.maxShift);
measure([228,168,228,168,228,168,228,168,228,168,228]);
c.scrollTo(0);
c.slide(1);
assert.strictEqual(c.shift, 250);
c.slide(1);
assert.strictEqual(c.shift, 440);
c.slide(-1);
assert.strictEqual(c.shift, 250);
measure([168,228]);
assert.strictEqual(c.shift, 0);
c.slide(-1);
assert.strictEqual(c.focus, 0);
measure([440]);
measure([]);
console.log('test-habar-light-width.js passed');
