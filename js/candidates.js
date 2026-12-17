/* ========================================
   候補者評価（v3.0.0〜）
   ----------------------------------------
   Drive フォルダ「面接FB自動UP用」の面接動画を、非公開リポジトリ
   zaxam707-afk/interview-ai-feedback-batch の GitHub Actions が毎朝取り込んで採点し、
   Firestore の candidate_evals（評価）／candidate_transcripts（文字起こし）に書く。
   この画面はそれを読んで、AI の採点と応募管理シート（AZ 列）のスコアを並べて表示する。

   - 採点・判定・突合のロジックは js/candidate-criteria.js（バッチと共通）。ここに判定を書き足さない。
   - 一覧の読み直しは「取り込みが終わった印」（shared_settings/candidate_batch_status の finishedAt）が
     変わったときだけ。30秒ごとに全件読むと Firestore の無料枠（1日の読み取り回数）を食い潰す。
   - 「今すぐ取り込む」は GitHub の workflow_dispatch を呼ぶ。起動用トークン
     （対象リポジトリの Actions 書き込みだけを許した fine-grained token）は shared_settings/batch_trigger。
   ======================================== */
const CandidatesPage = (() => {
  const C = window.CandidateCriteria;
  const DEFAULT_REPO = 'zaxam707-afk/interview-ai-feedback-batch';
  const WORKFLOW_FILE = 'batch.yml';

  let evals = [];
  let loaded = false;
  let loading = false;
  let batchStatus = null;
  let lastBatchMark = null;
  let triggerCfg = null;
  let interviewerMap = {};
  let allowedUsers = null;
  let runWatchTimer = null;
  let runState = null; // { status, conclusion, html_url, created_at }
  let itemChart = null;
  let distChart = null;
  let currentId = null; // 個別結果詳細で開いている候補者
  const transcripts = {};
  const filters = { interviewer: 'all', match: 'all', gapOnly: false, q: '', month: 'all', date: '' };

  // ===== 小道具 =====
  const $ = id => document.getElementById(id);
  const esc = s => String(s === undefined || s === null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const yen = n => (n ? `${Number(n).toLocaleString('ja-JP')}円` : '不合格');
  function fmtDateTime(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    if (isNaN(d)) return String(iso);
    return d.toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  }
  function fmtDate(iso) {
    if (!iso) return '';
    if (/^\d{4}\D\d{1,2}\D\d{1,2}/.test(iso) && !/T/.test(iso)) return iso;
    const d = new Date(iso);
    if (isNaN(d)) return String(iso);
    return d.toLocaleDateString('ja-JP', { timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit' });
  }
  function toast(icon, msg) {
    if (typeof showToast === 'function') showToast(icon, msg, 4500);
  }

  // ===== 1件の表示用データ =====
  // シートの値は「同一人物と確定した（matched）」ときだけ比較に使う。
  // 氏名だけ一致した行は参考として出すが、スコア差・一致率の計算には入れない。
  function view(d) {
    const ai = d.status === 'done' ? d.ai : null;
    const sheet = d.sheet || { status: 'pending' };
    const matched = sheet.status === 'matched';
    const sheetScore = matched && typeof sheet.score === 'number' ? sheet.score : null;
    let sheetOffer = null; // 0 = 不合格, 1400/1500 = オファー, null = 未入力
    if (matched) {
      if (sheet.result && /不/.test(sheet.result)) sheetOffer = 0;
      else if (sheet.offer) sheetOffer = sheet.offer;
      else if (sheet.result && /合格/.test(sheet.result)) sheetOffer = -1; // 合格だが金額未入力
    }
    // ロープレ未実施（判定対象外）は点数を比べられないので、差・判定差・項目の不一致を出さない
    const judgeable = !!ai && ai.judgeable !== false;
    const itemDiffs = [];
    if (judgeable && matched && sheet.items) {
      C.ITEM_KEYS.forEach(k => {
        const sv = C.toScore01(sheet.items[k]);
        if (sv !== null && ai.items && ai.items[k] && ai.items[k].score !== sv) itemDiffs.push(k);
      });
    }
    const gap = judgeable && sheetScore !== null ? ai.total - sheetScore : null;
    const verdictMismatch = judgeable && sheetOffer !== null && sheetOffer !== -1 && ai.offer !== sheetOffer;
    return {
      d, ai, judgeable, sheet, matched, sheetScore, sheetOffer, gap, verdictMismatch, itemDiffs,
      hasGap: (gap !== null && gap !== 0) || verdictMismatch || itemDiffs.length > 0,
      name: d.candidateName || (sheet.name) || d.fileName || '',
      interviewer: d.interviewer || '',
      date: (matched && sheet.interviewDate) || fmtDate(d.fileCreatedTime)
    };
  }

  // 一覧に出している日付（シートの面接日、無ければ動画のアップロード日）を 'YYYY-MM-DD' にそろえる。読めなければ ''
  function dayKey(v) {
    const m = /(\d{4})\D(\d{1,2})\D(\d{1,2})/.exec(String(v.date || ''));
    return m ? `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}` : '';
  }

  function sortKey(v) {
    return String(v.d.fileCreatedTime || '');
  }

  // ===== 読み込み =====
  async function reload() {
    if (loading) return;
    loading = true;
    try {
      const [docs, st] = await Promise.all([
        restListCollection('candidate_evals'),
        restGetDoc('shared_settings', 'candidate_batch_status').catch(() => null)
      ]);
      evals = docs.map(x => ({ id: x.id, ...x.data }));
      batchStatus = st;
      lastBatchMark = st ? String(st.finishedAt || '') : '';
      loaded = true;
      Object.keys(transcripts).forEach(k => delete transcripts[k]); // 採点し直した動画の古い文字起こしを残さない
      render();
    } catch (e) {
      console.error('候補者評価の読み込みに失敗しました:', e);
      const body = $('cand-table-body');
      if (body && !loaded) body.innerHTML = `<tr><td colspan="8" style="text-align:center;color:var(--accent-red);padding:28px;">読み込みに失敗しました（${esc(e.code || e.message)}）。再読み込みしてください。</td></tr>`;
    } finally {
      loading = false;
    }
  }

  async function loadSettingsDocs() {
    const [map, trig] = await Promise.all([
      restGetDoc('shared_settings', 'interviewer_map').catch(() => null),
      restGetDoc('shared_settings', 'batch_trigger').catch(() => null)
    ]);
    interviewerMap = (map && map.map) || {};
    triggerCfg = trig || null;
  }

  async function start() {
    await Promise.all([reload(), loadSettingsDocs()]);
    renderStatus();
  }

  // app.js が「何か変わった」を検知したときに呼ぶ。取り込みの印だけ読んで、変わっていれば一覧を読み直す
  async function onCloudChanged() {
    if (!loaded) return;
    try {
      const st = await restGetDoc('shared_settings', 'candidate_batch_status');
      batchStatus = st;
      const mark = st ? String(st.finishedAt || '') : '';
      if (mark !== lastBatchMark) await reload();
      else renderStatus();
    } catch (e) {
      // 読めなければ次の機会に
    }
  }

  // ===== 描画 =====
  function render() {
    if (!$('page-candidates')) return;
    renderStatus();
    renderFilters();
    const views = evals.map(view).sort((a, b) => sortKey(b).localeCompare(sortKey(a)));
    renderStats(views);
    renderTable(views);
    renderInterviewerTable(views);
    renderGapList(views);
    renderDistChart(views);
    renderItemChart(views);
    renderDetail(views);
  }

  // スコア（0〜7点）ごとの人数。AI とシートの山のずれを見る
  function renderDistChart(views) {
    const canvas = $('cand-dist-chart');
    if (!canvas || typeof Chart === 'undefined') return;
    const ai = Array(C.MAX_TOTAL + 1).fill(0), sh = Array(C.MAX_TOTAL + 1).fill(0);
    views.forEach(v => {
      if (v.judgeable && ai[v.ai.total] !== undefined) ai[v.ai.total]++;
      if (v.gap !== null && sh[v.sheetScore] !== undefined) sh[v.sheetScore]++;
    });
    const data = {
      labels: ai.map((_, n) => `${n}点`),
      datasets: [
        { label: 'AI', data: ai, backgroundColor: 'rgba(34,211,238,0.75)', borderRadius: 4 },
        { label: '面接官採点', data: sh, backgroundColor: 'rgba(167,139,250,0.75)', borderRadius: 4 }
      ]
    };
    if (distChart) {
      distChart.data = data;
      distChart.update();
      return;
    }
    distChart = new Chart(canvas.getContext('2d'), {
      type: 'bar',
      data,
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { labels: { color: '#8b95b0', font: { size: 11 } } } },
        scales: {
          x: { ticks: { color: '#e8ecf4', font: { size: 11 } }, grid: { display: false } },
          y: { beginAtZero: true, ticks: { color: '#8b95b0', precision: 0 }, grid: { color: 'rgba(30,42,74,0.6)' } }
        }
      }
    });
  }

  // 食い違いが大きい順（合否・金額の違い → 点差 → 項目の違い）に上位6人
  function renderGapList(views) {
    const el = $('cand-gap-list');
    if (!el) return;
    const weight = v => (v.verdictMismatch ? 100 : 0) + Math.abs(v.gap || 0) * 10 + v.itemDiffs.length;
    const list = views.filter(v => v.hasGap).sort((a, b) => weight(b) - weight(a));
    if (!list.length) {
      el.innerHTML = '<div style="color:var(--text-muted);font-size:12.5px;padding:16px 0">食い違いのある候補者はいません。</div>';
      return;
    }
    el.innerHTML = list.slice(0, 6).map(v => `<button type="button" class="cand-gap-row" onclick="CandidatesPage.openDetail('${esc(v.d.id)}')">
        <span class="who"><b>${esc(v.name)}</b><small>${esc(v.interviewer || '面接官不明')}・${esc(v.date)}</small></span>
        <span class="pts">AI <b>${v.ai.total}</b> ／ 面接官 <b>${v.sheetScore === null ? '—' : v.sheetScore}</b></span>
        <span class="why">${v.verdictMismatch ? '判定が違う' : (v.gap ? '点数が違う' : '内訳が違う')}${v.itemDiffs.length ? `<small>${esc(v.itemDiffs.join('・'))}</small>` : ''}</span>
      </button>`).join('') + (list.length > 6 ? `<div style="font-size:11px;color:var(--text-muted);margin-top:8px">ほか ${list.length - 6}人（一覧の「ギャップありのみ」で確認できます）</div>` : '');
  }

  function renderStatus() {
    const el = $('cand-batch-status');
    if (!el) return;
    const parts = [];
    if (runState && runState.status !== 'completed') {
      parts.push(`<span class="status-badge processing">⏳ 取り込み実行中（${esc(fmtDateTime(runState.created_at))} 開始）</span>`);
    }
    if (batchStatus) {
      if (batchStatus.fatalError) {
        parts.push(`<span class="status-badge error">前回の取り込みが中断: ${esc(batchStatus.fatalError)}</span>`);
      } else if (batchStatus.finishedAt) {
        const pending = batchStatus.pending ? `／残り ${batchStatus.pending}件は次回` : '';
        parts.push(`<span style="color:var(--text-secondary)">前回の取り込み: ${esc(fmtDateTime(batchStatus.finishedAt))}（採点 ${batchStatus.processed || 0}件・失敗 ${batchStatus.failed || 0}件${pending}）</span>`);
      }
      if (batchStatus.sheetError) parts.push(`<span class="status-badge error">応募管理シートを読めませんでした</span>`);
      if (batchStatus.runUrl) parts.push(`<a href="${esc(batchStatus.runUrl)}" target="_blank" rel="noopener" style="color:var(--accent-cyan)">実行ログ</a>`);
    } else {
      parts.push('<span style="color:var(--text-muted)">まだ一度も取り込みが実行されていません（毎日 6:00 に自動実行）</span>');
    }
    el.innerHTML = parts.join('<span style="margin:0 6px;color:var(--text-muted)">・</span>');
  }

  function renderFilters() {
    const sel = $('cand-filter-interviewer');
    if (!sel) return;
    const names = [...new Set(evals.map(d => d.interviewer).filter(Boolean))].sort();
    const cur = filters.interviewer;
    sel.innerHTML = '<option value="all">すべての面接官</option>'
      + names.map(n => `<option value="${esc(n)}">${esc(n)}</option>`).join('')
      + (evals.some(d => !d.interviewer) ? '<option value="__none">（面接官不明）</option>' : '');
    sel.value = [...sel.options].some(o => o.value === cur) ? cur : 'all';
    renderMonthOptions();
  }

  // 月の選択肢は、実際に候補者がいる月だけを新しい順に出す
  function renderMonthOptions() {
    const sel = $('cand-filter-month');
    if (!sel) return;
    const counts = {};
    evals.forEach(d => {
      const m = dayKey(view(d)).slice(0, 7);
      if (m) counts[m] = (counts[m] || 0) + 1;
    });
    if (filters.month !== 'all' && !counts[filters.month]) filters.month = 'all';
    sel.innerHTML = '<option value="all">すべての月</option>'
      + Object.keys(counts).sort().reverse().map(m => `<option value="${m}">${m.slice(0, 4)}年${Number(m.slice(5))}月（${counts[m]}件）</option>`).join('');
    sel.value = filters.month;
  }

  function applyFilters(views) {
    const q = C.normalizeName(filters.q);
    return views.filter(v => {
      if (filters.interviewer === '__none' ? v.interviewer : (filters.interviewer !== 'all' && v.interviewer !== filters.interviewer)) return false;
      if (filters.match === 'matched' && !v.matched) return false;
      if (filters.match === 'unmatched' && (v.matched || v.d.status !== 'done')) return false;
      if (filters.match === 'error' && v.d.status !== 'error') return false;
      if (filters.match === 'excluded' && (!v.ai || v.judgeable)) return false;
      if (filters.gapOnly && !v.hasGap) return false;
      if (filters.month !== 'all' && dayKey(v).slice(0, 7) !== filters.month) return false;
      if (filters.date && dayKey(v) !== filters.date) return false;
      if (q && !C.normalizeName(`${v.name} ${v.d.fileName}`).includes(q)) return false;
      return true;
    });
  }

  function renderStats(views) {
    const done = views.filter(v => v.ai);
    const judged = done.filter(v => v.judgeable);
    const passed = judged.filter(v => v.ai.passed);
    const p1500 = judged.filter(v => v.ai.offer === 1500).length;
    const compared = done.filter(v => v.gap !== null);
    const gaps = done.filter(v => v.hasGap); // 一覧の「ギャップありのみ」と同じ数え方にそろえる
    const mismatch = gaps.filter(v => v.verdictMismatch).length;
    const avgAbs = compared.length ? compared.reduce((a, v) => a + Math.abs(v.gap), 0) / compared.length : null;
    const processing = views.filter(v => v.d.status === 'processing').length;
    const errors = views.filter(v => v.d.status === 'error').length;
    const set = (id, html) => { const e = $(id); if (e) e.innerHTML = html; };
    set('cand-stat-done', `${done.length}<span style="font-size:14px;font-weight:600;color:var(--text-muted)"> 件</span>`);
    set('cand-stat-done-sub', processing || errors ? `採点中 ${processing}件・失敗 ${errors}件` : `Drive 上の動画 ${batchStatus && batchStatus.driveFiles != null ? batchStatus.driveFiles : '-'}本`);
    set('cand-stat-pass', judged.length ? `${Math.round(passed.length / judged.length * 100)}<span style="font-size:14px;font-weight:600;color:var(--text-muted)">%</span>` : '-');
    set('cand-stat-pass-sub', `合格 ${passed.length}件（1,500円 ${p1500}・1,400円 ${passed.length - p1500}）${done.length > judged.length ? `／判定対象外 ${done.length - judged.length}件を除く` : ''}`);
    set('cand-stat-matched', `${compared.length}<span style="font-size:14px;font-weight:600;color:var(--text-muted)"> / ${judged.length}</span>`);
    set('cand-stat-matched-sub', '面接官採点が入力済みで、AI と比べられた件数');
    set('cand-stat-gap', `${gaps.length}<span style="font-size:14px;font-weight:600;color:var(--text-muted)"> 件</span>`);
    set('cand-stat-gap-sub', avgAbs === null ? '比較できるデータがまだありません' : `うち判定が違う ${mismatch}件・点差の平均 ${avgAbs.toFixed(2)}点`);
  }

  function itemDots(v) {
    if (!v.ai) return '';
    return C.ITEMS.map(i => {
      const s = v.ai.items && v.ai.items[i.key] ? v.ai.items[i.key].score : 0;
      const diff = v.itemDiffs.includes(i.key);
      return `<span class="cand-dot ${s ? 'on' : 'off'} ${i.group}${diff ? ' diff' : ''}" title="${esc(`${i.key} ${i.name}: AI ${s}点${diff ? '（面接官採点と不一致）' : ''}`)}">${i.key}</span>`;
    }).join('');
  }

  function matchBadge(v) {
    const st = v.sheet.status || 'pending';
    const label = C.MATCH_LABELS[st] || st;
    const cls = st === 'matched' ? 'done' : (st === 'pending' ? 'pending' : 'error');
    const tip = {
      matched: `応募管理シート ${v.sheet.row}行目と一致（氏名＋面接官）`,
      interviewer_unknown: '氏名は一致。アップロードした人が誰か分からないため確定できません（設定の「面接官の対応表」に登録してください）',
      interviewer_mismatch: `氏名は一致（${v.sheet.row}行目）。O列の面接官「${v.sheet.interviewer || '空欄'}」とアップロードした人が違います`,
      not_found: 'ファイル名に含まれる氏名が応募管理シートのC列にありません',
      pending: 'まだ突合していません（次の取り込みで突合します）'
    }[st] || '';
    return `<span class="status-badge ${cls}" title="${esc(tip)}" style="font-size:10.5px">${esc(label)}</span>`;
  }

  function verdictCell(offer, passedLabel) {
    if (offer === null || offer === undefined) return '<span style="color:var(--text-muted)">—</span>';
    if (offer === -1) return `<span style="color:var(--accent-green)">${esc(passedLabel || '合格')}</span>`;
    return offer > 0
      ? `<span style="color:var(--accent-green);font-weight:600">${esc(yen(offer))}</span>`
      : '<span style="color:var(--accent-red)">不合格</span>';
  }

  function aiVerdictCell(v) {
    if (!v.judgeable) return '<span style="color:var(--accent-orange)" title="ロープレが行われていないため、合否を判定していません">対象外<span style="font-size:10.5px">（ロープレ未実施）</span></span>';
    return verdictCell(v.ai.offer);
  }

  function aiTotal(v) {
    return v.judgeable ? v.ai.total : '—';
  }

  function renderTable(views) {
    const body = $('cand-table-body');
    if (!body) return;
    const rows = applyFilters(views);
    const count = $('cand-table-count');
    if (count) count.textContent = `${rows.length}件 / 全${views.length}件`;
    if (!rows.length) {
      body.innerHTML = `<tr><td colspan="8" style="text-align:center;color:var(--text-muted);padding:28px;">${views.length ? '条件に合う候補者がいません' : 'まだ採点結果がありません。Drive フォルダに動画を入れると、翌朝6時（または「今すぐ取り込む」）に採点されます。'}</td></tr>`;
      return;
    }
    body.innerHTML = rows.map(v => {
      const d = v.d;
      let aiCells;
      if (d.status === 'done' && v.ai) {
        aiCells = `<td><div class="cand-dots">${itemDots(v)}</div></td>
          <td style="text-align:center;font-weight:700;font-size:15px">${aiTotal(v)}<span style="font-size:11px;color:var(--text-muted)">/${C.MAX_TOTAL}</span><div class="cand-verdict">${aiVerdictCell(v)}</div></td>`;
      } else if (d.status === 'error') {
        aiCells = `<td colspan="2"><span class="status-badge error" title="${esc(d.error || '')}">採点に失敗（${d.attempts || 1}回）</span>
          <div style="font-size:11px;color:var(--text-muted);margin-top:4px;max-width:340px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(d.error || '')}</div></td>`;
      } else {
        aiCells = '<td colspan="2"><span class="status-badge processing">採点中…</span></td>';
      }
      const sheetScoreCell = v.matched
        ? (v.sheetScore !== null ? `<span style="font-weight:700;font-size:15px">${v.sheetScore}</span><span style="font-size:11px;color:var(--text-muted)">/${C.MAX_TOTAL}</span>` : '<span style="color:var(--text-muted)" title="応募管理シートの AZ 列が空欄">未入力</span>')
        : (v.sheet.row ? `<span style="color:var(--text-muted)" title="同一人物と確定していないため比較しません">（${esc(v.sheet.scoreRaw || '—')}）</span>` : '<span style="color:var(--text-muted)">—</span>');
      let gapCell = '<span style="color:var(--text-muted)">—</span>';
      if (v.gap !== null) {
        const cls = v.gap === 0 ? 'zero' : (v.gap > 0 ? 'plus' : 'minus');
        gapCell = `<span class="cand-gap ${cls}">${v.gap > 0 ? '+' : ''}${v.gap}</span>`;
      }
      if (v.verdictMismatch) gapCell += '<br><span class="status-badge error" style="font-size:10px;margin-top:3px" title="AI と面接官採点で合否・オファー金額が違います">判定差</span>';
      return `<tr class="cand-row ${v.hasGap ? 'cand-row-gap' : ''}" onclick="if (!event.target.closest('.btn')) CandidatesPage.openDetail('${esc(d.id)}')">
        <td><button type="button" class="cand-name" title="${esc(d.fileName)}">${esc(v.name)}</button><div class="file-meta">${esc(v.date)}</div></td>
        <td style="font-size:12.5px">${v.interviewer ? esc(v.interviewer) : `<span style="color:var(--accent-orange)" title="${esc(`アップロード: ${(d.uploader && (d.uploader.name || d.uploader.email)) || '不明'}`)}">不明</span>`}</td>
        ${aiCells}
        <td style="text-align:center">${sheetScoreCell}${v.matched && v.sheetOffer !== null ? `<div class="cand-verdict">${verdictCell(v.sheetOffer, v.sheet.result)}</div>` : ''}</td>
        <td style="text-align:center;white-space:nowrap">${gapCell}</td>
        <td>${matchBadge(v)}</td>
        <td style="white-space:nowrap">
          ${d.status === 'error' || d.status === 'done' ? `<button class="btn btn-sm btn-secondary" title="この動画を採点し直す" onclick="CandidatesPage.reprocess('${esc(d.id)}')">↻</button>` : ''}
        </td>
      </tr>`;
    }).join('');
  }

  // 面接官ごとの「AI とシートのずれ方」。プラスなら AI の方が高い＝面接官が辛めにつけている
  function renderInterviewerTable(views) {
    const el = $('cand-interviewer-table');
    if (!el) return;
    const groups = {};
    views.filter(v => v.gap !== null).forEach(v => {
      const k = v.interviewer || '（不明）';
      (groups[k] = groups[k] || []).push(v);
    });
    const names = Object.keys(groups).sort();
    if (!names.length) {
      el.innerHTML = '<div style="color:var(--text-muted);font-size:12.5px;padding:16px 0">比べられる候補者がまだいません。応募管理シートに面接官採点（AZ 列）が入力されると表示されます。</div>';
      return;
    }
    el.innerHTML = `<table class="video-table cand-table"><thead><tr>
        <th>面接官</th><th style="text-align:right">件数</th><th style="text-align:right">AI</th><th style="text-align:right">面接官採点</th>
        <th style="text-align:right">差</th><th style="text-align:right">判定違い</th></tr></thead><tbody>
      ${names.map(n => {
        const list = groups[n];
        const avg = f => list.reduce((a, v) => a + f(v), 0) / list.length;
        const ai = avg(v => v.ai.total), sh = avg(v => v.sheetScore), diff = ai - sh;
        const mism = list.filter(v => v.verdictMismatch).length;
        const cls = Math.abs(diff) < 0.5 ? 'zero' : (diff > 0 ? 'plus' : 'minus');
        return `<tr><td>${esc(n)}</td><td style="text-align:right">${list.length}</td>
          <td style="text-align:right">${ai.toFixed(2)}</td><td style="text-align:right">${sh.toFixed(2)}</td>
          <td style="text-align:right"><span class="cand-gap ${cls}">${diff > 0 ? '+' : ''}${diff.toFixed(2)}</span></td>
          <td style="text-align:right">${mism ? `<span style="color:var(--accent-red);font-weight:600">${mism}件</span>` : '0件'}</td></tr>`;
      }).join('')}</tbody></table>
      <div style="font-size:11px;color:var(--text-muted);margin-top:8px">点数は平均点、差＝AI−面接官採点。プラス＝AI の方が高い（面接官が辛め）、マイナス＝面接官が甘め。氏名＋面接官で同一人物と確定し、面接官採点が入力済みの候補者だけで計算しています。</div>`;
  }

  // 項目ごとの一致率（AI とシートで同じ点数だった割合）。どの基準で解釈がずれやすいかを見る
  function renderItemChart(views) {
    const canvas = $('cand-item-chart');
    const note = $('cand-item-chart-note');
    if (!canvas || typeof Chart === 'undefined') return;
    const rows = views.filter(v => v.judgeable && v.matched && v.sheet.items);
    const stats = C.ITEMS.map(i => {
      let same = 0, n = 0, aiHigher = 0, sheetHigher = 0;
      rows.forEach(v => {
        const sv = C.toScore01(v.sheet.items[i.key]);
        if (sv === null) return;
        const av = v.ai.items[i.key] ? v.ai.items[i.key].score : 0;
        n++;
        if (av === sv) same++; else if (av > sv) aiHigher++; else sheetHigher++;
      });
      return { i, n, same, aiHigher, sheetHigher };
    });
    const total = stats.reduce((a, s) => a + s.n, 0);
    if (note) note.textContent = total ? `比較できた候補者 ${rows.length}人（項目ごとに、面接官採点が空欄のものは除外）` : '比べられる候補者がまだいません。';
    const data = {
      labels: stats.map(s => `${s.i.key} ${s.i.short}`),
      datasets: [
        { label: '一致', data: stats.map(s => s.same), backgroundColor: 'rgba(52,211,153,0.7)', stack: 's' },
        { label: 'AIだけ1点', data: stats.map(s => s.aiHigher), backgroundColor: 'rgba(34,211,238,0.7)', stack: 's' },
        { label: '面接官だけ1点', data: stats.map(s => s.sheetHigher), backgroundColor: 'rgba(167,139,250,0.7)', stack: 's' }
      ]
    };
    if (itemChart) {
      itemChart.data = data;
      itemChart.update();
      return;
    }
    itemChart = new Chart(canvas.getContext('2d'), {
      type: 'bar',
      data,
      options: {
        indexAxis: 'y', responsive: true, maintainAspectRatio: false,
        plugins: { legend: { labels: { color: '#8b95b0', font: { size: 11 } } } },
        scales: {
          x: { stacked: true, ticks: { color: '#8b95b0', precision: 0 }, grid: { color: 'rgba(30,42,74,0.6)' } },
          y: { stacked: true, ticks: { color: '#e8ecf4', font: { size: 11 } }, grid: { display: false } }
        }
      }
    });
  }

  // ===== 詳細 =====
  function openDetail(id) {
    if (!evals.some(x => x.id === id)) return;
    currentId = id;
    navigateTo('cand-detail'); // navigateTo が render() を呼び、その中で renderDetail まで描く
    window.scrollTo(0, 0);
  }

  function renderDetail(views) {
    const box = $('cand-detail-body');
    const sel = $('cand-detail-select');
    if (!box || !sel || !$('page-cand-detail').classList.contains('active')) return;
    if (!views.length) {
      sel.innerHTML = '';
      box.innerHTML = '<div class="card" style="color:var(--text-muted);font-size:13px">まだ採点結果がありません。</div>';
      return;
    }
    const v = views.find(x => x.d.id === currentId) || views[0];
    const d = v.d;
    const id = currentId = d.id;
    sel.innerHTML = views.map(x => `<option value="${esc(x.d.id)}">${esc(x.date)}　${esc(x.name)}</option>`).join('');
    sel.value = id;

    const itemsHtml = C.ITEMS.map(i => {
      const a = v.ai && v.ai.items ? v.ai.items[i.key] : null;
      const sv = v.sheet.items ? C.toScore01(v.sheet.items[i.key]) : null;
      const showSheet = v.matched;
      const diff = v.itemDiffs.includes(i.key);
      const ev = a && a.evidence && a.evidence.length
        ? `<ul class="cand-evidence">${a.evidence.map(e => `<li><button type="button" class="time-tag cand-jump" title="文字起こしのこの場面へ移動" onclick="CandidatesPage.jumpTo('${esc(String(e.time).replace(/[^0-9:]/g, ''))}')">${esc(e.time)}</button>「${esc(e.quote)}」</li>`).join('')}</ul>` : '';
      return `<tr class="${diff ? 'cand-row-gap' : ''}">
        <td style="white-space:nowrap"><span class="cand-dot ${a && a.score ? 'on' : 'off'} ${i.group}">${i.key}</span></td>
        <td><div style="font-weight:600">${esc(i.name)}</div><div style="font-size:11px;color:var(--text-muted);margin-top:2px">${esc(i.criterion)}</div></td>
        <td style="text-align:center;font-weight:700">${a ? a.score : '—'}${a ? `<div style="font-size:10px;color:var(--text-muted);font-weight:400">確信度 ${esc(a.confidence)}</div>` : ''}</td>
        <td style="text-align:center;font-weight:700">${showSheet ? (sv === null ? '<span style="color:var(--text-muted);font-weight:400">空欄</span>' : sv) : '—'}</td>
        <td style="font-size:12.5px;line-height:1.6">${a ? esc(a.reason) : ''}${ev}</td>
      </tr>`;
    }).join('');

    const uploader = d.uploader ? `${d.uploader.name || ''}${d.uploader.email ? `（${d.uploader.email}）` : ''}` : '不明';
    const rp = v.ai && v.ai.roleplay;
    const rpText = rp ? (rp.held ? `ロープレ ${esc(rp.start)}〜${esc(rp.end)}（${Math.floor((rp.durationSeconds || 0) / 60)}分${(rp.durationSeconds || 0) % 60}秒）` : 'ロープレ未実施') : '';
    const sheetLine = v.sheet.row
      ? `応募管理シート ${v.sheet.row}行目（C列「${esc(v.sheet.name)}」／O列「${esc(v.sheet.interviewer || '空欄')}」／面接日 ${esc(v.sheet.interviewDate || '空欄')}）`
      : 'シートに該当する行はありません';

    box.innerHTML = `
      <div class="card">
      <div class="flex-between" style="align-items:flex-start;gap:16px;flex-wrap:wrap">
        <div>
          <div class="modal-title" style="margin-bottom:4px">${esc(v.name)}</div>
          <div style="font-size:12px;color:var(--text-muted)">${esc(d.fileName)}・面接官 ${esc(v.interviewer || '不明')}・アップロード ${esc(uploader)}</div>
          <div style="font-size:12px;color:var(--text-muted);margin-top:2px">${matchBadge(v)} ${sheetLine}</div>
        </div>
        <div style="display:flex;gap:10px">
          <div class="cand-score-box"><div class="lbl">AI</div><div class="val">${v.ai ? aiTotal(v) : '—'}<small>/${C.MAX_TOTAL}</small></div><div class="sub">${v.ai ? aiVerdictCell(v) : ''}</div></div>
          <div class="cand-score-box sheet"><div class="lbl">面接官採点</div><div class="val">${v.sheetScore !== null ? v.sheetScore : '—'}<small>/${C.MAX_TOTAL}</small></div><div class="sub">${v.matched ? verdictCell(v.sheetOffer, v.sheet.result) : '未確定'}</div></div>
        </div>
      </div>
      ${d.status === 'error' ? `<div class="cand-alert">採点に失敗しました: ${esc(d.error || '')}</div>` : ''}
      ${v.ai ? `<div style="font-size:12px;color:var(--text-secondary);margin:14px 0 6px">判定理由: ${esc(v.ai.verdictReason)}${rpText && v.judgeable ? `・${rpText}` : ''}</div>` : ''}
      <table class="video-table cand-detail-table" style="margin-top:6px">
        <thead><tr><th></th><th>項目・1点の条件</th><th style="text-align:center">AI</th><th style="text-align:center">面接官採点</th><th>AI の採点理由・根拠</th></tr></thead>
        <tbody>${itemsHtml}</tbody>
      </table>
      ${v.ai ? `
      <div class="content-grid" style="margin-top:16px;margin-bottom:8px">
        <div><div class="cand-sub-title">総評</div><div style="font-size:13px;line-height:1.7">${esc(v.ai.summary)}</div></div>
        <div>
          <div class="cand-sub-title">良かった点</div><ul class="cand-list">${(v.ai.strengths || []).map(s => `<li>${esc(s)}</li>`).join('')}</ul>
          <div class="cand-sub-title" style="margin-top:10px">懸念点</div><ul class="cand-list">${(v.ai.concerns || []).map(s => `<li>${esc(s)}</li>`).join('')}</ul>
        </div>
      </div>` : ''}
      <div style="display:flex;gap:10px;justify-content:space-between;margin-top:18px;flex-wrap:wrap">
        <div style="font-size:11px;color:var(--text-muted)">${d.analyzedAt ? `採点 ${esc(fmtDateTime(d.analyzedAt))}（${esc((d.models && d.models.evaluate) || '')}・基準 ${esc((v.ai && v.ai.criteriaVersion) || '')}）` : ''}</div>
        <div style="display:flex;gap:8px">
          <a class="btn btn-sm btn-secondary" href="https://drive.google.com/file/d/${encodeURIComponent(d.id)}/view" target="_blank" rel="noopener">▶ Drive で動画を開く</a>
        </div>
      </div>
      </div>
      <div class="card" style="margin-top:24px">
        <div class="card-header" style="flex-wrap:wrap;gap:10px">
          <div class="card-title">🗒️ 面接の文字起こし <span id="cand-transcript-count" style="font-size:12px;font-weight:500;color:var(--text-muted);margin-left:6px"></span></div>
          <input type="search" id="cand-transcript-q" class="cand-input" placeholder="文字起こし内を検索" style="width:200px" oninput="CandidatesPage.filterTranscript(this.value)">
        </div>
        <div id="cand-transcript-box" class="cand-transcript">読み込み中…</div>
      </div>`;
    loadTranscript(id);
  }

  async function loadTranscript(id) {
    try {
      if (!transcripts[id]) {
        const doc = await restGetDoc('candidate_transcripts', id);
        const list = (doc && doc.transcript) || [];
        if (list.length) transcripts[id] = list; // 空は覚えない（採点中に開いた場合、あとで開き直せば出るように）
        if (id === currentId) showTranscript(list);
        return;
      }
      if (id === currentId) showTranscript(transcripts[id]);
    } catch (e) {
      const box = $('cand-transcript-box');
      if (box && id === currentId) box.textContent = `文字起こしを読み込めませんでした（${e.code || e.message}）`;
    }
  }

  function showTranscript(list) {
    const box = $('cand-transcript-box');
    const count = $('cand-transcript-count');
    if (!box) return;
    if (count) count.textContent = list.length ? `${list.length}発言` : '';
    box.innerHTML = list.length
      ? list.map(t => `<div class="cand-tr-line" data-sec="${toSec(t.time)}"><span class="time-tag">${esc(t.time)}</span><span class="cand-tr-sp ${t.speaker === '応募者' ? 'app' : ''}">${esc(t.speaker)}</span><span class="cand-tr-text">${esc(t.text)}</span></div>`).join('')
      : '文字起こしがありません。';
  }

  function toSec(time) {
    const p = String(time || '').split(':').map(Number);
    return p.some(isNaN) ? 0 : p.reduce((a, b) => a * 60 + b, 0);
  }

  // 採点の根拠に付いた時刻から、文字起こしの同じ場面（その時刻以前で一番近い発言）へ移動する
  function jumpTo(time) {
    const box = $('cand-transcript-box');
    if (!box) return;
    const q = $('cand-transcript-q');
    if (q && q.value) { q.value = ''; filterTranscript(''); }
    const lines = [...box.querySelectorAll('.cand-tr-line')];
    const hit = lines.filter(l => Number(l.dataset.sec) <= toSec(time)).pop() || lines[0];
    if (!hit) return;
    lines.forEach(l => l.classList.toggle('hit', l === hit));
    box.scrollTop = hit.offsetTop - box.offsetTop - 40;
    box.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function filterTranscript(q) {
    const s = String(q || '').trim().toLowerCase();
    document.querySelectorAll('#cand-transcript-box .cand-tr-line').forEach(l => {
      l.hidden = !!s && !l.textContent.toLowerCase().includes(s);
    });
  }

  // ===== 取り込みの起動（GitHub Actions の workflow_dispatch） =====
  function repoName() {
    return (triggerCfg && triggerCfg.repo) || DEFAULT_REPO;
  }

  async function dispatch(reprocessIds) {
    if (!triggerCfg || !triggerCfg.token) {
      toast('⚙️', '取り込みの起動設定（GitHub トークン）がまだありません。管理者が設定画面で登録してください。');
      return false;
    }
    const res = await fetch(`https://api.github.com/repos/${repoName()}/actions/workflows/${WORKFLOW_FILE}/dispatches`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${triggerCfg.token}`, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ ref: 'main', inputs: { reprocess: (reprocessIds || []).join(','), app_ref: triggerCfg.appRef || 'main' } })
    });
    if (res.status !== 204) {
      const text = await res.text();
      const hint = res.status === 401 ? '（トークンが無効か期限切れです）' : res.status === 403 || res.status === 404 ? '（トークンに Actions の書き込み権限が無いか、リポジトリ名が違います）' : '';
      toast('⚠️', `取り込みを起動できませんでした HTTP ${res.status}${hint}`);
      console.warn('workflow_dispatch に失敗:', res.status, text);
      return false;
    }
    watchRun(Date.now());
    return true;
  }

  async function runNow() {
    const btn = $('cand-run-btn');
    if (btn) btn.disabled = true;
    try {
      if (await dispatch([])) toast('🚀', '取り込みを開始しました。動画1本あたり5〜10分ほどかかります。終わると自動で一覧に反映されます。');
    } finally {
      if (btn) setTimeout(() => { btn.disabled = false; }, 5000);
    }
  }

  async function reprocess(id) {
    const d = evals.find(x => x.id === id);
    if (!d) return;
    if (!confirmReprocess(d)) return;
    if (await dispatch([id])) toast('🔁', '採点し直しを開始しました。終わると自動で反映されます。');
  }

  // window.confirm はブラウザ自動操作を止めてしまうので使わず、2回押しで確定させる
  const reprocessArmed = {};
  function confirmReprocess(d) {
    const now = Date.now();
    if (reprocessArmed[d.id] && now - reprocessArmed[d.id] < 5000) {
      delete reprocessArmed[d.id];
      return true;
    }
    reprocessArmed[d.id] = now;
    toast('↻', `「${d.candidateName || d.fileName}」を採点し直します。もう一度押すと開始します（Gemini の利用料がかかります）。`);
    return false;
  }

  // 起動した実行が終わるまで 20 秒ごとに様子を見る（GitHub API。Firestore の読み取りは使わない）
  function watchRun(sinceMs) {
    if (runWatchTimer) clearTimeout(runWatchTimer);
    const started = Date.now();
    const tick = async () => {
      try {
        const res = await fetch(`https://api.github.com/repos/${repoName()}/actions/workflows/${WORKFLOW_FILE}/runs?per_page=1`, {
          headers: { Authorization: `Bearer ${triggerCfg.token}`, Accept: 'application/vnd.github+json' }
        });
        if (res.ok) {
          const json = await res.json();
          const run = (json.workflow_runs || [])[0];
          if (run && Date.parse(run.created_at) >= sinceMs - 60000) {
            runState = run;
            renderStatus();
            if (run.status === 'completed') {
              await reload();
              toast(run.conclusion === 'success' ? '✅' : '⚠️', run.conclusion === 'success' ? '取り込みが終わりました。' : '取り込みがエラーで終了しました。実行ログを確認してください。');
              runState = null;
              renderStatus();
              return;
            }
          }
        }
      } catch (e) {
        // 一時的な失敗は次の確認で
      }
      if (Date.now() - started < 3 * 60 * 60 * 1000) runWatchTimer = setTimeout(tick, 20000);
    };
    runWatchTimer = setTimeout(tick, 8000);
  }

  // ===== 設定（管理者） =====
  async function renderSettings() {
    const el = $('candidate-settings');
    if (!el) return;
    if (!AuthGate.isAdmin()) {
      el.innerHTML = '<div style="font-size:12.5px;color:var(--text-muted)">面接官の対応表・利用者の管理・取り込みの起動設定は管理者だけが変更できます。</div>';
      return;
    }
    await loadSettingsDocs();
    try {
      const users = await restListCollection('allowed_users');
      allowedUsers = users.map(u => ({ email: u.id, ...u.data })).sort((a, b) => a.email.localeCompare(b.email));
    } catch (e) {
      allowedUsers = null;
    }

    const knownInterviewers = [...new Set([
      ...evals.map(d => d.sheet && d.sheet.interviewer).filter(Boolean),
      ...evals.map(d => d.interviewer).filter(Boolean),
      ...Object.values(interviewerMap)
    ])].sort();
    const unmapped = [];
    const seenUp = new Set();
    evals.forEach(d => {
      if (d.interviewer || !d.uploader) return;
      const key = d.uploader.email || d.uploader.name;
      if (!key || seenUp.has(key)) return;
      // 対応表に登録済み（次の取り込みで反映される）なら出さない
      const mapKeys = Object.keys(interviewerMap).map(k => k.trim().toLowerCase());
      if ((d.uploader.email && mapKeys.includes(d.uploader.email.toLowerCase()))
        || Object.keys(interviewerMap).some(k => C.normalizeName(k) === C.normalizeName(d.uploader.name))) return;
      seenUp.add(key);
      unmapped.push(d.uploader);
    });

    const inputStyle = 'padding:7px 10px;border-radius:8px;border:1px solid var(--border);background:var(--bg-primary);color:var(--text-primary);font-size:12.5px';
    el.innerHTML = `
      <datalist id="cand-known-interviewers">${knownInterviewers.map(n => `<option value="${esc(n)}">`).join('')}</datalist>

      <div class="cand-settings-section">
        <div class="cand-sub-title">👤 面接官の対応表（アップロードした人 → 応募管理シート O列の面接官名）</div>
        <div style="font-size:11.5px;color:var(--text-muted);margin-bottom:8px;line-height:1.6">
          Drive に動画を入れた Google アカウントの<strong>表示名またはメールアドレス</strong>を、O列と同じ表記の面接官名に対応づけます。
          表示名が O列とまったく同じ（空白の違いは無視）なら登録は不要です。変更は次回の取り込み（または「今すぐ取り込む」）で突合に反映されます。
        </div>
        ${unmapped.length ? `<div class="cand-alert" style="margin-bottom:10px">面接官が分からないアップロード者: ${unmapped.map(u => `<button class="btn btn-sm btn-secondary" style="margin:2px" onclick="CandidatesPage.prefillMap('${esc(u.email || u.name)}')">${esc(u.name || '')}${u.email ? ` &lt;${esc(u.email)}&gt;` : ''} を登録</button>`).join('')}</div>` : ''}
        <div id="cand-map-rows">${Object.entries(interviewerMap).map(([k, v]) => mapRowHtml(k, v, inputStyle)).join('')}</div>
        <div style="display:flex;gap:8px;margin-top:8px">
          <button class="btn btn-sm btn-secondary" onclick="CandidatesPage.addMapRow()">＋ 行を追加</button>
          <button class="btn btn-sm btn-primary" onclick="CandidatesPage.saveMap()">対応表を保存</button>
        </div>
      </div>

      <div class="cand-settings-section">
        <div class="cand-sub-title">🔐 利用できる人（Google アカウント）</div>
        <div style="font-size:11.5px;color:var(--text-muted);margin-bottom:8px">ここに載っているアカウントだけがログインして閲覧できます。管理者は対応表・利用者・起動設定を変更できます。</div>
        ${allowedUsers === null ? '<div class="cand-alert">利用者の一覧を読めませんでした。</div>' : `
        <table class="video-table"><tbody>${allowedUsers.map(u => `<tr>
          <td style="font-family:monospace;font-size:12px">${esc(u.email)}</td>
          <td>${u.role === 'admin' ? '<span class="status-badge done">管理者</span>' : '<span class="status-badge pending">閲覧</span>'}</td>
          <td style="text-align:right">${u.email === AuthGate.email ? '<span style="font-size:11px;color:var(--text-muted)">（自分）</span>' : `<button class="btn btn-sm btn-secondary" onclick="CandidatesPage.removeUser('${esc(u.email)}')">削除</button>`}</td>
        </tr>`).join('')}</tbody></table>`}
        <div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap">
          <input id="cand-new-user-email" type="email" placeholder="追加するメールアドレス" style="${inputStyle};flex:1;min-width:220px">
          <select id="cand-new-user-role" style="${inputStyle}"><option value="member">閲覧</option><option value="admin">管理者</option></select>
          <button class="btn btn-sm btn-primary" onclick="CandidatesPage.addUser()">追加</button>
        </div>
      </div>

      <div class="cand-settings-section">
        <div class="cand-sub-title">🚀 取り込みの起動設定（「今すぐ取り込む」ボタン用）</div>
        <div style="font-size:11.5px;color:var(--text-muted);margin-bottom:8px;line-height:1.6">
          GitHub の fine-grained personal access token（対象リポジトリ <code>${esc(repoName())}</code> の <strong>Actions: Read and write</strong> だけを許可したもの）を登録します。
          ログインできる全員が「今すぐ取り込む」を押せるよう、チーム共有の設定に保存されます。
        </div>
        <div style="display:grid;grid-template-columns:auto 1fr;gap:8px;align-items:center">
          <label style="font-size:12px;color:var(--text-secondary)">トークン</label>
          <input id="cand-trigger-token" type="password" placeholder="${triggerCfg && triggerCfg.token ? '登録済み（変更する場合のみ入力）' : 'github_pat_...'}" style="${inputStyle}">
          <label style="font-size:12px;color:var(--text-secondary)">リポジトリ</label>
          <input id="cand-trigger-repo" type="text" value="${esc(repoName())}" style="${inputStyle};font-family:monospace">
          <label style="font-size:12px;color:var(--text-secondary)">採点基準のブランチ</label>
          <input id="cand-trigger-ref" type="text" value="${esc((triggerCfg && triggerCfg.appRef) || 'main')}" style="${inputStyle};font-family:monospace">
        </div>
        <div style="display:flex;gap:8px;margin-top:8px">
          <button class="btn btn-sm btn-primary" onclick="CandidatesPage.saveTrigger()">起動設定を保存</button>
          <span style="font-size:11.5px;color:var(--text-muted);align-self:center">${triggerCfg && triggerCfg.updatedAt ? `最終更新 ${esc(fmtDateTime(triggerCfg.updatedAt))}（${esc(triggerCfg.updatedBy || '')}）` : '未登録'}</span>
        </div>
      </div>`;
  }

  function mapRowHtml(k, v, inputStyle) {
    const st = inputStyle || 'padding:7px 10px;border-radius:8px;border:1px solid var(--border);background:var(--bg-primary);color:var(--text-primary);font-size:12.5px';
    return `<div class="cand-map-row" style="display:flex;gap:8px;margin-bottom:6px;align-items:center">
      <input class="cand-map-key" type="text" value="${esc(k)}" placeholder="表示名 または メールアドレス" style="${st};flex:1">
      <span style="color:var(--text-muted)">→</span>
      <input class="cand-map-val" type="text" list="cand-known-interviewers" value="${esc(v)}" placeholder="O列の面接官名" style="${st};flex:1">
      <button class="btn btn-sm btn-secondary" onclick="this.parentElement.remove()">✕</button>
    </div>`;
  }

  function addMapRow(key) {
    const box = $('cand-map-rows');
    if (!box) return;
    box.insertAdjacentHTML('beforeend', mapRowHtml(key || '', ''));
    const rows = box.querySelectorAll('.cand-map-row');
    const last = rows[rows.length - 1];
    if (last) last.querySelector(key ? '.cand-map-val' : '.cand-map-key').focus();
  }

  async function saveMap() {
    const map = {};
    document.querySelectorAll('#cand-map-rows .cand-map-row').forEach(r => {
      const k = r.querySelector('.cand-map-key').value.trim();
      const v = r.querySelector('.cand-map-val').value.trim();
      if (k && v) map[k] = v;
    });
    try {
      await restSetDoc('shared_settings', 'interviewer_map', { map, updatedAt: new Date().toISOString(), updatedBy: AuthGate.email });
      interviewerMap = map;
      toast('✅', '対応表を保存しました。次回の取り込みで突合に反映されます（すぐ反映するなら「今すぐ取り込む」）。');
    } catch (e) {
      toast('⚠️', `保存できませんでした（${e.code || e.message}）`);
    }
  }

  async function addUser() {
    const email = ($('cand-new-user-email').value || '').trim().toLowerCase();
    const role = $('cand-new-user-role').value === 'admin' ? 'admin' : 'member';
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      toast('⚠️', 'メールアドレスの形式が正しくありません。');
      return;
    }
    try {
      await restSetDoc('allowed_users', email, { role, addedBy: AuthGate.email, addedAt: new Date().toISOString() });
      toast('✅', `${email} を追加しました。`);
      renderSettings();
    } catch (e) {
      toast('⚠️', `追加できませんでした（${e.code || e.message}）`);
    }
  }

  const removeArmed = {};
  async function removeUser(email) {
    const now = Date.now();
    if (!removeArmed[email] || now - removeArmed[email] > 5000) {
      removeArmed[email] = now;
      toast('🗑️', `${email} を削除します。もう一度押すと確定します。`);
      return;
    }
    delete removeArmed[email];
    try {
      await restDeleteDoc('allowed_users', email);
      toast('✅', `${email} を削除しました。`);
      renderSettings();
    } catch (e) {
      toast('⚠️', `削除できませんでした（${e.message}）`);
    }
  }

  async function saveTrigger() {
    const token = ($('cand-trigger-token').value || '').trim();
    const repo = ($('cand-trigger-repo').value || '').trim() || DEFAULT_REPO;
    const appRef = ($('cand-trigger-ref').value || '').trim() || 'main';
    const next = {
      token: token || (triggerCfg && triggerCfg.token) || '',
      repo, appRef, updatedAt: new Date().toISOString(), updatedBy: AuthGate.email
    };
    if (!next.token) {
      toast('⚠️', 'トークンを入力してください。');
      return;
    }
    try {
      await restSetDoc('shared_settings', 'batch_trigger', next);
      triggerCfg = next;
      toast('✅', '起動設定を保存しました。');
      renderSettings();
    } catch (e) {
      toast('⚠️', `保存できませんでした（${e.code || e.message}）`);
    }
  }

  // ===== 画面のイベント =====
  function setFilter(name, value) {
    filters[name] = value;
    // 月と日付は片方だけ効かせる（食い違う組み合わせで0件になるのを防ぐ）
    if (name === 'month' && value !== 'all') { filters.date = ''; if ($('cand-filter-date')) $('cand-filter-date').value = ''; }
    if (name === 'date' && value) { filters.month = 'all'; if ($('cand-filter-month')) $('cand-filter-month').value = 'all'; }
    if (!loaded) return;
    const views = evals.map(view).sort((a, b) => sortKey(b).localeCompare(sortKey(a)));
    renderTable(views);
  }


  return {
    start, reload, render, renderSettings, onCloudChanged,
    openDetail, jumpTo, filterTranscript, runNow, reprocess, setFilter,
    prefillMap: key => addMapRow(key), addMapRow, saveMap, addUser, removeUser, saveTrigger
  };
})();
