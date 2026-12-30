/* Both TV pages must fit eleven controls, with room for a light's three buttons. */
var assert = require('assert');
var fs = require('fs');
var path = require('path');
var vm = require('vm');
function page(name) {
  return fs.readFileSync(path.join(__dirname, '..', 'server', 'assets', name + '.html'), 'utf8');
}
var home = page('home'), bar = page('habar');
var homeSize = /\.tile\.ha\{width:(\d+)px;margin-right:(\d+)px;padding-left:(\d+)px/.exec(home);
var barSize = /#row \.tile:not\(\.wide\)\{width:(\d+)px;padding-left:(\d+)px/.exec(bar);
var gap = Number(/#row \.tile:not\(:last-child\)\{margin-right:(\d+)px/.exec(bar)[1]);
var homeWidth = Number(homeSize[1]), barWidth = Number(barSize[1]);
var room = 1920 - 2 * 96, view = 1920 - 2 * (90 + 22);
assert.ok((homeWidth + Number(homeSize[2])) * 11 <= view);
assert.ok(barWidth * 11 + gap * 10 <= room);
var controls = 32 + 3 * 29 + 2 * 4;
assert.ok(homeWidth - 2 * Number(homeSize[3]) - 2 >= controls);
assert.ok(barWidth - 2 * Number(barSize[2]) - 4 >= controls);

// Exercise the page's own measurement and focus code in one VM evaluation.
// On Node 0.10 a second call from the host sees a copy of primitive globals.
var begin = bar.indexOf('  var tileWidth ='), end = bar.indexOf('  function render(skipScroll)', begin);
assert.ok(begin > 0 && end > begin);
function run() {
  for (var i = 0; i < 16; i++) {
    tiles.push({offsetLeft:i * (width + gap), offsetWidth:width});
    measureRow(tiles);
    assert.strictEqual(maxShift, Math.max(0, (i + 1) * width + i * gap - ROOM));
    for (focus = 0; focus <= i; focus++) {
      scrollToFocus();
      assert.ok(tiles[focus].offsetLeft >= shift);
      assert.ok(tiles[focus].offsetLeft + width <= shift + ROOM);
    }
  }
}
var styles = {};
vm.runInNewContext(bar.slice(begin, end) + '\n(' + run.toString() + ')()', {
  assert:assert, width:barWidth, gap:gap, ROOM:room, tiles:[], shift:0, focus:0,
  $:function (name) { return {style:styles[name] || (styles[name] = {})}; }
});
console.log('test-habar-compact.js passed');
