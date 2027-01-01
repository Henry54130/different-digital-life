// 遊戲規則，不碰畫面，test.js 直接測這裡。
(function (root) {
  const { EVENTS } = typeof module !== 'undefined' ? require('./events.js') : { EVENTS: root.EVENTS_DATA };
  const NAMES = ['林小宇', '陳品安', '王柏翰', '張雅婷', '黃子晴', '李承恩'];
  const BIRTH = 2008;
  const clamp = n => Math.max(0, Math.min(100, n));

  function newLife(random = Math.random) {
    const life = {
      name: NAMES[Math.floor(random() * NAMES.length)],
      shares: random() < 0.5,
      rich: random() < 0.5,
      death: 70 + Math.floor(random() * 21),
      privacy: 80, autonomy: 70,
      has: [], lost: {}, step: 0,
    };
    life.queue = EVENTS.filter(e => !e.onlyIf || life[e.onlyIf]);
    return life;
  }

  // 回傳不能選的原因，可以選就回傳空字串
  function blocked(life, option) {
    if (option.cost === 'rich' && !life.rich) return '家裡買不起';
    if (option.need && !life.has.includes(option.need)) return option.why;
    return '';
  }

  function choose(life, index) {
    const event = life.queue[life.step];
    const option = event && event.options[index];
    if (!option || blocked(life, option)) return null;
    const before = { privacy: life.privacy, autonomy: life.autonomy };
    life.privacy = clamp(life.privacy + (option.p || 0));
    life.autonomy = clamp(life.autonomy + (option.a || 0));
    // 只算扣掉的分數
    life.lost[event.id] = Math.max(0, before.privacy - life.privacy) + Math.max(0, before.autonomy - life.autonomy);
    if (option.has) life.has.push(option.has);
    life.step++;
    return { event, option, before };
  }

  function ending(life) {
    const has = k => life.has.includes(k);
    const phone = has('iphone') || has('android');
    const line = has('line') || has('contacts');
    const given = [];
    if (has('photo')) given.push('姓名', '生日', '週歲照片');
    if (has('iphone')) given.push('Apple 帳號');
    if (has('android')) given.push('Google 帳號');
    if (line) given.push('電話號碼');
    if (has('contacts')) given.push('通訊錄');
    if (has('windows')) given.push('Microsoft 帳號');
    if (has('mac') && !has('iphone')) given.push('Apple 帳號');
    given.push('孩子生病的照片');

    const guessed = [];
    if (has('photo')) guessed.push('你住在哪一區');
    if (phone) guessed.push('你幾點睡', '每天去哪裡');
    if (line) guessed.push('誰是你的同班同學');

    return { given, guessed, birth: BIRTH, died: BIRTH + life.death, age: life.death, action: action(life) };
  }

  // 扣分最多的事件給一件事；同分取比較早的。完全沒扣分就給備份。
  function action(life) {
    let worst = 'account', most = 0;
    for (const e of life.queue) {
      if ((life.lost[e.id] || 0) > most) { most = life.lost[e.id]; worst = e.id; }
    }
    if (worst === 'photo') return { text: '打開 Facebook 設定裡的「限制過去的貼文」，把以前的公開貼文改成只有朋友看得到。' };
    if (worst === 'phone') {
      return { text: life.has.includes('iphone')
        ? 'iPhone 到「設定、隱私權與安全性、追蹤」，關掉「允許 App 要求追蹤」。'
        : 'Android 到「設定、Google、廣告」，刪除廣告 ID。' };
    }
    if (worst === 'line') return { text: '到手機設定的 App 權限，關掉 LINE 的聯絡人權限。' };
    if (worst === 'computer') return { text: '用隨身碟試用 Linux Mint，不用刪掉原本的系統。', url: 'https://linuxmint.com/' };
    return { text: '用 Google 匯出把資料存一份到自己的硬碟。', url: 'https://takeout.google.com/' };
  }

  const api = { NAMES, BIRTH, newLife, blocked, choose, ending };
  if (typeof module !== 'undefined') module.exports = api;
  else root.RULES = api;
})(this);
