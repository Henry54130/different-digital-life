(function () {
  const GAME_URL = 'https://henry54130.github.io/different-digital-life/';
  const screen = document.getElementById('screen');
  let life;

  // 建立元素；字串一律當文字放進去
  function el(tag, attrs, ...children) {
    const node = Object.assign(document.createElement(tag), attrs);
    node.append(...children.flat().filter(Boolean));
    return node;
  }
  const p = (className, ...c) => el('p', { className }, ...c);
  const button = (text, onclick, className = '') => el('button', { type: 'button', textContent: text, onclick, className });
  const link = (href, text) => el('a', { href, textContent: text, target: '_blank', rel: 'noopener noreferrer' });

  function show(...children) {
    screen.replaceChildren(...children.filter(Boolean));
    window.scrollTo(0, 0);
  }
  const band = text => el('h2', { className: 'band', textContent: text });
  const page = (...c) => el('div', { className: 'pad' }, ...c);
  const folio = () => p('folio', `${RULES.BIRTH} 年生，台灣`);
  const heading = (kicker, title) => [p('eyebrow kicker', kicker), el('h1', { className: 'title', textContent: title })];

  // 上方的分數；有 before 就從之前的分數開始
  function scores(before) {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    return el('div', { className: 'scores' }, [['隱私', 'privacy'], ['自主權', 'autonomy']].map(([label, key]) => {
      const to = life[key], from = before ? before[key] : to;
      const num = el('b', { textContent: to });
      const bar = el('span');
      bar.style.width = to + '%';
      if (from !== to && !still) {
        num.textContent = from;
        bar.animate([{ width: from + '%' }, { width: to + '%' }], 600);
        let start;
        const tick = now => {
          start ??= now;
          const t = Math.min(1, (now - start) / 600);
          num.textContent = Math.round(from + (to - from) * t);
          if (t < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }
      return el('div', {},
        el('span', { className: 'eyebrow', textContent: label }),
        num,
        before && el('span', { className: 'delta', textContent: to === from ? '沒有變' : `${to > from ? '+' : '−'}${Math.abs(to - from)}` }),
        el('i', {}, bar));
    }));
  }

  function home() {
    show(band('數位命運'), page(
      ...heading('一場人生模擬', '系統眼中的你'),
      p('lead', '從出生到過世，看看你的每一個選擇，讓系統知道了什麼。'),
      el('div', { className: 'choices' },
        p('folio', '不用登入，不記錄你選了什麼'),
        button('出生', birth, 'primary'))));
  }

  function birth() {
    life = RULES.newLife();
    const row = (label, text) => el('div', { className: 'row' }, el('h2', { className: 'eyebrow', textContent: label }), p('', text));
    show(band(life.name), scores(), page(
      folio(),
      ...heading('出生', '你出生了'),
      row('爸媽', life.shares ? '很愛把小孩的照片放上網' : '不愛把小孩的照片放上網'),
      row('家裡', life.rich ? '有錢' : '沒錢，有些東西買不起'),
      el('div', { className: 'choices' }, button('長大', event, 'primary'))));
  }

  function event() {
    const e = life.queue[life.step];
    show(band(life.name), scores(), page(
      folio(),
      ...heading(e.age, e.title),
      p('lead drop', e.body),
      el('div', { className: 'choices' }, e.options.map((o, i) => {
        const why = RULES.blocked(life, o);
        const b = button(o.label, () => result(i));
        if (why) { b.disabled = true; b.append(el('small', { textContent: why })); }
        return b;
      }))));
  }

  function result(index) {
    const done = RULES.choose(life, index);
    if (!done) return;
    const { event: e, option: o, before } = done;
    const more = el('div', { className: 'choices' });
    const last = life.step >= life.queue.length;
    more.append(button('然後呢', () => {
      const fact = el('div', {},
        el('div', { className: 'row' }, el('h2', { className: 'eyebrow', textContent: '事實' }), p('', e.fact, ' ', link(e.source, '來源'))),
        el('div', { className: 'row' }, el('h2', { className: 'eyebrow', textContent: '其他選擇' }), p('', e.other)));
      more.before(fact);
      more.replaceChildren(button(last ? '看結局' : '下一題', last ? ending : event, 'primary'));
      fact.scrollIntoView({ behavior: 'smooth' });
    }, 'primary'));
    show(band(life.name), scores(before), page(
      folio(),
      ...heading('你選了', o.label),
      o.text && p('lead', o.text),
      more));
  }

  function ending() {
    const end = RULES.ending(life);
    const years = `${life.name}，${end.birth} – ${end.died}`;
    const given = end.given.join('、');
    const guessed = end.guessed.join('、') || '這一局沒有';
    const row = (label, ...c) => el('div', { className: 'row' }, el('h2', { className: 'eyebrow', textContent: label }), p('', ...c));
    const image = shareImage(end, years, given, guessed);
    const share = button('分享這張圖', async () => {
      const file = await image;
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try { await navigator.share({ files: [file] }); return; }
        catch (err) { if (err.name === 'AbortError') return; }
      }
      const a = el('a', { href: URL.createObjectURL(file), download: file.name });
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    }, 'primary');
    show(el('div', { className: 'strip' }), scores(), page(
      el('h1', { className: 'story-title', textContent: '系統眼中的你' }),
      p('byline', years),
      p('byline', `活到 ${end.age} 歲，過世年齡是遊戲設定`),
      row('你直接給的', given),
      row('可以猜出來的', guessed),
      el('div', { className: 'linked' },
        el('h2', { className: 'eyebrow', textContent: '拼起來認出你的' }),
        p('', LINKED.fact, ' ', link(LINKED.source, '來源'))),
      row('現在就能做的一件事', end.action.text, ' ', end.action.url && link(end.action.url, end.action.url)),
      el('div', { className: 'choices' }, share, button('再活一次', birth))));
  }

  // 圖上只放角色的資料和遊戲網址
  async function shareImage(end, years, given, guessed) {
    const W = 1080, H = 1350, X = 80;
    const serif = size => `${size}px game-serif, serif`;
    const sans = (size, weight = 700) => `${weight} ${size}px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif`;
    await document.fonts.load(serif(40), '系統眼中的你' + years + given + guessed).catch(() => {});
    const canvas = el('canvas', { width: W, height: H });
    const g = canvas.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#000'; g.fillRect(0, 0, W, 36);
    g.textAlign = 'center';
    g.font = serif(100); g.fillText('系統眼中的你', W / 2, 190);
    g.font = sans(34); g.fillText(years, W / 2, 265);
    g.fillRect(X, 305, W - X * 2, 3);
    g.textAlign = 'left';
    let y = 380;
    // 中文沒有空格，照「、」分的項目換行
    const block = (label, text) => {
      g.font = sans(30); g.fillText(label, X, y); y += 66;
      g.font = serif(46);
      let line = '';
      for (const part of text.split(/(?<=、)/)) {
        if (line && g.measureText(line + part).width > W - X * 2) { g.fillText(line, X, y); y += 68; line = ''; }
        line += part;
      }
      g.fillText(line, X, y); y += 100;
    };
    block('你直接給的', given);
    block('可以猜出來的', guessed);
    [['隱私', life.privacy, X], ['自主權', life.autonomy, W / 2 + 20]].forEach(([label, value, x]) => {
      g.fillStyle = '#000'; g.font = sans(30); g.fillText(label, x, 1060);
      g.font = serif(110); g.fillText(value, x, 1170);
      g.fillStyle = '#e0e0e0'; g.fillRect(x, 1195, 420, 10);
      g.fillStyle = '#000'; g.fillRect(x, 1195, 4.2 * value, 10);
    });
    g.fillRect(0, H - 90, W, 90);
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = sans(30, 400);
    g.fillText(GAME_URL, W / 2, H - 34);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    return new File([blob], 'digital-life.png', { type: 'image/png' });
  }

  home();
})();
