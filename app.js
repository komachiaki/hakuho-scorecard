(function () {
  "use strict";

  var STORAGE_KEY_ROUNDS = "hakuho_cc_rounds";
  var STORAGE_KEY_CURRENT = "hakuho_cc_current_round_id";

  var HOLES = COURSE.holes; // 18 holes, see course.js
  var NUM_HOLES = HOLES.length;
  var NUM_PLAYERS = 4;

  // ---------- ストレージ ----------

  function getRounds() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY_ROUNDS);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      console.error("ラウンドデータの読み込みに失敗しました", e);
      return [];
    }
  }

  function saveRounds(rounds) {
    localStorage.setItem(STORAGE_KEY_ROUNDS, JSON.stringify(rounds));
  }

  function getCurrentRoundId() {
    return localStorage.getItem(STORAGE_KEY_CURRENT);
  }

  function setCurrentRoundId(id) {
    localStorage.setItem(STORAGE_KEY_CURRENT, id);
  }

  function getCurrentRound() {
    var id = getCurrentRoundId();
    if (!id) return null;
    var rounds = getRounds();
    for (var i = 0; i < rounds.length; i++) {
      if (rounds[i].id === id) return rounds[i];
    }
    return null;
  }

  function persistRound(round) {
    round.updatedAt = new Date().toISOString();
    var rounds = getRounds();
    var idx = rounds.findIndex(function (r) { return r.id === round.id; });
    if (idx >= 0) rounds[idx] = round;
    else rounds.push(round);
    saveRounds(rounds);
  }

  function makeEmptyScores() {
    var scores = [];
    for (var p = 0; p < NUM_PLAYERS; p++) {
      scores.push(new Array(NUM_HOLES).fill(0));
    }
    return scores;
  }

  function createRound(players, date) {
    var round = {
      id: "r" + Date.now() + "-" + Math.random().toString(36).slice(2, 8),
      date: date,
      course: COURSE.name,
      players: players,
      scores: makeEmptyScores(),
      lastHole: 1,
      updatedAt: new Date().toISOString(),
    };
    persistRound(round);
    setCurrentRoundId(round.id);
    return round;
  }

  // ---------- 画面切り替え ----------

  var state = { view: "view-score" };

  function switchView(viewId) {
    state.view = viewId;
    document.querySelectorAll(".view").forEach(function (el) {
      el.classList.toggle("is-active", el.id === viewId);
    });
    document.querySelectorAll(".tab-btn").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.dataset.view === viewId);
    });
    renderCurrentView();
  }

  function renderCurrentView() {
    if (state.view === "view-score") renderScoreView();
    else if (state.view === "view-summary") renderSummaryView();
    else if (state.view === "view-round") renderRoundView();
    else if (state.view === "view-rules") renderRulesView();
  }

  // ---------- スコア画面 ----------

  function toParLabel(diff) {
    if (diff === 0) return "E";
    return diff > 0 ? "+" + diff : String(diff);
  }

  function renderScoreView() {
    var round = getCurrentRound();
    var notice = document.getElementById("no-round-notice");
    var content = document.getElementById("score-content");

    if (!round) {
      notice.hidden = false;
      content.hidden = true;
      return;
    }
    notice.hidden = true;
    content.hidden = false;

    var holeIdx = (round.lastHole || 1) - 1;
    var holeData = HOLES[holeIdx];

    document.getElementById("hole-number").textContent = holeData.hole;
    document.getElementById("hole-par").textContent = holeData.par;
    document.getElementById("hole-yards").textContent =
      holeData.yards.regular + "y (back " + holeData.yards.back + "y / ladies " + holeData.yards.ladies + "y)";

    var hazardsEl = document.getElementById("hole-hazards");
    if (holeData.hazards) {
      hazardsEl.hidden = false;
      hazardsEl.textContent = "⚠ " + holeData.hazards;
    } else {
      hazardsEl.hidden = true;
    }

    document.getElementById("hole-prev").disabled = holeIdx === 0;
    document.getElementById("hole-next").disabled = holeIdx === NUM_HOLES - 1;

    var cap = holeData.par * 2;
    var rowsEl = document.getElementById("player-rows");
    rowsEl.innerHTML = "";

    for (var p = 0; p < NUM_PLAYERS; p++) {
      var score = round.scores[p][holeIdx];
      var isCapped = score >= cap && score > 0;

      var row = document.createElement("div");
      row.className = "player-row" + (isCapped ? " is-capped" : "");

      var nameEl = document.createElement("div");
      nameEl.className = "player-name";
      nameEl.textContent = round.players[p];
      row.appendChild(nameEl);

      var minusBtn = document.createElement("button");
      minusBtn.className = "score-btn minus";
      minusBtn.textContent = "−";
      minusBtn.disabled = score <= 0;
      minusBtn.addEventListener("click", (function (playerIdx) {
        return function () { changeScore(playerIdx, holeIdx, -1); };
      })(p));
      row.appendChild(minusBtn);

      var valueEl = document.createElement("div");
      valueEl.className = "score-value" + (score === 0 ? " unset" : "");
      valueEl.textContent = score === 0 ? "-" : score;
      row.appendChild(valueEl);

      var plusBtn = document.createElement("button");
      plusBtn.className = "score-btn plus";
      plusBtn.textContent = "+";
      plusBtn.disabled = score >= cap;
      plusBtn.addEventListener("click", (function (playerIdx) {
        return function () { changeScore(playerIdx, holeIdx, 1); };
      })(p));
      row.appendChild(plusBtn);

      if (isCapped) {
        var capLabel = document.createElement("div");
        capLabel.className = "cap-label";
        capLabel.textContent = "ダブルパー上限に到達 → 拾い上げてください";
        row.appendChild(capLabel);
      }

      rowsEl.appendChild(row);
    }
  }

  function changeScore(playerIdx, holeIdx, delta) {
    var round = getCurrentRound();
    if (!round) return;
    var holeData = HOLES[holeIdx];
    var cap = holeData.par * 2;
    var current = round.scores[playerIdx][holeIdx];
    var next = current + delta;
    if (next < 0) next = 0;
    if (next > cap) next = cap;
    round.scores[playerIdx][holeIdx] = next;
    persistRound(round);
    renderScoreView();
  }

  function goToHole(holeNumber) {
    var round = getCurrentRound();
    if (!round) return;
    if (holeNumber < 1 || holeNumber > NUM_HOLES) return;
    round.lastHole = holeNumber;
    persistRound(round);
    renderScoreView();
  }

  // ---------- 集計画面 ----------

  function computeTotals(round) {
    var results = [];
    for (var p = 0; p < NUM_PLAYERS; p++) {
      var strokes = 0, par = 0, holesPlayed = 0;
      for (var h = 0; h < NUM_HOLES; h++) {
        var s = round.scores[p][h];
        if (s > 0) {
          strokes += s;
          par += HOLES[h].par;
          holesPlayed++;
        }
      }
      results.push({
        index: p,
        name: round.players[p],
        strokes: strokes,
        toPar: strokes - par,
        holesPlayed: holesPlayed,
      });
    }
    return results;
  }

  function renderSummaryView() {
    var round = getCurrentRound();
    var noRound = document.getElementById("summary-no-round");
    var content = document.getElementById("summary-content");

    if (!round) {
      noRound.hidden = false;
      content.hidden = true;
      return;
    }
    noRound.hidden = true;
    content.hidden = false;

    var totals = computeTotals(round);
    var ranked = totals.slice().sort(function (a, b) {
      if (a.holesPlayed === 0 && b.holesPlayed === 0) return 0;
      if (a.holesPlayed === 0) return 1;
      if (b.holesPlayed === 0) return -1;
      return a.strokes - b.strokes;
    });

    var tbody = document.getElementById("summary-tbody");
    tbody.innerHTML = "";
    ranked.forEach(function (r, i) {
      var tr = document.createElement("tr");
      var rankText = r.holesPlayed === 0 ? "-" : String(i + 1);
      tr.innerHTML =
        "<td>" + rankText + "</td>" +
        "<td>" + escapeHtml(r.name) + "</td>" +
        "<td>" + (r.holesPlayed === 0 ? "-" : r.strokes) + "</td>" +
        "<td>" + (r.holesPlayed === 0 ? "-" : toParLabel(r.toPar)) + "</td>";
      tbody.appendChild(tr);
    });

    renderDetailTable(round);
  }

  function renderDetailTable(round) {
    var thead = document.getElementById("detail-thead");
    var tbody = document.getElementById("detail-tbody");

    var headRow1 = "<tr><th>H</th>";
    var headRow2 = "<tr><th>Par</th>";
    for (var h = 0; h < NUM_HOLES; h++) {
      headRow1 += "<th>" + HOLES[h].hole + "</th>";
      headRow2 += "<th class=\"par-cell\">" + HOLES[h].par + "</th>";
    }
    headRow1 += "<th>計</th></tr>";
    headRow2 += "<th class=\"par-cell\">" + HOLES.reduce(function (a, hh) { return a + hh.par; }, 0) + "</th></tr>";
    thead.innerHTML = headRow1 + headRow2;

    tbody.innerHTML = "";
    for (var p = 0; p < NUM_PLAYERS; p++) {
      var tr = document.createElement("tr");
      var rowHtml = "<td>" + escapeHtml(round.players[p]) + "</td>";
      var total = 0;
      for (var h2 = 0; h2 < NUM_HOLES; h2++) {
        var s = round.scores[p][h2];
        var par = HOLES[h2].par;
        var cls = "";
        if (s > 0) {
          total += s;
          if (s < par) cls = "under-par";
          else if (s > par) cls = "over-par";
        }
        rowHtml += "<td class=\"" + cls + "\">" + (s > 0 ? s : "-") + "</td>";
      }
      rowHtml += "<td><strong>" + (total > 0 ? total : "-") + "</strong></td>";
      tr.innerHTML = rowHtml;
      tbody.appendChild(tr);
    }
  }

  // ---------- ラウンド管理画面 ----------

  function renderRoundView() {
    var listEl = document.getElementById("saved-rounds-list");
    var rounds = getRounds().slice().sort(function (a, b) {
      return new Date(b.updatedAt) - new Date(a.updatedAt);
    });

    if (rounds.length === 0) {
      listEl.innerHTML = '<p class="muted">保存済みのラウンドはありません。</p>';
      return;
    }

    listEl.innerHTML = "";
    rounds.forEach(function (r) {
      var item = document.createElement("div");
      item.className = "saved-round-item";
      var totals = computeTotals(r);
      var playedAny = totals.some(function (t) { return t.holesPlayed > 0; });
      item.innerHTML =
        '<div class="info">' +
          "<div>" + escapeHtml(r.date || "") + (r.id === getCurrentRoundId() ? "(表示中)" : "") + "</div>" +
          '<div class="players">' + r.players.map(escapeHtml).join(" / ") + "</div>" +
          '<div class="players">' + (playedAny ? "入力あり" : "未入力") + "</div>" +
        "</div>";
      var openBtn = document.createElement("button");
      openBtn.className = "btn-secondary";
      openBtn.textContent = "開く";
      openBtn.addEventListener("click", function () {
        setCurrentRoundId(r.id);
        switchView("view-score");
      });
      item.appendChild(openBtn);
      listEl.appendChild(item);
    });
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  // ---------- ルール画面 ----------

  function renderRulesView() {
    var el = document.getElementById("rules-content");
    if (el.dataset.rendered) return; // 静的コンテンツなので一度だけ描画
    var html = "";
    RULES.forEach(function (section) {
      html += "<h2>" + escapeHtml(section.title) + "</h2><ul>";
      section.items.forEach(function (item) {
        html += "<li>" + escapeHtml(item) + "</li>";
      });
      html += "</ul>";
    });
    el.innerHTML = html;
    el.dataset.rendered = "1";
  }

  // ---------- 初期化 ----------

  function initTabs() {
    document.querySelectorAll(".tab-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        switchView(btn.dataset.view);
      });
    });
  }

  function initHoleNav() {
    document.getElementById("hole-prev").addEventListener("click", function () {
      var round = getCurrentRound();
      if (round) goToHole((round.lastHole || 1) - 1);
    });
    document.getElementById("hole-next").addEventListener("click", function () {
      var round = getCurrentRound();
      if (round) goToHole((round.lastHole || 1) + 1);
    });
  }

  function initNewRoundForm() {
    var form = document.getElementById("new-round-form");
    var dateInput = document.getElementById("round-date");
    var today = new Date();
    dateInput.value = today.toISOString().slice(0, 10);

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var defaults = ["A", "B", "C", "D"];
      var players = defaults.map(function (def, i) {
        var val = document.getElementById("player-name-" + i).value.trim();
        return val || def;
      });
      createRound(players, dateInput.value);
      form.reset();
      dateInput.value = today.toISOString().slice(0, 10);
      switchView("view-score");
    });
  }

  function initOfflineBadge() {
    var badge = document.getElementById("offline-badge");
    function update() {
      badge.hidden = navigator.onLine;
    }
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    update();
  }

  function initServiceWorker() {
    if (!("serviceWorker" in navigator)) return;
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function (err) {
        console.error("Service Worker の登録に失敗しました", err);
      });
    });
  }

  function init() {
    initTabs();
    initHoleNav();
    initNewRoundForm();
    initOfflineBadge();
    initServiceWorker();
    switchView(getCurrentRound() ? "view-score" : "view-round");
  }

  document.addEventListener("DOMContentLoaded", init);
})();
