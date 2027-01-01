# 數位命運

關於隱私和數位自主權的人生模擬小遊戲。純 HTML、CSS、JavaScript，不用安裝、不用編譯，遊戲本身不連任何外部網站。

## 在本機打開

    python3 -m http.server

再用瀏覽器開 http://localhost:8000/ 。直接點 `index.html` 也能玩，但有些瀏覽器會讀不到字體。

## 加事件

在 `events.js` 的 `EVENTS` 加一筆，欄位說明在檔案開頭。結局要用到新的選擇時，改 `rules.js` 的 `ending` 和 `action`。改完重做字體，再跑測試。

## 重做字體

需要 [fontTools](https://github.com/fonttools/fonttools) 和 [Noto Serif TC](https://github.com/google/fonts/tree/main/ofl/notoseriftc) 的 TTF 檔：

    python3 tools/make_font.py 路徑/NotoSerifTC.ttf

## 跑測試

    node --test

## 授權

程式見 `LICENSE`。`font/serif.woff` 是 Noto Serif TC 的子集，依 SIL Open Font License 1.1 授權，見 `font/OFL.txt`。
