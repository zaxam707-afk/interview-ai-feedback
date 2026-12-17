/* ========================================
   候補者評価の採点基準・判定・シート突合（共通モジュール）
   ----------------------------------------
   画面（index.html から <script> で読み込み → window.CandidateCriteria）と、
   毎日の自動取り込み（非公開リポジトリ interview-ai-feedback-batch の GitHub Actions が
   このリポジトリを checkout して require する）の両方から使う。
   基準を変えるときはここだけを直す。画面とバッチで判定が食い違わないようにするため、
   どちらか片方に判定ロジックを書き足さないこと。

   出典：「【CO課・業務委託】新・採用面接基準＆完全進行スクリプト（決定版 V8）」
         （面接基準 ※最新26年12月7日）の 2. 採点基準。
   応募管理シートでは「面接項目2026/12/14-」の AS〜AY 列が7項目、AZ 列がスコア、
   BA 列が合否、BB 列がオファー金額。
   ======================================== */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.CandidateCriteria = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const VERSION = '2026-12-14';

  // 7項目。sheetColumn は応募管理シートで同じ項目が入っている列
  const ITEMS = [
    {
      key: 'M1', group: 'must', sheetColumn: 'AS',
      name: '稼働時間・開始時期・条件合意',
      short: '稼働・開始時期',
      timing: 'STEP 2〜4（ロープレ前）',
      criterion: '月45時間以上かつ平日9〜18時枠（12〜13時休憩）での稼働確保ができ、契約締結日から1週間以内に初回の顧客稼働を開始でき（面接日から約7〜10日以内目安／1週間超え・学習中は不可）、求人票記載内容との認識相違がない'
    },
    {
      key: 'M2', group: 'must', sheetColumn: 'AT',
      name: '電話口での安心トーン・明瞭さ',
      short: '安心トーン',
      timing: 'STEP 6（ロープレ後）',
      criterion: '聞き返し不要な声量・スピードで、相手に安心感を与える明るいトーン・語尾まで明瞭な発音で話せている（①聞き返し不要な声量 ②間を守るスピード ③語尾まで明瞭な発音 ④第一声の明るいトーン）'
    },
    {
      key: 'M3', group: 'must', sheetColumn: 'AU',
      name: '素直さ・指示遵守',
      short: '指示遵守',
      timing: 'STEP 6（ロープレ後）',
      criterion: '共有された台本通りの読み上げ、および括弧内の指示（間・トーン・確認事項・復唱等）を自己流に崩さず素直に遵守できた'
    },
    {
      key: 'S1', group: 'skill', sheetColumn: 'AV',
      name: '切り返し＋質問転換',
      short: '切り返し',
      timing: 'STEP 6（ロープレ）',
      criterion: '「一切お断り・他社契約中」の強い断りに対し、3秒以内にクッション言葉＋疑問形（「〜でしょうか？」「〜ですか？」）で会話を継続できた（即引き下がり・ゴリ押し・3秒以上の無言は0点）'
    },
    {
      key: 'S2', group: 'skill', sheetColumn: 'AW',
      name: '高回転テンポ完結',
      short: 'テンポ',
      timing: 'STEP 6（ロープレ）',
      criterion: '架電開始（「プルルル」）から終話（初期アプローチ〜日程打診）までを2分30秒以内で完結でき、かつ相手の返答に対して2秒以上の無言・詰まりなく主導権を握って進行できた（2分31秒以上・間延びは0点）'
    },
    {
      key: 'S3', group: 'skill', sheetColumn: 'AX',
      name: 'クロージング提案力',
      short: 'クロージング',
      timing: 'STEP 6（ロープレ）',
      criterion: '切り返し後、相手が時間を作れると答えた際に、具体的な日程（曜日・時間帯）を自分から提示・復唱してアポ確定まで持っていけた'
    },
    {
      key: 'S4', group: 'skill', sheetColumn: 'AY',
      name: '数値改善・検証思考',
      short: '数値改善',
      timing: 'STEP 5（ロープレ前のヒアリング）',
      criterion: '「20件連続で断られたらどう立て直すか？」の質問に対し、感情論（「気合で頑張る」等）ではなく「受付突破率・トークの切る箇所・架電時間帯・リスト傾向」など具体的な変数・数値の改善策を1つ以上挙げられた'
    }
  ];

  const ITEM_KEYS = ITEMS.map(i => i.key);
  const MUST_KEYS = ITEMS.filter(i => i.group === 'must').map(i => i.key);
  const SKILL_KEYS = ITEMS.filter(i => i.group === 'skill').map(i => i.key);
  const MAX_TOTAL = ITEMS.length; // 7

  // 応募管理シートの列（「面接項目2026/12/14-」）
  const SHEET = {
    spreadsheetId: '1jgihwJGsFZe8uknrZAQ1z4tjNIm7oU6-Vgu5LVtCuN4',
    sheetName: '【6/1-】ver2 マケ応募管理シート',
    firstDataRow: 3,
    columns: { applyDate: 'B', name: 'C', interviewer: 'O', interviewDate: 'P', score: 'AZ', result: 'BA', offer: 'BB' }
  };

  function toScore01(v) {
    if (v === true) return 1;
    if (v === false) return 0;
    const t = String(v === undefined || v === null ? '' : v).trim();
    if (t === '') return null; // 空欄は「未入力」。Number('') は 0 になるので、0点と取り違えないよう先に返す
    const n = Number(t);
    return n === 1 || n === 0 ? n : null;
  }

  // 判定。基礎Must（M1〜M3）に1つでも0点があれば不採用。
  // Must 満点のうえで、スキル（S1〜S4）が 2点以下＝不採用／3点（合計6点）＝1,400円／4点（合計7点）＝1,500円。
  //
  // ロープレをしていない面接は M2・M3・S1〜S3 を採点できない。M1 を満たしているのにロープレが無い場合は
  // 候補者の力不足ではないので、不合格にせず「判定対象外」（judgeable: false）として合格率やシートとの比較から外す。
  // M1 が0点なら規定どおりロープレ前に早期終了した面接なので、不合格のままにする。
  function judge(scores, roleplayHeld) {
    const s = {};
    ITEM_KEYS.forEach(k => { s[k] = toScore01(scores && scores[k]) || 0; });
    const mustScore = MUST_KEYS.reduce((a, k) => a + s[k], 0);
    const skillScore = SKILL_KEYS.reduce((a, k) => a + s[k], 0);
    const total = mustScore + skillScore;
    const mustOk = mustScore === MUST_KEYS.length;
    let offer = 0;
    let verdict = '不合格';
    let reason = '';
    const judgeable = !(roleplayHeld === false && s.M1 === 1);
    if (!judgeable) {
      verdict = '判定対象外（ロープレ未実施）';
      reason = 'ロープレが行われておらず、M2・M3・S1〜S3 を採点できない';
    } else if (!mustOk) {
      const failed = MUST_KEYS.filter(k => s[k] === 0);
      reason = `基礎Must（${failed.join('・')}）が0点`;
    } else if (skillScore <= 2) {
      reason = `スキル判定が${skillScore}点（2点以下）`;
    } else if (skillScore === 3) {
      offer = 1400; verdict = '合格（1,400円）'; reason = '基礎Must満点＋スキル3点';
    } else {
      offer = 1500; verdict = '合格（1,500円）'; reason = '基礎Must満点＋スキル4点満点';
    }
    return { scores: s, mustScore, skillScore, total, mustOk, judgeable, passed: offer > 0, offer, verdict, reason };
  }

  // シートの合否・オファー欄の表記ゆれ（「1400」「1,400円」「¥1,400」）を数値にそろえる
  function parseOffer(v) {
    const digits = String(v === undefined || v === null ? '' : v).replace(/[^\d]/g, '');
    if (!digits) return null;
    const n = Number(digits);
    return Number.isFinite(n) && n > 0 ? n : null;
  }

  function parseSheetScore(v) {
    const t = String(v === undefined || v === null ? '' : v).trim();
    if (!t) return null;
    const n = Number(t.replace(/[^\d.\-]/g, ''));
    return Number.isFinite(n) ? n : null;
  }

  // ===== 氏名・面接官名の照合 =====
  // 全角/半角・空白・中黒の違いを無視して比べる。旧字体（髙/高 など）は別字として扱う。
  function normalizeName(s) {
    let t = String(s === undefined || s === null ? '' : s);
    try { t = t.normalize('NFKC'); } catch (e) {}
    return t.replace(/[\s　・･\-_.,、。()（）【】\[\]「」『』]/g, '').replace(/(様|さん|さま)$/, '').toLowerCase();
  }

  // シートの氏名には「浅田龍太郎 (淺田龍太郎)」のように別表記が括弧で付くことがある。括弧の外と中を別名として返す
  function nameVariants(name) {
    let t = String(name === undefined || name === null ? '' : name);
    try { t = t.normalize('NFKC'); } catch (e) {}
    return [t, ...t.split(/[()]/)].map(normalizeName).filter(n => n.length >= 2);
  }

  function parseDateLoose(v) {
    const m = /(\d{4})\D(\d{1,2})\D(\d{1,2})/.exec(String(v || ''));
    return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])).getTime() : null;
  }

  // 動画1本を応募管理シートの行と突き合わせる。
  // 同一人物と認めるのは「C列の氏名がファイル名に含まれる」かつ「O列の面接官＝動画をアップロードした人」の両方を満たすときだけ。
  //   rows: [{ row, name, interviewer, interviewDate, ... }]
  //   file: { fileName, interviewer（アップロード者を面接官名に直したもの。分からなければ ''）, fileDate（ISO 文字列） }
  // 戻り値 status:
  //   matched              … 両方一致（同一人物とみなす）
  //   interviewer_unknown  … 氏名は一致したが、アップロード者が誰（どの面接官）か分からない
  //   interviewer_mismatch … 氏名は一致したが、O列の面接官とアップロード者が違う
  //   not_found            … ファイル名に含まれる氏名がシートに無い
  function matchSheetRow(rows, file) {
    const fileNorm = normalizeName(file && file.fileName ? String(file.fileName).replace(/\.[a-z0-9]{2,4}$/i, '') : '');
    const interviewerNorm = normalizeName(file && file.interviewer);
    if (!fileNorm) return { status: 'not_found', row: null, nameHits: 0 };

    // ファイル名に含まれる氏名（別名を含む）のうち、いちばん長いものの文字数。含まれなければ 0
    const hitLength = r => Math.max(0, ...nameVariants(r.name).filter(n => fileNorm.includes(n)).map(n => n.length));
    let nameHits = (rows || []).filter(r => hitLength(r) > 0);
    if (nameHits.length === 0) return { status: 'not_found', row: null, nameHits: 0 };

    // 「山田」と「山田太郎」の両方が含まれて見える場合は、長い（より特定的な）氏名を採る
    const longest = Math.max(...nameHits.map(hitLength));
    nameHits = nameHits.filter(r => hitLength(r) === longest);

    const pickClosest = list => {
      const target = parseDateLoose(file && file.fileDate) || Date.now();
      return list.slice().sort((a, b) => {
        const da = parseDateLoose(a.interviewDate), db = parseDateLoose(b.interviewDate);
        const ga = da === null ? Infinity : Math.abs(da - target);
        const gb = db === null ? Infinity : Math.abs(db - target);
        if (ga !== gb) return ga - gb;
        return b.row - a.row; // 同点なら新しい（下の）行
      })[0];
    };

    if (!interviewerNorm) {
      return { status: 'interviewer_unknown', row: pickClosest(nameHits), nameHits: nameHits.length };
    }
    const both = nameHits.filter(r => normalizeName(r.interviewer) === interviewerNorm);
    if (both.length === 0) {
      return { status: 'interviewer_mismatch', row: pickClosest(nameHits), nameHits: nameHits.length };
    }
    return { status: 'matched', row: pickClosest(both), nameHits: nameHits.length, duplicates: both.length };
  }

  const MATCH_LABELS = {
    matched: '一致',
    interviewer_unknown: '面接官不明',
    interviewer_mismatch: '面接官不一致',
    not_found: 'シートに該当なし',
    pending: '未突合'
  };

  // アップロード者（Drive のユーザー）を面接官名に直す。
  //   uploader: { name, email }
  //   map: { 'Drive上の表示名 or メールアドレス': '面接官名（O列の表記）' }
  //   knownInterviewers: O列に実際に出てくる面接官名の一覧（表示名がそのまま一致すれば対応表なしで済む）
  function resolveInterviewer(uploader, map, knownInterviewers) {
    if (!uploader) return '';
    const email = String(uploader.email || '').trim().toLowerCase();
    const nameNorm = normalizeName(uploader.name);
    const entries = Object.entries(map || {});
    for (const [k, v] of entries) {
      const kt = String(k).trim();
      if (email && kt.toLowerCase() === email) return String(v);
    }
    for (const [k, v] of entries) {
      if (nameNorm && normalizeName(k) === nameNorm) return String(v);
    }
    const known = (knownInterviewers || []).find(n => nameNorm && normalizeName(n) === nameNorm);
    return known || '';
  }

  // ===== Gemini への評価依頼 =====
  function buildEvaluationPrompt(transcriptText) {
    const itemLines = ITEMS.map(i => `- ${i.key}「${i.name}」（判定時期: ${i.timing}）\n  1点の条件: ${i.criterion}`).join('\n');
    return `あなたは CTF GROUP（CO課・業務委託 在宅コールスタッフ）の採用面接の採点者です。
提供された面接の文字起こしだけを根拠に、【応募者（候補者）】を下記7項目で採点してください。面接官は評価しません。

# 面接の構成（面接官は台本に沿って進行する）
- STEP 1: 導入・PC参加確認
- STEP 2〜4: 会社紹介・稼働条件（平日9〜18時／月45時間以上／契約締結から1週間以内の顧客稼働開始）・研修・報酬の説明と確認 → M1
- STEP 5: 「20件連続でお断りになったら、どう立て直すか」の質問 → S4
- STEP 6: 架電ロープレ。応募者が「プルルル」と言って開始し、面接官が受付役→担当者役（佐藤）を演じ、
  「他社と契約している／営業電話は一切お断り」という強い断りを入れる。応募者は自分の言葉で切り返して日程確定まで進める → M2・M3・S1・S2・S3
- STEP 7: 質疑応答・クロージング

# 採点項目（各1点／0点。中間点は付けない）
${itemLines}

# 採点ルール
1. 文字起こしに書かれている発言・タイムスタンプだけを根拠にする。書かれていない発言を想像で補わない。
2. 根拠となる発言は、タイムスタンプ（[mm:ss]）と短い引用で示す。
3. M1 が満たされず面接がロープレ前に終了した場合など、その項目を判定する場面が文字起こしに無いときは 0 点とし、理由に「該当場面なし（ロープレ未実施など）」と書く。
4. S2 はロープレ開始（「プルルル」付近）と終了（「失礼します」「ガチャ」付近）のタイムスタンプから所要時間を求め、2分30秒以内かを判定する。所要時間を理由に必ず書く。2秒以上の無言は文字起こしから厳密には分からないため、詰まり（「えっと…」の連続、言い直し、面接官の促し）が目立つ場合のみ減点根拠にする。
5. M2（声のトーン・明瞭さ）は音声ではなく文字起こしからの推定になる。面接官による聞き返し・言い直しの要求、言いよどみの多さ、台本読み上げの流暢さから判断し、確信度を「低」寄りにしてよい。
6. 各項目に確信度（高／中／低）を付ける。文字起こしが不鮮明・場面が短いなど判断材料が乏しい場合は「低」。
7. 合計点や合否は出力しない（判定はシステム側で計算する）。

# 文字起こし
${transcriptText}`;
  }

  const RESPONSE_SCHEMA = {
    type: 'OBJECT',
    properties: {
      items: {
        type: 'OBJECT',
        properties: ITEMS.reduce((acc, i) => {
          acc[i.key] = {
            type: 'OBJECT',
            properties: {
              score: { type: 'INTEGER', description: `${i.name}（1 または 0）` },
              reason: { type: 'STRING', description: '採点理由（根拠となる発言を踏まえて2〜3文）' },
              evidence: {
                type: 'ARRAY',
                items: {
                  type: 'OBJECT',
                  properties: {
                    time: { type: 'STRING', description: 'mm:ss' },
                    quote: { type: 'STRING', description: '根拠となる発言の短い引用' }
                  },
                  required: ['time', 'quote']
                }
              },
              confidence: { type: 'STRING', enum: ['高', '中', '低'] }
            },
            required: ['score', 'reason', 'evidence', 'confidence']
          };
          return acc;
        }, {}),
        required: ITEM_KEYS
      },
      roleplay: {
        type: 'OBJECT',
        properties: {
          held: { type: 'BOOLEAN', description: 'ロープレが実施されたか' },
          start: { type: 'STRING', description: 'ロープレ開始の時刻 mm:ss（未実施なら空）' },
          end: { type: 'STRING', description: 'ロープレ終了の時刻 mm:ss（未実施なら空）' },
          durationSeconds: { type: 'INTEGER', description: 'ロープレの所要秒数（未実施なら0）' }
        },
        required: ['held', 'start', 'end', 'durationSeconds']
      },
      summary: { type: 'STRING', description: '候補者の総評（3〜4文）' },
      strengths: { type: 'ARRAY', items: { type: 'STRING' }, description: '良かった点（1〜3件）' },
      concerns: { type: 'ARRAY', items: { type: 'STRING' }, description: '懸念点（1〜3件）' }
    },
    required: ['items', 'roleplay', 'summary', 'strengths', 'concerns']
  };

  // Gemini の応答を判定まで済ませた形にそろえる
  function finalizeEvaluation(parsed) {
    const items = {};
    ITEMS.forEach(i => {
      const src = (parsed && parsed.items && parsed.items[i.key]) || {};
      items[i.key] = {
        score: toScore01(src.score) || 0,
        reason: String(src.reason || ''),
        evidence: Array.isArray(src.evidence) ? src.evidence.slice(0, 4).map(e => ({ time: String(e.time || ''), quote: String(e.quote || '') })) : [],
        confidence: ['高', '中', '低'].includes(src.confidence) ? src.confidence : '中'
      };
    });
    const scores = {};
    ITEM_KEYS.forEach(k => { scores[k] = items[k].score; });
    const j = judge(scores, parsed && parsed.roleplay ? parsed.roleplay.held : undefined);
    return {
      criteriaVersion: VERSION,
      items,
      roleplay: parsed && parsed.roleplay ? parsed.roleplay : null,
      summary: String((parsed && parsed.summary) || ''),
      strengths: Array.isArray(parsed && parsed.strengths) ? parsed.strengths.map(String) : [],
      concerns: Array.isArray(parsed && parsed.concerns) ? parsed.concerns.map(String) : [],
      total: j.total,
      mustScore: j.mustScore,
      skillScore: j.skillScore,
      mustOk: j.mustOk,
      judgeable: j.judgeable,
      passed: j.passed,
      offer: j.offer,
      verdict: j.verdict,
      verdictReason: j.reason
    };
  }

  return {
    VERSION, ITEMS, ITEM_KEYS, MUST_KEYS, SKILL_KEYS, MAX_TOTAL, SHEET, MATCH_LABELS,
    toScore01, judge, parseOffer, parseSheetScore,
    normalizeName, matchSheetRow, resolveInterviewer,
    buildEvaluationPrompt, RESPONSE_SCHEMA, finalizeEvaluation
  };
});
