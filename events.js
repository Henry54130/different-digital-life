// 事件資料。加事件改這裡，改完要重做字體（見 README）。
// option：p 隱私、a 自主權、text 後果、has 記下「做過什麼」給結局用
// cost：'rich' 沒錢的家庭不能選；need：要先有某個 has
const EVENTS = [
  {
    id: 'photo', age: '1 歲，2009 年', title: '你的第一張照片',
    body: '爸媽把你滿週歲的照片放上 Facebook。姓名、生日、在哪裡慶生，都寫在上面。你還不會講話。',
    onlyIf: 'shares',
    options: [{ label: '繼續', p: -8, has: 'photo' }],
    fact: '英國的 Barclays 銀行在 2018 年預測，到了 2030 年，年輕人遇到的身分詐騙會有三分之二跟爸媽曬小孩有關。',
    source: 'https://www.bbc.com/news/education-44153754',
    other: '只傳給家人的私人相簿',
  },
  {
    id: 'phone', age: '10 歲，2018 年', title: '第一支手機',
    body: '你終於有手機了。開機第一件事，是登入帳號。',
    options: [
      { label: '用 iPhone', p: -3, a: -8, cost: 'rich', has: 'iphone' },
      { label: '用爸爸換下來的 Android', p: -8, a: -4, has: 'android' },
      { label: '先不要手機', text: '同學約打球，你隔天才知道' },
    ],
    fact: '2021 年的研究發現，兩種手機放著不用，平均每 4 分半鐘還是會傳一次資料回 Apple 或 Google。',
    source: 'https://www.tcd.ie/news_events/articles/new-study-raises-fresh-privacy-concerns-about-apple-and-google-mobile-phones/',
    other: 'GrapheneOS，不綁 Google 帳號的 Android',
  },
  {
    id: 'line', age: '13 歲，2021 年', title: '全班都在群組裡',
    body: '停課第一天，老師把作業發在 LINE 群組。LINE 問能不能讀你的通訊錄。',
    options: [
      { label: '加入，通訊錄也給', p: -8, text: '朋友的電話也一起交出去', has: 'contacts' },
      { label: '加入，不給通訊錄', p: -4, text: '要自己一個一個加好友', has: 'line' },
      { label: '不加入，請老師另外通知', text: '你每次都最後一個知道' },
    ],
    fact: 'LINE 的 Android 版有 6 個追蹤器。',
    source: 'https://reports.exodus-privacy.eu.org/en/reports/jp.naver.line.android/latest/',
    other: 'Signal',
  },
  {
    id: 'computer', age: '18 歲，2026 年', title: '上大學的第一台電腦',
    body: '新電腦打開，第一個畫面就要你登入。',
    options: [
      { label: 'Windows', a: -6, text: '系上的軟體都能用', has: 'windows' },
      { label: 'Mac', a: -8, text: '比較貴', cost: 'rich', has: 'mac' },
      { label: '把 Windows 換成 Linux', a: 10, text: '花掉兩個週末，有一套系上的軟體不能用。你順便學會了自己備份', has: 'linux' },
    ],
    fact: '個人用的 Windows 11，第一次設定一定要連網路、登入 Microsoft 帳戶。',
    source: 'https://www.microsoft.com/zh-tw/windows/windows-11-specifications',
    other: 'Linux Mint',
  },
  {
    id: 'account', age: '31 歲，2039 年，推測', title: '帳號沒了',
    body: '孩子生病，你拍照傳給醫生。兩天後，帳號被停用，信箱、照片、聯絡人全部打不開。你申訴，對方說維持原決定。',
    options: [
      { label: '再申訴一次', a: -15, text: '沒有用' },
      { label: '全部重新開始', a: -10, text: '十年的照片沒了' },
      { label: '拿出自己的備份', a: 5, need: 'linux', why: '你以前沒有留備份' },
    ],
    fact: '美國一位爸爸遇過一樣的事。警察查完說沒有犯罪，Google 還是沒把帳號還他。',
    source: 'https://gizmodo.com/google-csam-photodna-1849440471',
    other: '用 Nextcloud 自己存一份照片',
  },
];

const LINKED = {
  fact: '只要知道 4 個時間和地點，就能從 150 萬人的手機位置紀錄裡認出 95% 的人。',
  source: 'https://www.nature.com/articles/srep01376',
};

if (typeof module !== 'undefined') module.exports = { EVENTS, LINKED };
else this.EVENTS_DATA = EVENTS;
