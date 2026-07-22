// 白鳳カントリー倶楽部(奈良) コースデータ
//
// par / yards(ヤーデージ)は UNIMAT GOLF 公式サイトのコースガイドを基にした実データです
// (https://www.unimat-golf.jp/hakuho/course/, 2026-07 時点)。
// ※ 同サイトには A/B 2種類のティー位置が掲載されていますが、ここでは代表値として
//   「A」側の距離を back/regular/ladies に割り当てています。実際にラウンドする
//   ティー位置と合っているか、当日までに公式サイトで再確認してください。
//
// hazards(ハザードの種類・ドッグレッグの向きなど)も同じ公式コースガイドに掲載されている
// 各ホールの一言紹介文を基にしていますが、著作権に配慮し原文の引用ではなく事実を
// 自分の言葉で要約したものです。実際に回ってみて気づいた点はnotesに書き足してください。
// なお同名に似た別のゴルフ場(奈良白鳳カンツリークラブ / narahaku.com)と混同しないよう
// 注意してください(このデータはUNIMAT GOLFの「白鳳カントリー倶楽部」のもの)。
//
// image は空欄のテンプレートです。SPEC 11章の通り、コース画像は著作物のため公式サイトから
// 転載せず、自分で撮った写真か模式図を images/ に置いてパスを指定してください。
//
// コース全体の傾向(公式サイトより): 場内に約126個のバンカーがあり、池を絡めた
// 戦略的なホール設計が特徴。

const COURSE = {
  name: "白鳳カントリー倶楽部",
  location: "奈良県",
  holes: [
    { hole: 1, par: 4, yards: { back: 377, regular: 350, ladies: 300 },
      hazards: "両サイドOB。出だしのホールなので方向重視で", image: "images/h01.jpg", notes: "" },
    { hole: 2, par: 4, yards: { back: 383, regular: 366, ladies: 337 },
      hazards: "左へ約90度曲がるドッグレッグ、打ち下ろし", image: "images/h02.jpg", notes: "" },
    { hole: 3, par: 3, yards: { back: 150, regular: 137, ladies: 115 },
      hazards: "2グリーン・2ティー方式", image: "images/h03.jpg", notes: "使用するティー/グリーンで距離感が変わるので当日確認" },
    { hole: 4, par: 5, yards: { back: 558, regular: 534, ladies: 387 },
      hazards: "左ドッグレッグ、打ち下ろしのロングホール", image: "images/h04.jpg", notes: "" },
    { hole: 5, par: 4, yards: { back: 401, regular: 374, ladies: 325 },
      hazards: "右ドッグレッグ、右サイドに池", image: "images/h05.jpg", notes: "" },
    { hole: 6, par: 3, yards: { back: 191, regular: 171, ladies: 137 },
      hazards: "グリーン周りに多数のバンカー", image: "images/h06.jpg", notes: "" },
    { hole: 7, par: 5, yards: { back: 519, regular: 504, ladies: 391 },
      hazards: "緩い左ドッグレッグ、打ち下ろしのロングホール", image: "images/h07.jpg", notes: "" },
    { hole: 8, par: 4, yards: { back: 405, regular: 374, ladies: 296 },
      hazards: "", image: "images/h08.jpg", notes: "コース内HDCP第1位(公式ハンディキャップ表より)。最も難しいホールとされる" },
    { hole: 9, par: 4, yards: { back: 416, regular: 390, ladies: 323 },
      hazards: "フェアウェイ両サイドが林", image: "images/h09.jpg", notes: "" },
    { hole: 10, par: 4, yards: { back: 396, regular: 366, ladies: 301 },
      hazards: "右サイドOB", image: "images/h10.jpg", notes: "" },
    { hole: 11, par: 3, yards: { back: 164, regular: 133, ladies: 109 },
      hazards: "グリーン手前に池(池越えのショートホール、距離は短め)", image: "images/h11.jpg", notes: "" },
    { hole: 12, par: 4, yards: { back: 359, regular: 315, ladies: 299 },
      hazards: "フェアウェイ両サイドにバンカー", image: "images/h12.jpg", notes: "" },
    { hole: 13, par: 4, yards: { back: 400, regular: 377, ladies: 264 },
      hazards: "やや打ち上げ", image: "images/h13.jpg", notes: "" },
    { hole: 14, par: 5, yards: { back: 525, regular: 505, ladies: 405 },
      hazards: "セカンドショット地点から緩やかに右へドッグレッグするロングホール", image: "images/h14.jpg", notes: "" },
    { hole: 15, par: 4, yards: { back: 379, regular: 350, ladies: 317 },
      hazards: "ストレートなホール(大きなハザードは少ない)", image: "images/h15.jpg", notes: "" },
    { hole: 16, par: 3, yards: { back: 208, regular: 175, ladies: 123 },
      hazards: "グリーン手前に池(池越えのショートホール)", image: "images/h16.jpg", notes: "" },
    { hole: 17, par: 5, yards: { back: 547, regular: 523, ladies: 412 },
      hazards: "ラテラルウォーターハザード(池)が連続するロングホール", image: "images/h17.jpg", notes: "" },
    { hole: 18, par: 4, yards: { back: 427, regular: 399, ladies: 303 },
      hazards: "距離のあるミドルホール", image: "images/h18.jpg", notes: "フェアウェイキープが鍵" },
  ],
};

// Node/CommonJS からも読み込めるようにしておく(テスト用など)
if (typeof module !== "undefined" && module.exports) {
  module.exports = COURSE;
}
