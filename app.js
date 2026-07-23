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
    else if (state.view === "view-layup") renderLayupView();
    else if (state.view === "view-llm") renderLlmView();
    else if (state.view === "view-settings") renderSettingsView();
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
    var otherTees = [];
    if (holeData.yards.back != null) otherTees.push("back " + holeData.yards.back + "y");
    if (holeData.yards.ladies != null) otherTees.push("ladies " + holeData.yards.ladies + "y");
    document.getElementById("hole-yards").textContent =
      holeData.yards.regular + "y" + (otherTees.length ? " (" + otherTees.join(" / ") + ")" : "");

    var imageEl = document.getElementById("hole-image");
    if (holeData.image) {
      imageEl.hidden = false;
      imageEl.src = holeData.image;
      imageEl.onerror = function () { imageEl.hidden = true; };
    } else {
      imageEl.hidden = true;
    }

    var hazardsEl = document.getElementById("hole-hazards");
    if (holeData.hazards) {
      hazardsEl.hidden = false;
      hazardsEl.textContent = "⚠ " + holeData.hazards;
    } else {
      hazardsEl.hidden = true;
    }

    var notesEl = document.getElementById("hole-notes");
    if (holeData.notes) {
      notesEl.hidden = false;
      notesEl.textContent = "📝 " + holeData.notes;
    } else {
      notesEl.hidden = true;
    }

    document.getElementById("hole-prev").disabled = holeIdx === 0;
    document.getElementById("hole-next").disabled = holeIdx === NUM_HOLES - 1;

    var doublePar = holeData.par * 2;
    var rowsEl = document.getElementById("player-rows");
    rowsEl.innerHTML = "";

    for (var p = 0; p < NUM_PLAYERS; p++) {
      var score = round.scores[p][holeIdx];
      var isCapped = score >= doublePar && score > 0;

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
      plusBtn.disabled = score >= MAX_STROKES;
      plusBtn.addEventListener("click", (function (playerIdx) {
        return function () { changeScore(playerIdx, holeIdx, 1); };
      })(p));
      row.appendChild(plusBtn);

      if (isCapped) {
        var capLabel = document.createElement("div");
        capLabel.className = "cap-label";
        capLabel.textContent = "ダブルパーに到達しています(拾い上げの目安。続けて入力も可能)";
        row.appendChild(capLabel);
      }

      rowsEl.appendChild(row);
    }
  }

  var MAX_STROKES = 99; // ダブルパーは目安表示のみで入力はブロックしない。暴走防止の上限

  function changeScore(playerIdx, holeIdx, delta) {
    var round = getCurrentRound();
    if (!round) return;
    var current = round.scores[playerIdx][holeIdx];
    var next = current + delta;
    if (next < 0) next = 0;
    if (next > MAX_STROKES) next = MAX_STROKES;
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

  // ---------- 番手設定(レイアップ計算用) ----------

  var STORAGE_KEY_CLUBS = "hakuho_cc_clubs";

  function getClubs() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY_CLUBS);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      console.error("番手データの読み込みに失敗しました", e);
      return [];
    }
  }

  function saveClubs(clubs) {
    localStorage.setItem(STORAGE_KEY_CLUBS, JSON.stringify(clubs));
  }

  function renderSettingsView() {
    var clubs = getClubs();
    var listEl = document.getElementById("clubs-list");
    listEl.innerHTML = "";

    if (clubs.length === 0) {
      var p = document.createElement("p");
      p.className = "muted";
      p.textContent = "まだ番手が登録されていません。「+ 番手を追加」から登録してください。";
      listEl.appendChild(p);
    }

    clubs.forEach(function (club, idx) {
      var row = document.createElement("div");
      row.className = "club-row";

      var nameInput = document.createElement("input");
      nameInput.type = "text";
      nameInput.placeholder = "例: 7I";
      nameInput.value = club.name || "";
      nameInput.maxLength = 10;
      nameInput.addEventListener("change", function () {
        clubs[idx].name = nameInput.value.trim();
        saveClubs(clubs);
      });
      row.appendChild(nameInput);

      var yardsInput = document.createElement("input");
      yardsInput.type = "number";
      yardsInput.inputMode = "numeric";
      yardsInput.min = "0";
      yardsInput.placeholder = "キャリー(y)";
      yardsInput.value = club.yards != null ? club.yards : "";
      yardsInput.addEventListener("change", function () {
        var v = parseFloat(yardsInput.value);
        clubs[idx].yards = isNaN(v) ? 0 : v;
        saveClubs(clubs);
      });
      row.appendChild(yardsInput);

      var unit = document.createElement("span");
      unit.className = "club-yards-unit";
      unit.textContent = "y";
      row.appendChild(unit);

      var delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "btn-delete";
      delBtn.textContent = "×";
      delBtn.addEventListener("click", function () {
        clubs.splice(idx, 1);
        saveClubs(clubs);
        renderSettingsView();
      });
      row.appendChild(delBtn);

      listEl.appendChild(row);
    });
  }

  function initSettingsView() {
    document.getElementById("club-add-btn").addEventListener("click", function () {
      var clubs = getClubs();
      clubs.push({ name: "", yards: null });
      saveClubs(clubs);
      renderSettingsView();
    });
  }

  // ---------- レイアップ計算(純関数・オフライン) ----------

  // clubs: [{name, yards}] / remaining, hazardDistance, margin: number(y)
  // 戻り値: { chipClub, reachClub, safeLimit }
  //   chipClub  = ハザード手前に止められる最大番手(carry <= hazardDistance - margin) / 無ければ null
  //   reachClub = 残り距離に最も近い番手 / 番手が無ければ null
  function computeLayup(clubs, remaining, hazardDistance, margin) {
    var usable = clubs.filter(function (c) { return c.name && c.yards > 0; });
    margin = margin || 0;

    var result = { chipClub: null, reachClub: null, safeLimit: null };

    if (usable.length === 0) return result;

    if (hazardDistance != null && !isNaN(hazardDistance)) {
      var safeLimit = hazardDistance - margin;
      result.safeLimit = safeLimit;
      usable.forEach(function (c) {
        if (c.yards <= safeLimit) {
          if (!result.chipClub || c.yards > result.chipClub.yards) result.chipClub = c;
        }
      });
    }

    if (remaining != null && !isNaN(remaining)) {
      usable.forEach(function (c) {
        if (!result.reachClub || Math.abs(c.yards - remaining) < Math.abs(result.reachClub.yards - remaining)) {
          result.reachClub = c;
        }
      });
    }

    return result;
  }

  // clubs: [{name, yards}] / hazardYards: number
  // 戻り値: { safeClub, clearClub }
  //   safeClub  = 手前に安全に止められる最大番手(carry <= hazardYards) / 無ければ null
  //   clearClub = ちょうど超えられる最小番手(carry >= hazardYards) / 無ければ null
  function computeHazardOptions(clubs, hazardYards) {
    var usable = clubs.filter(function (c) { return c.name && c.yards > 0; });
    var result = { safeClub: null, clearClub: null };
    usable.forEach(function (c) {
      if (c.yards <= hazardYards) {
        if (!result.safeClub || c.yards > result.safeClub.yards) result.safeClub = c;
      }
      if (c.yards >= hazardYards) {
        if (!result.clearClub || c.yards < result.clearClub.yards) result.clearClub = c;
      }
    });
    return result;
  }

  function populateLayupHoleSelect() {
    var select = document.getElementById("layup-hole-select");
    if (select.options.length > 0) return; // 一度だけ選択肢を構築
    HOLES.forEach(function (h) {
      var opt = document.createElement("option");
      opt.value = h.hole;
      opt.textContent = "H" + h.hole + " (Par " + h.par + ")";
      select.appendChild(opt);
    });
    var round = getCurrentRound();
    select.value = round ? (round.lastHole || 1) : 1;
  }

  function renderLayupHoleInfo() {
    var holeNumber = parseInt(document.getElementById("layup-hole-select").value, 10);
    var hole = HOLES[holeNumber - 1];
    var clubs = getClubs().filter(function (c) { return c.name && c.yards > 0; });

    document.getElementById("layup-hole-meta").textContent =
      "H" + hole.hole + " Par " + hole.par + " / " + hole.yards.regular + "y" +
      (hole.yards.back != null ? "(back " + hole.yards.back + "y)" : "");

    var notesEl = document.getElementById("layup-hole-notes");
    if (hole.notes) {
      notesEl.hidden = false;
      notesEl.textContent = "📝 " + hole.notes;
    } else {
      notesEl.hidden = true;
    }

    var markersEl = document.getElementById("layup-markers");
    var noMarkersEl = document.getElementById("layup-no-markers");
    markersEl.innerHTML = "";

    var markers = hole.keyDistances || [];
    if (markers.length === 0) {
      noMarkersEl.hidden = false;
    } else {
      noMarkersEl.hidden = true;
      markers.forEach(function (marker) {
        var opt = computeHazardOptions(clubs, marker.yards);
        var card = document.createElement("div");
        card.className = "marker-card";

        var label = document.createElement("div");
        label.className = "marker-card-label";
        label.textContent = marker.label + "(" + marker.yards + "y)";
        card.appendChild(label);

        var safeRow = document.createElement("div");
        safeRow.className = "marker-card-row";
        safeRow.innerHTML = "<span>手前に止めるなら</span><span class=\"value\">" +
          (opt.safeClub ? escapeHtml(opt.safeClub.name) + "(" + opt.safeClub.yards + "y)" : "登録番手では届きません") + "</span>";
        card.appendChild(safeRow);

        var clearRow = document.createElement("div");
        clearRow.className = "marker-card-row";
        clearRow.innerHTML = "<span>越えるなら</span><span class=\"value\">" +
          (opt.clearClub ? escapeHtml(opt.clearClub.name) + "(" + opt.clearClub.yards + "y)" : "登録番手では超えられません") + "</span>";
        card.appendChild(clearRow);

        markersEl.appendChild(card);
      });
    }

    // 残り距離の手動計算欄には、ホールのレギュラーティー距離を初期値として自動セット
    document.getElementById("layup-remaining").value = hole.yards.regular;
    document.getElementById("layup-result").hidden = true;
  }

  function renderLayupView() {
    var clubs = getClubs().filter(function (c) { return c.name && c.yards > 0; });
    var noClubs = document.getElementById("layup-no-clubs");
    var content = document.getElementById("layup-content");
    if (clubs.length === 0) {
      noClubs.hidden = false;
      content.hidden = true;
      return;
    }
    noClubs.hidden = true;
    content.hidden = false;
    populateLayupHoleSelect();
    renderLayupHoleInfo();
  }

  function initLayupView() {
    document.getElementById("layup-hole-select").addEventListener("change", renderLayupHoleInfo);

    var form = document.getElementById("layup-form");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var clubs = getClubs();
      var remainingVal = document.getElementById("layup-remaining").value;
      var hazardVal = document.getElementById("layup-hazard").value;
      var marginVal = document.getElementById("layup-margin").value;

      var remaining = remainingVal === "" ? null : parseFloat(remainingVal);
      var hazardDistance = hazardVal === "" ? null : parseFloat(hazardVal);
      var margin = marginVal === "" ? 0 : parseFloat(marginVal);

      var result = computeLayup(clubs, remaining, hazardDistance, margin);
      var resultEl = document.getElementById("layup-result");
      resultEl.hidden = false;

      var chipEl = document.getElementById("layup-chip-result");
      if (hazardDistance == null) {
        chipEl.textContent = "ハザードまでの距離が未入力です";
      } else if (result.chipClub) {
        chipEl.textContent = result.chipClub.name + "(" + result.chipClub.yards + "y) — ハザード手前 " + result.safeLimit + "yまで";
      } else {
        chipEl.textContent = "手前に止められる番手がありません(全番手がハザードを超えます)";
      }

      var reachEl = document.getElementById("layup-reach-result");
      if (remaining == null) {
        reachEl.textContent = "残り距離が未入力です";
      } else if (result.reachClub) {
        reachEl.textContent = result.reachClub.name + "(" + result.reachClub.yards + "y)";
      } else {
        reachEl.textContent = "-";
      }
    });
  }

  // ---------- APIキー設定 ----------

  var STORAGE_KEY_API_KEY = "hakuho_cc_anthropic_api_key";

  function getApiKey() {
    return localStorage.getItem(STORAGE_KEY_API_KEY) || "";
  }

  function setApiKey(key) {
    localStorage.setItem(STORAGE_KEY_API_KEY, key);
  }

  function initApiKeyInput() {
    var input = document.getElementById("api-key-input");
    input.value = getApiKey();
    input.addEventListener("change", function () {
      setApiKey(input.value.trim());
    });
    document.getElementById("api-key-toggle").addEventListener("click", function () {
      input.type = input.type === "password" ? "text" : "password";
    });
  }

  // ---------- LLM相談画面 ----------

  function populateLlmHoleSelect() {
    var select = document.getElementById("llm-hole-select");
    if (select.options.length > 0) return; // 一度だけ選択肢を構築
    HOLES.forEach(function (h) {
      var opt = document.createElement("option");
      opt.value = h.hole;
      opt.textContent = "H" + h.hole + " (Par " + h.par + ")";
      select.appendChild(opt);
    });
    var round = getCurrentRound();
    select.value = round ? (round.lastHole || 1) : 1;
  }

  function renderLlmView() {
    var offlineNotice = document.getElementById("llm-offline-notice");
    var nokeyNotice = document.getElementById("llm-nokey-notice");
    var content = document.getElementById("llm-content");

    var online = LLM.isOnline();
    var hasKey = !!getApiKey();

    offlineNotice.hidden = online;
    nokeyNotice.hidden = !online || hasKey;
    content.hidden = !online || !hasKey;

    if (online && hasKey) {
      populateLlmHoleSelect();
    }
  }

  function initLlmView() {
    window.addEventListener("online", renderLlmView);
    window.addEventListener("offline", renderLlmView);

    document.getElementById("llm-form").addEventListener("submit", async function (e) {
      e.preventDefault();
      var holeNumber = parseInt(document.getElementById("llm-hole-select").value, 10);
      var question = document.getElementById("llm-question").value.trim();
      var hole = HOLES[holeNumber - 1];

      var loadingEl = document.getElementById("llm-loading");
      var errorEl = document.getElementById("llm-error");
      var answerEl = document.getElementById("llm-answer");
      errorEl.hidden = true;
      answerEl.hidden = true;

      if (!question) return;

      loadingEl.hidden = false;
      try {
        var answer = await LLM.askAboutHole(question, hole, getApiKey());
        answerEl.textContent = answer;
        answerEl.hidden = false;
      } catch (err) {
        errorEl.textContent = err.message || String(err);
        errorEl.hidden = false;
      } finally {
        loadingEl.hidden = true;
      }
    });
  }

  // ---------- 結果テキスト書き出し(LINE貼り付け用) ----------

  function generateResultText(round) {
    var totals = computeTotals(round);
    var ranked = totals.slice().sort(function (a, b) {
      if (a.holesPlayed === 0 && b.holesPlayed === 0) return 0;
      if (a.holesPlayed === 0) return 1;
      if (b.holesPlayed === 0) return -1;
      return a.strokes - b.strokes;
    });

    var lines = [];
    lines.push(round.course);
    lines.push(round.date);
    lines.push("");
    lines.push("【結果】");
    ranked.forEach(function (r, i) {
      if (r.holesPlayed === 0) {
        lines.push((i + 1) + "位 " + r.name + ": -");
      } else {
        lines.push((i + 1) + "位 " + r.name + ": " + r.strokes + " (" + toParLabel(r.toPar) + ")");
      }
    });
    lines.push("");
    lines.push("【ホール別スコア】(- は未入力)");
    for (var p = 0; p < NUM_PLAYERS; p++) {
      var scoresStr = round.scores[p].map(function (s) { return s > 0 ? s : "-"; }).join(",");
      lines.push(round.players[p] + ": " + scoresStr);
    }
    return lines.join("\n");
  }

  function initResultCopy() {
    document.getElementById("copy-result-btn").addEventListener("click", async function () {
      var round = getCurrentRound();
      if (!round) return;
      var text = generateResultText(round);
      var preview = document.getElementById("result-text-preview");
      preview.value = text;

      var messageEl = document.getElementById("copy-result-message");
      try {
        await navigator.clipboard.writeText(text);
        messageEl.textContent = "コピーしました。LINEなどに貼り付けてください。";
      } catch (e) {
        preview.focus();
        preview.select();
        try {
          document.execCommand("copy");
          messageEl.textContent = "コピーしました。LINEなどに貼り付けてください。";
        } catch (e2) {
          messageEl.textContent = "自動コピーに失敗しました。下のテキストを手動で選択してコピーしてください。";
        }
      }
      messageEl.hidden = false;
    });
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
    initSettingsView();
    initLayupView();
    initApiKeyInput();
    initLlmView();
    initResultCopy();
    switchView(getCurrentRound() ? "view-score" : "view-round");
  }

  document.addEventListener("DOMContentLoaded", init);
})();
