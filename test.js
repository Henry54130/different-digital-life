const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const R = require('./rules.js');

// random 依序用在：名字、曬不曬、有沒有錢、壽命
const life = (shares, rich) => {
  const values = [0, shares ? 0 : 0.9, rich ? 0 : 0.9, 0];
  return R.newLife(() => values.shift());
};

test('開局', () => {
  const l = life(true, true);
  assert.deepStrictEqual([l.privacy, l.autonomy, l.queue.length], [80, 70, 5]);
  assert.strictEqual(life(false, true).queue[0].id, 'phone');
  assert.strictEqual(R.newLife(() => 0.999999).death, 90);
  assert.strictEqual(R.newLife(() => 0).death, 70);
});

test('灰色選項不能選', () => {
  const l = life(false, false);
  assert.strictEqual(R.blocked(l, l.queue[0].options[0]), '家裡買不起');
  assert.strictEqual(R.choose(l, 0), null);
  assert.strictEqual(l.step, 0);
  for (const i of [2, 2, 0]) R.choose(l, i);
  assert.strictEqual(R.choose(l, 2), null); // 沒選過 Linux
});

test('走完所有路線', () => {
  let routes = 0;
  const walk = (shares, rich, picks) => {
    const l = life(shares, rich);
    for (const i of picks) assert.ok(R.choose(l, i));
    if (l.step === l.queue.length) {
      routes++;
      assert.ok(l.privacy >= 0 && l.privacy <= 100 && l.autonomy >= 0 && l.autonomy <= 100);
      assert.ok(R.ending(l).action.text);
      return;
    }
    l.queue[l.step].options.forEach((o, i) => { if (!R.blocked(l, o)) walk(shares, rich, [...picks, i]); });
  };
  for (const s of [true, false]) for (const r of [true, false]) walk(s, r, []);
  assert.ok(routes > 100);
});

test('結局只列選過的，建議挑扣最多的事件', () => {
  const l = life(false, true);
  for (const i of [2, 2, 2, 2]) R.choose(l, i); // 什麼都沒扣
  const e = R.ending(l);
  assert.deepStrictEqual(e.given, ['孩子生病的照片']);
  assert.deepStrictEqual(e.guessed, []);
  assert.strictEqual(e.action.url, 'https://takeout.google.com/');

  const m = life(true, true);
  for (const i of [0, 0, 0, 0, 0]) R.choose(m, i); // 帳號事件扣 15 最多
  assert.deepStrictEqual(R.ending(m).given, ['姓名', '生日', '週歲照片', 'Apple 帳號', '電話號碼', '通訊錄', 'Microsoft 帳號', '孩子生病的照片']);
  assert.strictEqual(R.ending(m).guessed.length, 4);
  assert.strictEqual(R.ending(m).action.url, 'https://takeout.google.com/');

  const n = life(false, true);
  for (const i of [1, 2, 2, 2]) R.choose(n, i);
  assert.match(R.ending(n).action.text, /^Android/);
});

test('字體包含所有用到的字（失敗就重做字體）', () => {
  const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
  const have = new Set(read('font/chars.txt'));
  const need = ['index.html', 'events.js', 'rules.js', 'app.js'].map(read).join('');
  const missing = [...new Set(need)].filter(c => !/[\n\r\t]/.test(c) && !have.has(c));
  assert.deepStrictEqual(missing, []);
});
