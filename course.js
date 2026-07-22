// 白鳳カントリー倶楽部(奈良) コースデータ
//
// par / yards(ヤーデージ)は UNIMAT GOLF 公式サイトのコースガイドを基にした実データです
// (https://www.unimat-golf.jp/hakuho/course/, 2026-07 時点)。
// ※ 同サイトには A/B 2種類のティー位置が掲載されていますが、ここでは代表値として
//   「A」側の距離を back/regular/ladies に割り当てています。実際にラウンドする
//   ティー位置と合っているか、当日までに公式サイトで再確認してください。
//
// hazards / notes / image は空欄のテンプレートです。SPEC 11章の通り、コース画像は
// 著作物のため公式サイトから転載せず、自分で撮った写真か模式図を images/ に置いて
// パスを指定してください。hazards・notes も実際に回ってみた情報を書き足してください。

const COURSE = {
  name: "白鳳カントリー倶楽部",
  location: "奈良県",
  holes: [
    { hole: 1, par: 4, yards: { back: 377, regular: 350, ladies: 300 },
      hazards: "", image: "images/h01.jpg", notes: "" },
    { hole: 2, par: 4, yards: { back: 383, regular: 366, ladies: 337 },
      hazards: "", image: "images/h02.jpg", notes: "" },
    { hole: 3, par: 3, yards: { back: 150, regular: 137, ladies: 115 },
      hazards: "", image: "images/h03.jpg", notes: "" },
    { hole: 4, par: 5, yards: { back: 558, regular: 534, ladies: 387 },
      hazards: "", image: "images/h04.jpg", notes: "" },
    { hole: 5, par: 4, yards: { back: 401, regular: 374, ladies: 325 },
      hazards: "", image: "images/h05.jpg", notes: "" },
    { hole: 6, par: 3, yards: { back: 191, regular: 171, ladies: 137 },
      hazards: "", image: "images/h06.jpg", notes: "" },
    { hole: 7, par: 5, yards: { back: 519, regular: 504, ladies: 391 },
      hazards: "", image: "images/h07.jpg", notes: "" },
    { hole: 8, par: 4, yards: { back: 405, regular: 374, ladies: 296 },
      hazards: "", image: "images/h08.jpg", notes: "" },
    { hole: 9, par: 4, yards: { back: 416, regular: 390, ladies: 323 },
      hazards: "", image: "images/h09.jpg", notes: "" },
    { hole: 10, par: 4, yards: { back: 396, regular: 366, ladies: 301 },
      hazards: "", image: "images/h10.jpg", notes: "" },
    { hole: 11, par: 3, yards: { back: 164, regular: 133, ladies: 109 },
      hazards: "", image: "images/h11.jpg", notes: "" },
    { hole: 12, par: 4, yards: { back: 359, regular: 315, ladies: 299 },
      hazards: "", image: "images/h12.jpg", notes: "" },
    { hole: 13, par: 4, yards: { back: 400, regular: 377, ladies: 264 },
      hazards: "", image: "images/h13.jpg", notes: "" },
    { hole: 14, par: 5, yards: { back: 525, regular: 505, ladies: 405 },
      hazards: "", image: "images/h14.jpg", notes: "" },
    { hole: 15, par: 4, yards: { back: 379, regular: 350, ladies: 317 },
      hazards: "", image: "images/h15.jpg", notes: "" },
    { hole: 16, par: 3, yards: { back: 208, regular: 175, ladies: 123 },
      hazards: "", image: "images/h16.jpg", notes: "" },
    { hole: 17, par: 5, yards: { back: 547, regular: 523, ladies: 412 },
      hazards: "", image: "images/h17.jpg", notes: "" },
    { hole: 18, par: 4, yards: { back: 427, regular: 399, ladies: 303 },
      hazards: "18番は第3打が池越え", image: "images/h18.jpg", notes: "" },
  ],
};

// Node/CommonJS からも読み込めるようにしておく(テスト用など)
if (typeof module !== "undefined" && module.exports) {
  module.exports = COURSE;
}
