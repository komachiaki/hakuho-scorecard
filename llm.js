// Anthropic API 呼び出し(オンライン時のみ)
//
// ブラウザから直接 https://api.anthropic.com/v1/messages を叩く。
// 必須ヘッダ: anthropic-dangerous-direct-browser-access: true (無いとCORSで失敗)
// APIキーは設定画面でlocalStorageに保存したものを使う。コードには一切書かない。

(function (global) {
  "use strict";

  var API_URL = "https://api.anthropic.com/v1/messages";
  var MODEL = "claude-sonnet-5";
  var ANTHROPIC_VERSION = "2023-06-01";

  var SYSTEM_PROMPT =
    "あなたはゴルフのアドバイザーです。ユーザーから渡される、日本のゴルフ場の特定ホールに関する" +
    "静的なコースデータ(par・距離・ハザード・メモ)をもとに、コースマネジメントやクラブ選択の" +
    "アドバイスを日本語で簡潔に回答してください。" +
    "これは事前登録された静的な情報のみに基づく回答であり、当日の風向き・風速・ライ(球の状態)・" +
    "グリーンの実際のコンディションなどは一切反映されていません。その旨を踏まえた参考意見として答え、" +
    "実際のプレーでは自身の目と経験で最終判断するよう伝えてください。";

  function isOnline() {
    return typeof navigator !== "undefined" ? navigator.onLine : true;
  }

  function buildHoleContext(hole) {
    if (!hole) return "";
    var yardsParts = [];
    if (hole.yards.back != null) yardsParts.push("back " + hole.yards.back + "y");
    yardsParts.push("regular " + hole.yards.regular + "y");
    if (hole.yards.ladies != null) yardsParts.push("ladies " + hole.yards.ladies + "y");

    var lines = [
      "ホール " + hole.hole + " / Par " + hole.par,
      "距離: " + yardsParts.join(" / "),
      "ハザード: " + (hole.hazards || "特になし"),
      "メモ: " + (hole.notes || "特になし"),
    ];
    return lines.join("\n");
  }

  // question: string, hole: course.js の1ホール分オブジェクト, apiKey: string
  // 戻り値: Promise<string>(回答テキスト)
  async function askAboutHole(question, hole, apiKey) {
    if (!apiKey) {
      throw new Error("APIキーが設定されていません。「設定」タブで入力してください。");
    }
    if (!isOnline()) {
      throw new Error("オフラインのためLLM相談は利用できません。");
    }

    var userContent = buildHoleContext(hole) + "\n\n質問: " + question;

    var res = await fetch(API_URL, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": ANTHROPIC_VERSION,
        "anthropic-dangerous-direct-browser-access": "true",
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 800,
        system: SYSTEM_PROMPT,
        messages: [{ role: "user", content: userContent }],
      }),
    });

    if (!res.ok) {
      var errText = "";
      try { errText = (await res.json()).error.message; } catch (e) { errText = await res.text(); }
      throw new Error("APIエラー(" + res.status + "): " + errText);
    }

    var data = await res.json();
    var textBlock = (data.content || []).find(function (b) { return b.type === "text"; });
    if (!textBlock) {
      throw new Error("回答を取得できませんでした。");
    }
    return textBlock.text;
  }

  global.LLM = {
    isOnline: isOnline,
    buildHoleContext: buildHoleContext,
    askAboutHole: askAboutHole,
  };
})(window);
