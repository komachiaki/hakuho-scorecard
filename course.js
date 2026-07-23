// 奈良白鳳カンツリークラブ コースデータ
//
// par / yards(Back・Regularティー)および攻め方メモは、images/コースガイド_数値.txt
// (ユーザーが現地の資料等から収集した実データ)を基にしています。レディースティーの
// 記載は元資料に無いため yards.ladies は含めていません(必要になれば追記してください)。
//
// image は images/h01.jpg 〜 h18.jpg にユーザー自身が用意した画像を配置済み。
//
// hazards は元資料では数値・注意点が notes 側にまとめて書かれていたため空欄にしています。
// 実際に回ってみて特に注意すべき点があれば hazards 側にも書き足してください。

const COURSE = {
  name: "奈良白鳳カンツリークラブ",
  location: "奈良県",
  holes: [
    { hole: 1, par: 4, yards: { back: 401, regular: 381 },
      hazards: "", image: "images/h01.jpg", notes: "第一打はセンター右へ。" },
    { hole: 2, par: 3, yards: { back: 221, regular: 190 },
      hazards: "", image: "images/h02.jpg", notes: "グリーンは奥から速く手前から攻めたい。" },
    { hole: 3, par: 4, yards: { back: 402, regular: 369 },
      hazards: "", image: "images/h03.jpg", notes: "左にハザードが多く距離を落としてでもフェアウェイキープ。" },
    { hole: 4, par: 4, yards: { back: 456, regular: 430 },
      hazards: "", image: "images/h04.jpg",
      notes: "HDCP1の難関ホール。\n第一打は右にハザードが多い為、センター右へ。" },
    { hole: 5, par: 3, yards: { back: 221, regular: 165 },
      hazards: "", image: "images/h05.jpg",
      notes: "グリーンは奥から速く手前から攻めたい。\n奥に付けると3パットは覚悟。" },
    { hole: 6, par: 5, yards: { back: 525, regular: 485 },
      hazards: "", image: "images/h06.jpg",
      notes: "第一打はセンター左へ。\n1本目のIPから奥の1本木まで200ヤード。" },
    { hole: 7, par: 4, yards: { back: 346, regular: 318 },
      hazards: "", image: "images/h07.jpg",
      notes: "第一打はIP付近をアイアンで刻むのがベター。\n220ヤード付近にクリークあり。1本木まで230ヤード。" },
    { hole: 8, par: 4, yards: { back: 458, regular: 385 },
      hazards: "", image: "images/h08.jpg",
      notes: "バンカー奥の一本木まで190ヤード。\n豪快にティーショット。" },
    { hole: 9, par: 4, yards: { back: 456, regular: 443 },
      hazards: "", image: "images/h09.jpg",
      notes: "第一打はセンター右へ。\nIPから奥の一本木まで180ヤード。\nグリーン手前のクリークに注意。" },
    { hole: 10, par: 4, yards: { back: 398, regular: 378 },
      hazards: "", image: "images/h10.jpg",
      notes: "前方の2段バンカーを越えるのに195ヤード必要。" },
    { hole: 11, par: 5, yards: { back: 561, regular: 507 },
      hazards: "", image: "images/h11.jpg",
      notes: "第一打はセンター左へ。\n第二打は左OBに注意。" },
    { hole: 12, par: 3, yards: { back: 161, regular: 150 },
      hazards: "", image: "images/h12.jpg",
      notes: "グリーンは奥から速い。\n左手前のバンカーは要注意。" },
    { hole: 13, par: 5, yards: { back: 563, regular: 541 },
      hazards: "", image: "images/h13.jpg",
      notes: "第一打は右前方の木の左へ。\n×印のポールから奥の木まで240ヤード。" },
    { hole: 14, par: 4, yards: { back: 368, regular: 357 },
      hazards: "", image: "images/h14.jpg",
      notes: "第一打は180ヤード以上で谷に落ちるのでその手前に。\n谷超えには280ヤード必要。" },
    { hole: 15, par: 4, yards: { back: 382, regular: 367 },
      hazards: "", image: "images/h15.jpg", notes: "第一打はセンター左へ豪快にティーショット。" },
    { hole: 16, par: 4, yards: { back: 431, regular: 407 },
      hazards: "", image: "images/h16.jpg",
      notes: "前方の木まで230ヤード。\nハザードに注意してティーショット。" },
    { hole: 17, par: 3, yards: { back: 203, regular: 182 },
      hazards: "", image: "images/h17.jpg", notes: "グリーン手前の2つのバンカーは要注意。" },
    { hole: 18, par: 5, yards: { back: 545, regular: 525 },
      hazards: "", image: "images/h18.jpg",
      notes: "第一打は前方の鉄塔狙い。\nIPからバンカーの手前の木まで265ヤード。" },
  ],
};

// Node/CommonJS からも読み込めるようにしておく(テスト用など)
if (typeof module !== "undefined" && module.exports) {
  module.exports = COURSE;
}
