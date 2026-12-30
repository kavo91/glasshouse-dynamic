/* The bar and the Home row share the cover tile. No live devices or network. */
var assert = require('assert');
var fs = require('fs');
var os = require('os');
var path = require('path');
var bar = require('../server/lib/habar');
var item = { id: 'cover.shade' };
function cover(state, pct) {
  return { ok: true, state: state, attributes: { device_class: 'blind', current_position: pct, supported_features: 15 } };
}
function tile(state, pct) { return bar.formatTile(item, cover(state, pct), ''); }
var closed = tile('closed', 0);
assert.strictEqual(closed.valueText, 'Closed');
assert.strictEqual(closed.active, false);
assert.strictEqual(closed.pct, 0);
assert.strictEqual(closed.canPosition, true);
assert.strictEqual(closed.canStop, true);
assert.strictEqual(tile('closed').valueText, 'Closed');
assert.strictEqual(tile('closing', 0).valueText, 'Closing \u00b7 0%');
assert.strictEqual(tile('opening', 0).valueText, 'Opening \u00b7 0%');
assert.strictEqual(tile('open', 44).valueText, 'Open \u00b7 44%');
assert.strictEqual(tile('open', 100).valueText, 'Open \u00b7 100%');
assert.strictEqual(tile('open').valueText, 'Open');
assert.strictEqual(tile('closed', 6).valueText, 'Closed \u00b7 6%');
assert.strictEqual(bar.formatTile(item, null, 'offline').valueText, 'Unavailable');
var held = bar.formatTile({ id: item.id, control: false }, cover('closed', 0), '');
assert.strictEqual(held.valueText, 'Closed');
assert.strictEqual(held.adjustable, false);
assert.strictEqual(held.viewOnly, true);
var dir = path.join(os.tmpdir(), 'gh-cover-test-' + process.pid), calls = [];
fs.mkdirSync(dir);
try {
  bar.init({ stateDir: dir, haEntity: {
    configured: function () { return true; },
    read: function (id, cb) { cb(cover(calls.length ? 'opening' : 'closed', 0)); },
    callService: function (domain, action, data, cb) {
      calls.push([domain, action, data.entity_id]);
      cb({ ok: true });
    }
  } });
  assert.ok(bar.saveConfig([item]).ok);
  var result;
  bar.act(item.id, 'toggle', null, function (r) { result = r; });
  assert.deepEqual(calls, [['cover', 'open_cover', item.id]]);
  assert.ok(result && result.ok);
  assert.strictEqual(result.tile.state, 'opening');
} finally {
  bar.saveConfig([]);
  fs.rmdirSync(dir);
}
console.log('test-habar-cover-position.js passed');
