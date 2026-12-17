/* ========================================
   Interview Feedback AI - Demo App Logic
   ======================================== */

// このファイル自身のバージョン。デプロイのたびにここと index.html の
// js/app.js?v= を揃えて更新する。フッター表示とログはこの値を参照するので、
// 画面のバージョン表記＝実際に読み込まれた app.js のバージョンになる
// （キャッシュで古い app.js を掴んでいれば、フッターも古い値のまま出る）。
const APP_VERSION = 'v3.1.0';

/// ===== Mock Data =====
const CRITERIA = [
  { key:'icebreak_listening', name:'アイスブレイク・傾聴力', icon:'🤝' },
  { key:'question_deepening', name:'質問・深掘り力', icon:'🔍' },
  { key:'attract_structure', name:'アトラクト・構造化', icon:'✨' }
];

const MOCK_FEEDBACKS = {
  tanaka: {
    title: '田中面接官_0415.mp4',
    subtitle: '2026/04/15 14:30 ・ 28分 ・ 245MB',
    total: 14, grade: 'A', gradeLabel: '模範的な面接対応', diff: '+4',
    scores: { icebreak_listening: 5, question_deepening: 5, attract_structure: 4 },
    strengths: [
      '冒頭の雑談で非常に自然に応募者の緊張をほぐし、話しやすい安心感のある空気を作れている。',
      '「FAQ集を作成した」という応募者の一言に対し、「周囲の巻き込み方は？」と極めて精度の高い深掘り質問を行い、具体的な行動特性を引き出している。',
      '応募者の発言内容を適切なタイミングで要約し、次の話題へとスムーズに繋ぐ高い傾聴スキルが確認できる。'
    ],
    improvements: [
      '後半の事業説明パートにおいて、自社の魅力アピールに集中するあまり、やや一方的な長話になってしまった点。'
    ],
    details: {
      icebreak_listening: { score: 5, comment: '冒頭でのアイスブレイクが非常に効果的。応募者の話を遮らずにしっかりと最後まで聴き切る姿勢が徹底されており、大変話しやすい雰囲気を作り出せています。', timestamps: ['00:05', '03:45'] },
      question_deepening: { score: 5, comment: '応募者の「FAQ作成」のエピソードに対し、周囲を数字でどう説得したか、また他部署との連携をどう行ったかを具体的に掘り下げる的確な深掘り質問ができています。', timestamps: ['06:10', '09:30'] },
      attract_structure: { score: 4, comment: '自社のカスタマーサポートのビジョン（攻めのCS）を明確に説明できているものの、後半の事業説明パートがやや一方的で長くなってしまった点が惜しいです。', timestamps: ['15:45', '17:45'] }
    },
    overall: '全体として非常に質の高い面接対応です。傾聴と深掘りのバランスが取れており、面接官のスキルが極めて高いレベルにあります。後半の自社アピールの時間配分を最適化するとさらに良いでしょう。',
    transcription: [
      { time: '00:05', speaker: '面接官', text: '本日はお時間をいただきありがとうございます。田中と申します。緊張されていますか？' },
      { time: '00:12', speaker: '応募者', text: 'はい、少し緊張していますが、よろしくお願いいたします。' },
      { time: '00:25', speaker: '面接官', text: '大丈夫ですよ、リラックスしてお話ししましょう。今日はこちらまでどう来られましたか？' },
      { time: '00:32', speaker: '応募者', text: '電車で参りました。外はかなり気温が上がっていますね。' },
      { time: '01:05', speaker: '面接官', text: 'そうですね、水分をしっかり摂ってくださいね。それでは、前職でのカスタマーサポートのご経験について、簡単にお話しいただけますか？' },
      { time: '01:20', speaker: '応募者', text: 'はい。前職ではコールセンターにて約3年間、電話およびメールでの顧客対応を行っておりました。そこでは月間約800件のお問い合わせに対応しておりました。' },
      { time: '02:10', speaker: '面接官', text: '月間800件はかなりのボリュームですね。対応する中で、どのようなお客様を担当されることが多かったですか？' },
      { time: '02:35', speaker: '応募者', text: '主には個人のお客様からのサービス仕様に関するご質問や、一部法人プランのご契約様からのトラブル窓口も担当しておりました。' },
      { time: '03:15', speaker: '面接官', text: 'なるほど、個人と法人の両方に対応されていたのですね。対応品質を保つために、メンタル面や健康面で気をつけていたことはありますか？' },
      { time: '03:45', speaker: '応募者', text: 'どんなに忙しい時でも、第一声の明るさと、相手の話を最後まで遮らずに聴き切ることを心がけ、ストレスは業務後に運動することで発散していました。' },
      { time: '04:30', speaker: '面接官', text: '素晴らしいですね。単に業務をこなすだけでなく、顧客心理に寄り添い自己管理もしっかり行われていたことが伺えます。' },
      { time: '05:30', speaker: '面接官', text: '月間800件は素晴らしい対応数ですね。業務をこなす中で、ご自身で工夫されたポイントはありますか？' },
      { time: '05:45', speaker: '応募者', text: 'よくある質問のパターンを分析し、先回りして解決策を盛り込んだ独自のFAQ集を作成しました。これにより対応時間の20%短縮を達成しました。' },
      { time: '06:10', speaker: '面接官', text: '自発的にFAQ集を作られたのは素晴らしいですね。その FAQ集を他のメンバーに展開する際、周囲から反対や課題はありましたか？またそれをどう乗り越えましたか？' },
      { time: '06:35', speaker: '応募者', text: 'はい、当初は「余計な作業が増える」と一部で反対されましたが、実際に使うことで各自の残業が減るメリットを数字で提示し、導入を説得しました。' },
      { time: '07:15', speaker: '面接官', text: '数字でメリットを示すのは説得力がありますね。周囲を巻き込む上で、他に工夫した点はありますか？' },
      { time: '07:35', speaker: '応募者', text: 'はい、FAQを更新しやすくするため、Googleスプレッドシートと連携させ、誰でも1分で更新できる簡易システムを整えました。' },
      { time: '09:30', speaker: '面接官', text: '素晴らしい工夫ですね。では次の評価項目に移ります。前職のカスタマーサポートで最も困難だったトラブルと、その解決プロセスについて教えてください。' },
      { time: '09:50', speaker: '応募者', text: 'はい、大規模なシステム障害が発生した際、通常の3倍以上の電話が殺到しました。その際は、パニックにならずにお客様の状況を冷静に切り分け、優先度の高い二次被害を防ぐ案内を優先しました。' },
      { time: '10:45', speaker: '面接官', text: 'トラブル発生時、お一人で冷静に対応されたとのことですが、お客様への対応時間を短縮するためのテクニックや心がけはありましたか？' },
      { time: '11:15', speaker: '応募者', text: 'はい、お客様が感情的になっている場合は、まず話を遮らずにすべて吐き出していただくことで、3分ほどで落ち着いていただけることが多かったです。その後、事実確認を冷静に行いました。' },
      { time: '12:00', speaker: '面接官', text: '緊急時こそ冷静なトリアージが必要ですね。その際、他部署への連携はスムーズに行えましたか？' },
      { time: '12:20', speaker: '応募者', text: 'はい、開発チームへ随時障害のパターンを共有し、特設FAQを迅速にアップデートしてもらうよう働きかけました。' },
      { time: '13:30', speaker: '面接官', text: '他部署へのエスカレーションや連携において、伝える情報の整理で気をつけていたことは何ですか？' },
      { time: '14:00', speaker: '応募者', text: '「発生している事象」「影響範囲」「お客様のご要望」を3点にまとめ、チャットで即座に開発へ送るテンプレートを事前に用意して運用していました。' },
      { time: '15:45', speaker: '面接官', text: '自部署だけでなく他部署を巻き込んだ迅速な対応ができていますね。ここからは、当社のカスタマーサポート部門のビジョンについてお話しします。私たちは単なる「受け口」ではなく、顧客の声をプロダクト開発に還元するチームを目指しています。' },
      { time: '16:20', speaker: '応募者', text: '私の「FAQを分析して改善する」という経験とも非常に親和性を感じます。顧客ニーズの分析にはぜひ貢献したいです。' },
      { time: '17:45', speaker: '面接官', text: '当社のCSでは、単なるサポートにとどまらず、プロダクトの仕様改善を提案する『攻めのCS』を求めています。これまでのご経験をどう活かせそうですか？' },
      { time: '18:15', speaker: '応募者', text: 'はい、FAQの作成だけでなく、問い合わせの傾向をタグ付けして月次レポートを作成していました。これと同様に、プロダクト開発会議にCSの代表としてデータを持参し提案できると考えています。' },
      { time: '20:00', speaker: '面接官', text: 'そう言っていただけると嬉しいです。現在チームは10名ほどですが、もしご入社いただいた場合、どのような役割を担っていきたいですか？' },
      { time: '20:30', speaker: '応募者', text: 'まずは実務を通じて信頼を築き、中長期的にはメンバーの研修体制や、対応品質の平準化をリードする役割に挑戦したいです。' },
      { time: '22:15', speaker: '面接官', text: '中長期的にチームリーダーを目指したいとのこと、非常に心強いです。メンバー育成において、ご自身が大切にしたいスタンスはありますか？' },
      { time: '22:45', speaker: '応募者', text: 'ただ正解を教えるのではなく、なぜその対応が必要なのかを背景の顧客心理から説明し、自分で考える力を養ってもらうような指導を心がけたいです。' },
      { time: '25:30', speaker: '面接官', text: '非常に頼もしいですね。何かこちらにご質問はありますか？' },
      { time: '25:50', speaker: '応募者', text: 'はい、入社後にスムーズに業務へキャッチアップするための教育体制や、最初の1ヶ月で期待される成果について教えていただけますでしょうか。' },
      { time: '26:15', speaker: '面接官', text: '良い質問ですね。最初の2週間は座学とOJTで業務知識を学んでいただき、1ヶ月後には標準的な問い合わせ対応を一人で完結できるようになることを期待しています。' },
      { time: '28:00', speaker: '面接官', text: '本日は貴重なお話をたくさんお聞かせいただき、ありがとうございました。気をつけてお帰りください。' }
    ]
  },
  suzuki: {
    title: '鈴木面接官_0412.mp4',
    subtitle: '2026/04/12 10:00 ・ 32分 ・ 310MB',
    total: 11, grade: 'B', gradeLabel: '良好、標準的', diff: '+2',
    scores: { icebreak_listening: 4, question_deepening: 4, attract_structure: 3 },
    strengths: [
      '質問の意図が明確で、次にどんな質問をするのかの構造化ができているため、終始安定した進行が行えている。',
      '応募者の「アパレルでの接客経験」に対して高い興味を示し、仕事の面白さややりがいを上手く聞き出せている。'
    ],
    improvements: [
      '緊張のためか、声のトーンや表情がやや硬く見え、応募者への受容的な雰囲気が十分に伝わっていない点。',
      '応募者が回答に迷って沈黙した際、すぐに助け舟を出さず、ややプレッシャーを与える沈黙を作ってしまった点。'
    ],
    details: {
      icebreak_listening: { score: 4, comment: '丁寧な言葉遣いで対応しており好印象です。もう少し表情を和らげ、共感の相槌（「なるほど」「それは大変でしたね」など）を増やすと雰囲気が和らぎます。', timestamps: ['00:15', '05:00'] },
      question_deepening: { score: 4, comment: 'アパレル店でのクレーム対応エピソードにおいて、具体的な応対内容を引き出す的確な質問ができています。', timestamps: ['07:20', '12:40'] },
      attract_structure: { score: 3, comment: '自社のインサイドセールスの魅力説明がやや機能的な解説に終始しており、働く側の感情（やりがい、成長環境）へのアトラクトがやや不足しています。', timestamps: ['25:10'] }
    },
    overall: '面接官としての基本要件は十分にクリアしています。質問の設計と時間配分は良好ですが、応募者の緊張を解くための「自己開示」や「柔らかなリアクション」を取り入れることで、さらに入社意向を高める面接が可能になります。',
    transcription: [
      { time: '00:10', speaker: '面接官', text: '本日はよろしくお願いいたします。鈴木と申します。緊張なさっていますか？' },
      { time: '00:20', speaker: '応募者', text: '少し緊張していますが、よろしくお願いいたします。鈴木と申します。' },
      { time: '01:30', speaker: '面接官', text: 'アパレルショップにお勤めだったのですね。仕事の中でやりがいを感じた瞬間について教えてください。' },
      { time: '01:45', speaker: '応募者', text: 'お客様の好みやお悩みを引き出して提案し、喜んでいただけた時です。' },
      { time: '02:30', speaker: '面接官', text: 'アパレルからコールセンター（インサイドセールス）への転身を考えたきっかけは何でしょうか？' },
      { time: '03:00', speaker: '応募者', text: '接客の中で培った『顧客の真のニーズを引き出す力』を、より広い範囲で活かしたいと考えたためです。電話越しでも信頼関係を築けるスキルを身につけたいと思いました。' },
      { time: '03:50', speaker: '面接官', text: 'なるほど。ただ、対面と非対面ではコミュニケーションの難しさが大きく異なりますが、その点はどう克服するつもりですか？' },
      { time: '04:30', speaker: '応募者', text: 'ええと、そうですね...やはり表情が見えない分、声のトーンや話すスピードに一層気をつける必要があると考えています。' },
      { time: '05:10', speaker: '面接官', text: '分かりました。では、アパレルでの販売目標に対する取り組みについて教えてください。' },
      { time: '05:40', speaker: '応募者', text: '個人目標として月間120%達成を掲げ、顧客カルテの作成と事前のスタイリング提案を徹底し、リピート率向上に努めました。' },
      { time: '06:30', speaker: '面接官', text: 'なるほど。目標達成のための具体的なアクションプランはご自身で立てたのですか？' },
      { time: '06:50', speaker: '応募者', text: 'はい、店長と相談しながら週単位での数値をトラッキングしました。' },
      { time: '07:20', speaker: '面接官', text: 'ありがとうございます。これまでで特に対応が難しかったお客様とのエピソードはありますか？' },
      { time: '07:40', speaker: '応募者', text: '商品の配送遅延でお叱りを受けたことがありました。その際は徹底的にお話を傾聴し、誠実に対応いたしました。' },
      { time: '08:15', speaker: '面接官', text: '徹底的な傾聴ですか。具体的に相手の話のどういう部分にフォーカスし、どのような言葉かけを行いましたか？' },
      { time: '08:35', speaker: '応募者', text: 'まずは「楽しみにされていた予定を壊してしまったこと」へのお詫びを述べ、相手の感情に徹底して寄り添いました。' },
      { time: '10:15', speaker: '面接官', text: 'お詫びと寄り添いですね。その結果、そのお客様との関係はどう変化しましたか？' },
      { time: '10:35', speaker: '応募者', text: '最終的には「丁寧に対応してくれてありがとう、またここで購入するよ」と言っていただき、リピート購入に繋がりました。' },
      { time: '11:45', speaker: '面接官', text: 'それは素晴らしい実績ですね。アパレルとインサイドセールスでは顧客との関わり方に違いがありますが、難しさを感じる部分はどこだと思いますか？' },
      { time: '12:15', speaker: '応募者', text: 'アパレルは対面なので表情で感情を察せますが、電話やチャットでは言葉遣いや声のトーンだけで信頼感を与える必要がある点です。' },
      { time: '13:40', speaker: '面接官', text: 'クレームをチャンスに変えた素晴らしい体験ですね。では、インサイドセールスとしてのキャリアビジョンについてどうお考えですか？' },
      { time: '14:10', speaker: '応募者', text: 'ゆくゆくは新規メンバーの育成や、商談獲得率を向上させるためのトークスクリプト改善など、組織全体の成果最大化に貢献したいです。' },
      { time: '15:30', speaker: '面接官', text: 'なるほど、メンバー育成にも意欲があるのですね。これまで後輩の指導やトレーニングに関わったご経験はありますか？' },
      { time: '16:00', speaker: '応募者', text: 'はい、前職の店舗で新入社員のOJTリーダーを担当し、接客マニュアルのブラッシュアップや現場指導を行いました。' },
      { time: '18:00', speaker: '面接官', text: 'なるほど。チームでの協働において、大切にしている価値観はありますか？' },
      { time: '18:25', speaker: '応募者', text: '他メンバーの良いアプローチを積極的に真似し、自分の成功パターンも惜しみなく共有することでお互いを高め合うことを大切にしています。' },
      { time: '22:30', speaker: '面接官', text: 'ありがとうございます。それでは、当社のサービス内容や今後の目標について少し説明させていただきますね。' },
      { time: '23:00', speaker: '応募者', text: 'はい、よろしくお願いいたします。' },
      { time: '24:10', speaker: '面接官', text: '当社のサービスはBtoBのSaaS製品で、お客様の課題をヒアリングして適切な資料をお送りする流れになります。' },
      { time: '24:45', speaker: '応募者', text: 'BtoBの商材は未経験ですが、基本的な製品知識をいち早く吸収し、顧客のビジネスモデルを理解してアプローチしたいと考えています。' },
      { time: '26:15', speaker: '面接官', text: 'インサイドセールスは、マーケティングとフィールドセールスを繋ぐハブとなる重要ポジションです。このあたりの連携についてはどう思われますか？' },
      { time: '26:40', speaker: '応募者', text: '前職でも部署間の情報共有の重要性を実感していました。顧客の温度感を正しく引き継ぐ仕組み作りに注力したいです。' },
      { time: '29:50', speaker: '面接官', text: 'ありがとうございます。最後に、入社時期や希望勤務地について確認させてください。' },
      { time: '30:15', speaker: '応募者', text: '内定をいただけましたら、現職の引き継ぎを経て1ヶ月後には勤務可能です。勤務地は東京本社を希望します。' },
      { time: '32:00', speaker: '面接官', text: 'お疲れ様でした。本日の面接は以上となります。ありがとうございました。' }
    ]
  },
  yamada: {
    title: '山田面接官_0410.mp4',
    subtitle: '2026/04/10 16:00 ・ 25分 ・ 198MB',
    total: 8, grade: 'C', gradeLabel: '一部改善が必要', diff: '-1',
    scores: { icebreak_listening: 3, question_deepening: 2, attract_structure: 3 },
    strengths: [
      '終始丁寧な言葉遣いであり、応募者に対して敬意を持って接することができている。',
      '会社の就業形態（在宅ワーク等）に関する事務的な説明は、淀みなくクリアに行えている。'
    ],
    improvements: [
      '応募者の回答に対して「はい、わかりました」と受け流すだけで、次の質問項目へ機械的に移ってしまい、深掘り質問がほぼ行われていない点。',
      '応募者の「在宅ワークが楽そうだから」というやや懸念のある動機に対し、切り返しや業務の難しさ・現実を正しく提示できていない点。'
    ],
    details: {
      icebreak_listening: { score: 3, comment: '言葉遣いは終始丁寧ですが、全体的に尋問のような冷淡なトーンになっており、共感や歓迎の姿勢が伝わりにくいです。', timestamps: ['01:00', '08:30'] },
      question_deepening: { score: 2, comment: '志望動機や前職の退職理由など、重要な懸念点（在宅の動機が希薄等）に対して全く深掘りがされておらず、単に質問リストを消化するだけになっています。', timestamps: ['02:30', '05:00'] },
      attract_structure: { score: 3, comment: '業務説明は淡々と行われていますが、在宅ワークの難しさや期待値の設定が不足しており、ミスマッチ防止のためのアトラクトになっていません。', timestamps: ['16:20'] }
    },
    overall: '質問設計と深掘りの技術についてトレーニングが必要です。マニュアル通りの質問をこなすだけでなく、応募者の発言に耳を傾け、気になった点や懸念点をその場で掘り下げる「対話型」の面接スタイルを意識してください。',
    transcription: [
      { time: '00:08', speaker: '面接官', text: '本日はよろしくお願いいたします。山田と申します。' },
      { time: '00:15', speaker: '応募者', text: 'よろしくお願いいたします。山田と申します。' },
      { time: '01:00', speaker: '面接官', text: '本日の面接ですが、大体20分から30分程度を予定しております。最初はご挨拶も兼ねて、簡単な雑談から始めさせていただきます。本日はオンラインですが、聞き取りやすさに問題はありませんか？' },
      { time: '01:20', speaker: '応募者', text: 'はい、映像も音声も非常にクリアに届いておりますので問題ありません。' },
      { time: '01:45', speaker: '面接官', text: 'それは良かったです。途中で接続が悪くなった場合はいつでもおっしゃってください。' },
      { time: '02:00', speaker: '応募者', text: '承知いたしました。ご配慮いただきありがとうございます。' },
      { time: '02:30', speaker: '面接官', text: '今回の志望動機をお伺いできますか？' },
      { time: '02:50', speaker: '応募者', text: 'はい。在宅ワークに興味がありまして、コールセンターならパソコンを使って仕事ができると思い応募しました。' },
      { time: '03:10', speaker: '面接官', text: 'わかりました。パソコンの操作は得意ですか？' },
      { time: '03:25', speaker: '応募者', text: 'ネットサーフィンや動画編集などをしておりますので、キーボード入力は早い方です。' },
      { time: '04:10', speaker: '面接官', text: 'わかりました。前職ではどのようなお仕事をされていましたか？' },
      { time: '04:25', speaker: '応募者', text: 'アパレル店舗でのレジや在庫管理、それと簡単なデータ入力を担当しておりました。' },
      { time: '05:00', speaker: '面接官', text: 'わかりました。アパレルを退職された理由は何ですか？' },
      { time: '05:15', speaker: '応募者', text: 'シフトが不規則で体調管理が難しくなり、もう少し安定した時間帯で働きたいと思ったためです。' },
      { time: '06:00', speaker: '面接官', text: 'わかりました。今回の在宅勤務での業務ですが、トラブルが発生した場合は一人で対処する必要がありますが、問題ないですか？' },
      { time: '06:25', speaker: '応募者', text: 'チャットツールなどでマニュアルを見ながら進められれば、問題ないと思います。' },
      { time: '07:10', speaker: '面接官', text: 'わかりました。では、これまで一番嬉しかった仕事のエピソードはありますか？' },
      { time: '07:30', speaker: '応募者', text: 'お客様にお礼の言葉を直接いただいたときに、やりがいを感じました。' },
      { time: '08:30', speaker: '面接官', text: 'わかりました。では次の質問に移ります。ストレスは溜まりやすい方ですか？' },
      { time: '08:45', speaker: '応募者', text: '趣味の旅行などで発散していますので、大丈夫だと思います。' },
      { time: '10:10', speaker: '面接官', text: 'そうですか。では、週に何日程度勤務を希望されますか？' },
      { time: '10:25', speaker: '応募者', text: '週に3日、1日3時間程度を希望いたします。' },
      { time: '13:00', speaker: '面接官', text: 'わかりました。その勤務時間で、ご家庭との両立は問題なくできそうですか？' },
      { time: '13:20', speaker: '応募者', text: 'はい、家族の協力も得られておりますので、勤務時間内は業務に集中して取り組めます。' },
      { time: '14:30', speaker: '面接官', text: 'わかりました。パソコンのスペックやご自宅のネットワーク環境は、在宅勤務に適していますか？' },
      { time: '14:55', speaker: '応募者', text: 'はい、光回線を引いており、静かな個室で作業できますのでセキュリティや防音面も問題ありません。' },
      { time: '16:20', speaker: '面接官', text: 'わかりました。では、業務内容に関する説明をスライドを使って行います。当社のカスタマーサポートは、主にメールとチャットでの対応がメインとなります。' },
      { time: '16:50', speaker: '応募者', text: 'メールとチャットですね。文章でのコミュニケーションには自信がありますので、安心いたしました。' },
      { time: '20:00', speaker: '面接官', text: 'わかりました。では、入社後のトレーニングフローについてです。最初の1週間はマニュアルの読み込みとロールプレイングを行います。' },
      { time: '20:30', speaker: '応募者', text: 'しっかりとステップを踏んで学べる環境があるのですね。頑張ります。' },
      { time: '21:30', speaker: '面接官', text: 'わかりました。オンラインでのコミュニケーションにおいて、ご自身で気をつけたいことはありますか？' },
      { time: '21:50', speaker: '応募者', text: 'テキストチャットでは感情が伝わりづらいため、丁寧すぎるほどの表現を心がけ、早めのリアクションを行うようにしたいです。' },
      { time: '23:15', speaker: '面接官', text: 'わかりました。何か質問はありますか？' },
      { time: '23:30', speaker: '応募者', text: '特にありません。わかりやすいご説明ありがとうございました。' },
      { time: '25:00', speaker: '面接官', text: 'わかりました。本日の面接はこれで終了します。ありがとうございました。' }
    ]
  },
  sato: {
    title: '佐藤面接官_0417.mp4',
    subtitle: '2026/04/17 14:00 ・ 30分 ・ 268MB',
    total: 13, grade: 'A', gradeLabel: '模範的な面接対応', diff: 'NEW',
    scores: { icebreak_listening: 5, question_deepening: 4, attract_structure: 4 },
    strengths: [
      '非常に明るくエネルギッシュな態度で、応募者を歓迎する姿勢が強く感じられる。',
      '応募者の自己紹介から「架電実績」の数値にすぐ着目し、アプローチ手法や工夫した点を具体的に聞き出せている。',
      '自社の営業部門のセグメント構成や求める人材像を、非常に明快かつ魅力的にアピールできている。'
    ],
    improvements: [
      '応募者の「短期転職」という履歴書の懸念点に対し、一言尋ねて納得しただけで、組織適応性に関する更なる確認を省略してしまった点。'
    ],
    details: {
      icebreak_listening: { score: 5, comment: '冒頭から「リモートですが問題ないですか？」と優しく声かけし、応募者が話しやすいようにうなずきや相槌を大きく取っています。', timestamps: ['00:05', '01:15'] },
      question_deepening: { score: 4, comment: 'アポイント率の数値に対して、その成果を出した要因（時間帯分析など）を論理的に解きほぐす良い質問設計でした。', timestamps: ['08:45', '14:20'] },
      attract_structure: { score: 4, comment: '自社のIT商材の強みを魅力的に語れています。営業チームの構成や研修体制についても構造的に説明できています。', timestamps: ['22:10'] }
    },
    overall: '非常に頼もしく、魅力的な面接官です。応募者の営業的資質を見極めつつ、自社の強みを熱意を持って伝えられています。今後は、応募者の「組織適応性」や「マニュアル遵守姿勢」など、協調性に関するチェック質問を1つ加えると、よりバランスの良い面接評価になります。',
    transcription: [
      { time: '00:05', speaker: '面接官', text: '本日はお時間をいただきありがとうございます！佐藤と申します。どうぞよろしくお願いいたします。' },
      { time: '00:15', speaker: '応募者', text: 'よろしくお願いいたします。佐藤と申します。' },
      { time: '00:45', speaker: '面接官', text: '本日はリモートでの面接となりますが、通信環境などは問題ないでしょうか？' },
      { time: '00:55', speaker: '応募者', text: 'はい、問題なく聞こえております。画面もクリアに見えております。' },
      { time: '01:15', speaker: '面接官', text: '良かったです！それでは最初に、簡単にご自身の自己紹介をお願いできますでしょうか。' },
      { time: '01:30', speaker: '応募者', text: 'はい。直近の2年間はコールセンターでのアウトバウンド営業に従事しており、主に新規の顧客開拓を担当しておりました。' },
      { time: '02:20', speaker: '面接官', text: '自己紹介ありがとうございます。新規の顧客開拓をメインでご担当されていたのですね。非常にやりがいのある分野ですね。' },
      { time: '03:10', speaker: '面接官', text: '前職のコールセンターでの営業実績について、アポイント率平均4.8%というのは非常に高いですね。具体的にどう分析して達成されたのですか？' },
      { time: '03:30', speaker: '応募者', text: '光回線の新規架電にて、繋がりやすい時間帯のログ解析と、最初の5秒のトークスクリプトを顧客のテンポに合わせて調整しました。' },
      { time: '04:15', speaker: '面接官', text: '「最初の5秒のテンポ調整」というのは具体的にどのような工夫ですか？' },
      { time: '04:35', speaker: '応募者', text: '例えば、忙しそうな声の場合は「1分だけ」と要約し、そうでない場合は興味を引く質問から入るなど、声質から相手の状況を察知して切り替えていました。' },
      { time: '05:20', speaker: '面接官', text: '素晴らしいアドリブと実行力ですね！相手の状況を察知してコントロールしている。では、架電数が落ち込んだり、モチベーション維持が難しかったりした時はどう対応しましたか？' },
      { time: '05:50', speaker: '応募者', text: 'アポイントが取れない時こそ、断られた理由をログに記録し、\'_この時間帯はこのトークが良い\'_といった仮説検証を繰り返すことで、ゲーム感覚で楽しんで乗り切りました。' },
      { time: '06:40', speaker: '面接官', text: 'なるほど、仮説検証を自発的に楽しむ姿勢は当社の営業カルチャーにも非常にマッチしています！他メンバーとのナレッジ共有はされましたか？' },
      { time: '07:10', speaker: '応募者', text: 'はい、週次のミーティングで私のトークパターンをリスト化して共有したところ、チーム全体の平均アポイント率が15%向上しました。' },
      { time: '08:00', speaker: '面接官', text: 'それはチームへの素晴らしい貢献ですね！ぜひ具体的な数値をお聞きしたいですが、どうトラッキングしましたか？' },
      { time: '08:20', speaker: '応募者', text: 'スプレッドシートを用いて、メンバーごとのアポイント数とトークパターンを紐付けを行いました。' },
      { time: '08:45', speaker: '面接官', text: 'なるほど、数値の可視化まで徹底されていたのは流石です。ぜひ当社のIT商材の営業チームでもその強みを発揮していただきたいです。当社の営業は現在3つのセグメントに分かれていまして...' },
      { time: '10:30', speaker: '面接官', text: 'この3つのセグメントの中で、ご自身の経験が最も活きると感じるのはどこでしょうか？' },
      { time: '11:00', speaker: '応募者', text: 'やはり新規アプローチを中心とするアウトバウンド部門です。前職での即座のスクリプト改善力を活かして、初動の商談化率を高められると確信しています。' },
      { time: '11:15', speaker: '面接官', text: 'アウトバウンド営業において、新規開拓での架電リストの選定やアプローチ先の優先順位付けはどのようにされていましたか？' },
      { time: '11:45', speaker: '応募者', text: '過去の取引実績や業種別の架電結果データを基に、アポイント獲得率の高い業種トップ3を抽出し、朝の早い時間帯に集中してアプローチするなどの工夫をしておりました。' },
      { time: '12:50', speaker: '面接官', text: '非常に頼もしい回答ですね！実際にその部署では個人の裁量も大きく、挑戦的なカルチャーです。そのような環境でプレッシャーに直面した時、どう克服しますか？' },
      { time: '13:20', speaker: '応募者', text: 'プレッシャーや厳しい状況こそ、自分の成長の最大の機会だと捉えています。課題を細分化し、小さな成功を積み上げることで乗り越えてきました。' },
      { time: '15:00', speaker: '面接官', text: 'プレッシャーに強いのは心強いです。ところで、これまで営業職をされる中で、最も狙い通りにいかず辛かったエピソードは何ですか？' },
      { time: '15:20', speaker: '応募者', text: '入社直後、目標が3ヶ月連続で未達成だった時期です。その際は、成績トップの先輩に同行をお願いし、トークのテンポや間取りの違いを徹底的に分析して克服しました。' },
      { time: '15:40', speaker: '面接官', text: '素晴らしいレジリエンス（精神的回復力）をお持ちですね。当社の行動指針にもぴったりです！' },
      { time: '18:20', speaker: '面接官', text: '当社の製品群についての説明は以上ですが、ここまでの部分で何かご質問はありますか？' },
      { time: '18:45', speaker: '応募者', text: '実際のチームにおける評価制度や、目標設定のフローについて教えていただけますか。' },
      { time: '21:15', speaker: '面接官', text: '目標設定は四半期ごとに行われ、定量目標と定性的な挑戦目標の双方で評価します。やりがいは非常に大きいですよ！' },
      { time: '21:45', speaker: '応募者', text: '定性的な挑戦目標も評価対象になるのは非常に魅力的ですね。実力を存分に発揮できると感じます。' },
      { time: '22:10', speaker: '面接官', text: 'なるほど。チームの構成としては、現在は20代から30代がメインで、活気のある営業チームになっています。' },
      { time: '22:40', speaker: '応募者', text: '若手が多く活気があるのですね。お互いにノウハウを共有しつつ競い合える環境は非常に魅力的だと感じます。' },
      { time: '24:40', speaker: '面接官', text: 'そうですね。自発的に動く人が評価される組織です。他にご質問や, 確認しておきたい点はありますか？' },
      { time: '25:10', speaker: '応募者', text: '入社までに自主学習しておくと良い業界知識や製品の仕様書などがあれば、教えていただきたいです。' },
      { time: '26:00', speaker: '面接官', text: '業界知識については、入社後に研修プログラムがありますので、そこまで心配しなくても大丈夫です。' },
      { time: '26:30', speaker: '応募者', text: '研修プログラムが整っているのですね、それを聞いて安心いたしました。自社プロダクトの価値を正しく伝えられるよう、まずは基礎からしっかり学びたいです。' },
      { time: '27:30', speaker: '面接官', text: '意欲的で素晴らしいですね！入社決定後に、おすすめの書籍リストと初級マニュアルを送付しますので、そちらを参考にしてください。' },
      { time: '30:00', speaker: '面接官', text: '本日はありがとうございました。今後の流れについては後ほどメールでご連絡いたします。' }
    ]
  },
  takahashi: {
    title: '高橋面接官_0417.mp4',
    subtitle: '2026/04/17 14:00 ・ 27分 ・ 231MB',
    total: 11, grade: 'B', gradeLabel: '良好、標準的', diff: 'NEW',
    scores: { icebreak_listening: 4, question_deepening: 4, attract_structure: 3 },
    strengths: [
      '非常に穏やかで誠実な対応。応募者の話を否定せず、クッション言葉（おっしゃる通りですね、等）を用いて丁寧に肯定している。',
      'トラブル対応の経験を聞く際、事実関係と応募者の心境の変化を丁寧に切り分けてヒアリングできている。'
    ],
    improvements: [
      '会社説明や求める人物像の説明が少々教科書的（ホームページの文言そのまま）であり、会社独自の魅力が応募者に伝わりにくい点。',
      '応募者がエスカレーション重視の姿勢を示したのに対し、一歩進んだ「自己判断の基準」についても問いを投げかけておきたかった点。'
    ],
    details: {
      icebreak_listening: { score: 4, comment: '応募者を安心させる受容力は抜群です。話し方が非常に優しく、相手が話しやすいペースを保つことができています。', timestamps: ['02:40', '12:10'] },
      question_deepening: { score: 4, comment: 'クレーム対応での対応手順やエスカレーションのフローについて、漏れのない確認的質問ができています。', timestamps: ['07:15', '09:30'] },
      attract_structure: { score: 3, comment: '業務のメリットは説明できていますが、会社のビジョンや「なぜこの仕事をやってほしいのか」という動機付けの提示が弱いです。', timestamps: ['20:00'] }
    },
    overall: '応募者の素直さや業務適性を安心して確認できる、丁寧な面接進行でした。アトラクト力をさらに高めるために、次期採用面接では「自分がこの会社に入って一番やりがいを感じている生の声」を織り交ぜてアピールすると効果的です。',
    transcription: [
      { time: '00:08', speaker: '面接官', text: '本日はどうぞよろしくお願いいたします。高橋と申します。' },
      { time: '00:15', speaker: '応募者', text: 'よろしくお願いいたします。高橋と申します。' },
      { time: '00:45', speaker: '面接官', text: '本日の流れですが、まずは簡単に自己紹介をいただき、その後で前職の通信販売センターでのご経験について伺い、最後に当社について説明させていただきますね。' },
      { time: '01:20', speaker: '応募者', text: '承知いたしました。よろしくお願いいたします。私の自己紹介をさせていただきます。' },
      { time: '01:50', speaker: '面接官', text: 'はい、お願いいたします。前職ではインバウンド対応がメインだったようですが、具体的にどのような体制のセンターでしたか？' },
      { time: '02:10', speaker: '応募者', text: '約50名規模のコールセンターで、私は主に化粧品や健康食品のカスタマーサポート窓口のオペレーターとして稼働しておりました。' },
      { time: '02:40', speaker: '面接官', text: '通信販売の受信センターで働かれていたのですね。どのようなお問い合わせが多かったですか？' },
      { time: '03:00', speaker: '応募者', text: '定期購入の解約や変更、商品の初期不良に対するお問い合わせでした。' },
      { time: '03:40', speaker: '面接官', text: 'なるほど、定期購入の変更やトラブル対応が主だったのですね。品質を保つために日頃から心がけていたことはありますか？' },
      { time: '04:10', speaker: '応募者', text: 'お客様の言葉の裏にある不満や疑問を先回りして察知し、できるだけ一度の通話で疑問がすべて解決するように、FAQの検索スピードを上げる練習を行っていました。' },
      { time: '04:50', speaker: '面接官', text: '一度の通話で解決させる（First Contact Resolution）姿勢、素晴らしいですね。業務の中で、情報のキャッチアップはどうされていましたか？' },
      { time: '05:30', speaker: '応募者', text: '毎朝、業務開始の15分前に新着の通知情報を必ず確認し、分からない点は先輩に事前に確認する習慣をつけていました。' },
      { time: '06:15', speaker: '面接官', text: '非常に真面目で堅実な取り組みですね。信頼がおけます。では、特に印象に残っているトラブルやクレームの事例についてお伺いできますか？' },
      { time: '07:15', speaker: '面接官', text: 'なるほど。お怒りのお客様に対応した経験と、その時の対処方法について教えていただけますか？' },
      { time: '07:35', speaker: '応募者', text: 'はい。まずは配送遅延に対するお詫びを述べ、配送会社のステータスを確認のうえ迅速に代替案を提示いたしました。' },
      { time: '08:00', speaker: '面接官', text: 'おっしゃる通り、迅速な代替案の提示は最も重要ですね。その際、マニュアルの範囲を超える要望をされた場合は、どのように判断して対応しましたか？' },
      { time: '08:20', speaker: '応募者', text: '独断で判断せず、リーダーへ速やかに状況をエスカレーションして判断を仰ぎました。' },
      { time: '10:15', speaker: '面接官', text: 'エスカレーションの判断基準はご自身の中で明確に決まっていましたか？' },
      { time: '10:45', speaker: '応募者', text: 'はい、金銭的な返金対応や、二次クレームに発展する恐れがある場合、またはマニュアルに直接の記載がない特例については、即座に報告するルールを徹底していました。' },
      { time: '13:30', speaker: '面接官', text: 'なるほど。マニュアル遵守と柔軟な報告姿勢がしっかりできていますね。では、今回の転職理由について教えてください。' },
      { time: '14:00', speaker: '応募者', text: 'これまでは受信のみの対応でしたが、顧客の声を分析して自社製品の改善案を企画するような、より上流の役割に挑戦したいと考えたためです。' },
      { time: '17:15', speaker: '面接官', text: '新卒採用やCSを製品改善のエンジンにするという当社のビジョンに共感いただいたのですね。当社の環境は、スタートアップ気質が残っていますが、その点はどうですか？' },
      { time: '17:45', speaker: '応募者', text: '新しい仕組みやルールを自分たちで作り上げていく過程に携われるのは、前職の大規模センターにはなかった魅力であり、非常にやりがいを感じます。' },
      { time: '20:30', speaker: '面接官', text: '素晴らしい意気込みですね！ただ、変化の激しい環境なのでスピード感も求められますが、適応できそうですか？' },
      { time: '21:00', speaker: '応募者', text: 'はい、前職でも新商品の発売日などは急激な状況変化がありましたが、臨機応変に対応してきた経験があります。' },
      { time: '23:45', speaker: '面接官', text: 'わかりました。最後に、入社後に挑戦してみたい具体的なアイデアや領域はありますか？' },
      { time: '24:15', speaker: '応募者', text: 'まずはメンバーとしての実務を極めつつ、ゆくゆくは問い合わせ分類の自動タグ付けシステムなどを提案し、業務効率化に貢献したいです。' },
      { time: '24:45', speaker: '面接官', text: '面白いアイデアですね！ぜひ入社後に提案してください。では、面接としては以上となります。' },
      { time: '27:00', speaker: '面接官', text: '本日は面接にお越しいただき、本当にありがとうございました。' }
    ]
  },
  ito: {
    title: '伊藤面接官_0416.mp4',
    subtitle: '2026/04/16 16:00 ・ 35分 ・ 312MB',
    total: 10, grade: 'B', gradeLabel: '良好、標準的', diff: 'NEW',
    scores: { icebreak_listening: 4, question_deepening: 3, attract_structure: 3 },
    strengths: [
      '非常に明るくフレンドリーな接し方で、笑いを交えながら応募者との距離感を一気に縮めることに成功している。',
      '会社の福利厚生や働く時間帯の融通について、応募者の希望に親身に寄り添いながら相談に乗れている。'
    ],
    improvements: [
      '応募者と話が盛り上がるあまり、フランクになりすぎて面接官としての適度な緊張感が薄れてしまった点。',
      '応募者が過去の短期離職（半年未満の退職）に言及した際、その根本的な退職理由（耐性不足や組織不適応など）への確認や深掘り質問が甘かった点。'
    ],
    details: {
      icebreak_listening: { score: 4, comment: '親しみやすいキャラクターで応募者の素の表情を引き出せています。ただし、友達同士のようなフランクさに偏らないよう注意も必要です。', timestamps: ['01:10', '15:00'] },
      question_deepening: { score: 3, comment: '過去の「アポ取りが楽しかった」話はよく聞けていますが、複数の短期離職について「何が障壁だったのか」を問う厳しい質問を避けてしまった傾向があります。', timestamps: ['08:20'] },
      attract_structure: { score: 3, comment: 'シフトの柔軟性の説明は明快ですが、業務自体の成果プレッシャーなど、ネガティブな側面の説明が軽く扱われており、ミスマッチ防止のための現実提示（リアル・ジョブ・プレビュー）がやや不十分です。', timestamps: ['25:30'] }
    },
    overall: '量よりも質や相性を重視する面接進行でした。採用決定のための「見極め質問（厳しい退職理由の確認など）」の精度を高めることが課題です。親しみやすさを維持しつつ、要所でフォーマルな視点を取り入れた見極めができるようステップアップを目指しましょう。',
    transcription: [
      { time: '00:05', speaker: '面接官', text: 'こんにちは！本日はどうぞよろしくお願いいたします。伊藤と申します！お話しできて嬉しいです。' },
      { time: '00:15', speaker: '応募者', text: 'よろしくお願いいたします。伊藤と申します。' },
      { time: '01:00', speaker: '面接官', text: '今日は天気が良いですね！オフィスまで来られるのは大変でしたか？' },
      { time: '01:20', speaker: '応募者', text: 'いえ、駅から地下道を通って来られたので、思ったよりスムーズに到着しました。' },
      { time: '02:00', speaker: '面接官', text: 'そうなんですね！良かった〜。前職のテレマのお仕事について、どういった商材を扱われていたのか、フランクに教えていただけますか？' },
      { time: '02:30', speaker: '応募者', text: 'はい、主に個人向けの通販商品の定期購入のご案内や、美容関係のアポイント取得などを担当しておりました。' },
      { time: '03:10', speaker: '面接官', text: '美容関係！楽しそうですね〜。応募者の方の明るい雰囲気なら、お客様もついつい話し込んじゃいそうですね！' },
      { time: '03:35', speaker: '応募者', text: 'ありがとうございます（笑）。実際にお客様と趣味のお話で盛り上がることもよくありました。' },
      { time: '04:10', speaker: '面接官', text: '前職ではテレマーケティングをされていたんですね。お仕事は楽しかったですか？' },
      { time: '04:30', speaker: '応募者', text: 'はい。世間話を交えながら、お客様と仲良くなってアポイントを取るのが本当に楽しかったです！' },
      { time: '05:15', speaker: '面接官', text: '分かります、その楽しさは本当に大切ですよね！目標の数値も厳しいじゃないですか？どうやって数字を追っていました？' },
      { time: '05:45', speaker: '応募者', text: 'そうですね、目標件数はありましたが、私はあまり数字を意識しすぎず、『次の方との会話を楽しもう』とポジティブに取り組んでいました。' },
      { time: '06:30', speaker: '面接官', text: 'あはは、なるほど！確かに楽しむのが一番の結果の近道だったりしますよね。求めている姿勢に近いです。引く力がある。でも、チームの中で意見が対立した時とかはどうしていました？' },
      { time: '06:55', speaker: '応募者', text: '基本的には聞き役に回り、お互いの意見の良い部分を組み合わせて調整するように心がけていました。' },
      { time: '07:35', speaker: '面接官', text: '素晴らしい調整力！チームのムードメーカー的存在だったんですね。' },
      { time: '08:20', speaker: '面接官', text: 'なるほど〜、世間話から仲良くなるのは伊藤さんの人徳ですね！ただ、アポを取るプレッシャーや厳しいお断りで心が折れそうになることはありませんでしたか？' },
      { time: '08:45', speaker: '応募者', text: 'ガチャ切りされると少しショックでしたが、次の方に気持ちを切り替えて乗り切りました。' },
      { time: '11:15', speaker: '面接官', text: 'ポジティブで切り替えが早いのですね！テレマーケティングのコール数はどれくらいでしたか？' },
      { time: '11:45', speaker: '応募者', text: '1日に平均して120件から150件ほどの架電を行い、アポイント獲得目標を毎月安定して達成しておりました。' },
      { time: '14:30', speaker: '面接官', text: '1日150件！かなりの行動量ですね！お客様と仲良くなるための会話の「掴み」のコツなどはありますか？' },
      { time: '15:00', speaker: '応募者', text: '相手の話すスピードや声のトーンに自分の波長を合わせる『ペーシング』という技術を意識して、警戒心を解いておりました。' },
      { time: '20:00', speaker: '面接官', text: '切り替えが早いのは素晴らしい！ただ、履歴書を見るといくつか短期のご転職があるようですが、これはどうしてですか？' },
      { time: '20:20', speaker: '応募者', text: '家庭の事情や引っ越しなどが重なり、やむを得ず離職することになりました。今は完全に落ち着いております。' },
      { time: '23:45', speaker: '面接官', text: 'なるほど。転職回数についてもご事情があったのですね。今回の入社にあたって、長く安定して働けそうでしょうか？' },
      { time: '24:15', speaker: '応募者', text: 'はい、家庭の状況も落ち着き、今回は腰を据えて長期的にキャリアを築いていきたいと考えております。' },
      { time: '27:30', speaker: '面接官', text: '分かりました。入社後の配属ですが、まずは新規アポイント獲得のチームを想定していますが、問題なさそうでしょうか？' },
      { time: '28:00', speaker: '応募者', text: 'はい、前職のアウトバウンドの経験が最も活かせる領域ですので、ぜひチームに貢献したいです。' },
      { time: '35:00', speaker: '面接官', text: 'ご事情があったのですね、わかりました！ではこれで面接を終了します。ありがとうございました！' }
    ]
  }
};

// デモ用のサンプル録画。実データが1件も無いときだけ表示する。
// 以前は同じ配列が3か所に書かれていて、片方だけ直すと挙動がずれていたので1本にまとめた。
const DEMO_VIDEOS = [
  { key: 'sato', name: '佐藤面接官_0417.mp4', date: '2026/04/17', duration: '30分', size: '268 MB', status: 'pending', grade: '—', score: null, isNew: true, hidden: true, group: '佐藤面接官' },
  { key: 'takahashi', name: '高橋面接官_0417.mp4', date: '2026/04/17', duration: '27分', size: '231 MB', status: 'pending', grade: '—', score: null, isNew: true, hidden: true, group: '高橋面接官' },
  { key: 'ito', name: '伊藤面接官_0416.mp4', date: '2026/04/16', duration: '35分', size: '312 MB', status: 'pending', grade: '—', score: null, isNew: true, hidden: true, group: '伊藤面接官' }
];
const DEMO_VIDEO_KEYS = DEMO_VIDEOS.map(v => v.key);
// デモ結果を保存してよいのはこの3件だけ。実際にアップロードされた録画
// （custom_ で始まるキー）にデモ結果を書き込むことは、どの経路でも許さない。
const PRESET_DEMO_KEYS = ['sato', 'takahashi', 'ito'];

let HISTORY_DATA = [];
let VIDEOS_DATA = [];
let firebaseDb = null;
let SHARED_API_KEY = '';

// 既定の Firebase 接続先。設定画面の初期値・起動時の接続・共有APIキーの REST 取得の
// 3か所で同じ値を使う（以前は2か所にベタ書きされていて、片方だけ直すと食い違った）。
const DEFAULT_FIREBASE_CONFIG = {
  apiKey: "AIzaSyDObpH4ht2ky2BOXMFKnKezX3L6izKPicg",
  authDomain: "interview-feedback-team.firebaseapp.com",
  projectId: "interview-feedback-team",
  storageBucket: "interview-feedback-team.firebasestorage.app",
  messagingSenderId: "116272718812",
  appId: "1:116272718812:web:dd78b59c9404bfa5fbe519"
};

function getFirebaseConfig() {
  const saved = localStorage.getItem('gemini_firebase_config');
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {
      console.warn('保存された Firebase 設定が壊れているため、既定値を使います:', e);
    }
  }
  return DEFAULT_FIREBASE_CONFIG;
}

// ===== 共有 Gemini APIキーの取得 =====
// 共有キーは Firestore の shared_settings/gemini に置いてあり、通常は SDK の
// onSnapshot で届く。ただし onSnapshot は常時接続（WebChannel / long polling）を張るため、
// 社内プロキシ・広告ブロッカー・拡張機能に塞がれると「いつまでも届かない」状態になる。
// そのとき同期バッジは接続確認前に 🟢 を出してしまうので本人には正常に見え、
// 分析を押した瞬間だけ「APIキーが設定されていません」が出る（他の人の環境で実際に起きた）。
//
// そこで、ふつうの HTTPS GET 1回で済む REST でも並行して取りに行き、
// 取れたら localStorage に控える。次回以降は起動直後から共有キーが使える。
// この控えを消すと、初回表示のたびに通信待ちが発生する。
//
// 【注意】共有キーを消してよいのは「サーバが文書は無いと答えたとき」だけ。
// Firestore SDK は常時接続が張れないと約10秒でオフライン扱いになり、
// キャッシュに無い文書を「存在しない（fromCache: true）」として onSnapshot に流してくる。
// v2.8.1 まではこれを共有解除と取り違えて、REST で取れていたキーを消していた。
// そのため常時接続を塞がれた環境（広告ブロッカー・社内プロキシ等）では、
// 開いて10秒以上たってから分析を押すと必ず「共有APIキーを読み込めませんでした」が出た。
let sharedApiKeyPromise = null;
let lastSharedKeyError = '';

function setSharedApiKey(key) {
  if (!key) return;
  SHARED_API_KEY = key;
  try { localStorage.setItem('shared_gemini_api_key', key); } catch (e) {}
}

function clearSharedApiKey() {
  SHARED_API_KEY = '';
  try { localStorage.removeItem('shared_gemini_api_key'); } catch (e) {}
}

function fetchSharedApiKeyViaRest() {
  const config = getFirebaseConfig();
  const url = `https://firestore.googleapis.com/v1/projects/${config.projectId}`
            + `/databases/(default)/documents/shared_settings/gemini?key=${config.apiKey}`;

  return firestoreAuthHeaders()
    .then(headers => fetch(url, { cache: 'no-store', headers }))
    .then(res => {
      // 404 は「共有が解除された」。通信エラーと区別して控えを消す
      if (res.status === 404) return { __missing: true };
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .then(json => {
      if (json && json.__missing) {
        clearSharedApiKey();
        lastSharedKeyError = 'サーバ上に共有キーが登録されていません（管理者が共有を解除した可能性）';
        return '';
      }
      const key = json && json.fields && json.fields.apiKey && json.fields.apiKey.stringValue;
      if (key) {
        setSharedApiKey(key);
        lastSharedKeyError = '';
      } else {
        lastSharedKeyError = '共有キーの文書はありますが、キーが空です';
      }
      return SHARED_API_KEY;
    });
}

// 起動時と分析開始時に呼ぶ。force=true なら前回の結果を使い回さず取り直す。
function loadSharedApiKeyViaRest(force = false) {
  if (sharedApiKeyPromise && !force) return sharedApiKeyPromise;

  // 前回の控えがあれば、通信の結果を待たずに即使えるようにしておく
  try {
    const cached = localStorage.getItem('shared_gemini_api_key');
    if (cached && !SHARED_API_KEY) SHARED_API_KEY = cached;
  } catch (e) {}

  const attempt = () => fetchSharedApiKeyViaRest();
  const promise = attempt()
    // 一時的な通信失敗で諦めないよう、1回だけ間を空けて取り直す
    .catch(() => new Promise(resolve => setTimeout(resolve, 1200)).then(attempt))
    .catch(err => {
      // 取れなくても控えがあればそれで動く。ここで例外を投げると分析が止まる
      lastSharedKeyError = `通信エラー: ${err && err.message ? err.message : err}`;
      console.warn('共有APIキーの取得に失敗しました:', err);
      return SHARED_API_KEY;
    })
    .then(key => {
      // 取れなかったときは記憶を捨てて、次に呼ばれたらもう一度取りに行けるようにする
      if (!key && sharedApiKeyPromise === promise) sharedApiKeyPromise = null;
      try { updateApiKeyStatus(); } catch (e) {}
      return key;
    });

  sharedApiKeyPromise = promise;
  return promise;
}

// REST とは別の経路（Firestore SDK の単発取得）でも取りに行く。
// どちらか片方が塞がれている環境でも、もう片方で取れれば分析できる。
function fetchSharedApiKeyViaSdk() {
  if (!firebaseDb) return Promise.resolve('');
  return firebaseDb.collection('shared_settings').doc('gemini').get({ source: 'server' })
    .then(doc => {
      const key = doc.exists && doc.data() ? doc.data().apiKey : '';
      if (key) setSharedApiKey(key);
      return key || '';
    })
    .catch(err => {
      console.warn('共有APIキーの取得（SDK）に失敗しました:', err);
      return '';
    });
}

// 分析開始時に使うキーを決める。
// 端末に自分のキーがあればそれ、無ければ共有キー。共有キーがまだ届いていない
// だけの可能性があるので、「無い」と判断する前に REST と SDK の両方で取り直しを待つ。
async function resolveApiKey() {
  const input = document.getElementById('settings-api-key');
  const localKey = input ? input.value.trim() : '';
  if (localKey) return localKey;
  if (SHARED_API_KEY) return SHARED_API_KEY;

  showToast('🔑', '共有APIキーを確認しています...');
  const firstNonEmpty = new Promise(resolve => {
    let pending = 2;
    const done = key => {
      if (key) resolve(key);
      else if (--pending === 0) resolve('');
    };
    loadSharedApiKeyViaRest(true).then(done, () => done(''));
    fetchSharedApiKeyViaSdk().then(done, () => done(''));
  });
  await Promise.race([
    firstNonEmpty,
    new Promise(resolve => setTimeout(resolve, 10000))
  ]);
  if (!SHARED_API_KEY && !lastSharedKeyError) {
    lastSharedKeyError = '10秒以内に応答がありませんでした';
  }
  return SHARED_API_KEY || '';
}

// クラウド保存の失敗は今まで console にしか出ておらず、
// 「追加したのに次に開くと消えている」の原因が画面からまったく分からなかった。
// 全件ぶんの通知で埋まらないよう、10秒に1回だけ知らせる。
let lastCloudSaveErrorAt = 0;
function notifyCloudSaveFailed(err) {
  const now = Date.now();
  if (now - lastCloudSaveErrorAt < 10000) return;
  lastCloudSaveErrorAt = now;

  const badge = document.getElementById('global-sync-badge');
  if (badge) {
    badge.textContent = '🔴 クラウド保存に失敗';
    badge.className = 'status-badge pending';
  }
  showToast('⚠️', `クラウドに保存できませんでした（${err.code || err.message}）。この端末には残っています。`);
}

// ===== クラウド同期（REST） =====
// Firestore SDK の onSnapshot / set() は常時接続（WebChannel の Listen / Write チャネル）に依存する。
// これが塞がれる・404 で落ち続ける環境では、SDK はエラーも出さずに
//   ・クラウドの変更を1件も受け取らない（画面は手元の古い控えのまま）
//   ・保存を端末内に溜め込むだけでクラウドに送らない
// 状態になる（2026-09-18、管理者の端末で Listen/channel が 404 を返し続け、
// 他の人の分析結果も、クラウド側で直した面接官欄も一切反映されなかった）。
// そこで録画・評価の読み書きは、ふつうの HTTPS 1往復で済む REST だけで行う。
//
// 【保存は差分だけ】以前は保存のたびに端末内の全録画をクラウドへ丸ごと set() していた。
// 古い控えを持った端末で何か1つ操作すると、他の人の修正（面接官欄など）が巻き戻り、
// 削除された録画が復活していた。クラウドの内容（lastCloudJson）と違う行だけを送ること。
//
// 【クラウドを読むまでは書かない】起動直後の手元の控えは古い可能性がある。
// 一度もクラウドを読めていない状態で送ると、上と同じ巻き戻しが起きる。
//
// 【読み取り回数に注意】Firestore は無料枠（1日の読み取り回数）を超えると 429 で全員が読めなくなる。
// v2.8.3 は30秒ごとに録画を全件読み直していたため、開いている画面の数だけ枠を食い、
// 当日中に上限へ達した（2026-09-18 12:55 に 429）。普段は「変更の印」1件だけを読み、
// 変わったときだけ一覧を読み直すこと。全件の定期読み込みを短い間隔に戻さないこと。
const CLOUD_POLL_INTERVAL_MS = 30000;          // 変更の印（shared_settings/sync_state）を確認する間隔。1回＝1読み取り
const CLOUD_FULL_RELOAD_MS = 30 * 60 * 1000;   // 印を更新しない旧版の端末の変更も拾うための全件読み直し
const CLOUD_BACKOFF_MS = 5 * 60 * 1000;        // 利用上限（429）や通信失敗のときは間隔を空ける
let lastFullPullAt = 0;
let lastSyncVersion = null;
let lastCloudCheckAt = 0;
let cloudReadBlocked = false;                  // 直近の読み込みが失敗しているか（間隔を空ける）
let syncBumpTimer = null;
// 起動時点の手元の内容。クラウドを読めない間に変えた行（取り込み・面接官欄の変更など）を見分けて、
// 「未送信」として控えるのに使う。控えないと、復旧後にクラウドを読んだ時点で消えてしまう
// （v2.8.5、利用上限超過の最中に取り込んだ録画が一覧から消える不具合）。
const localBaselineJson = {};
// これ以降に作られた録画で、クラウドに無く手元にだけあるものは送り直す。
// 削除済みの印（v2.8.5〜）より前の録画は、削除されたのか未送信なのか区別できないので対象にしない。
const RECOVER_LOCAL_ONLY_SINCE = Date.UTC(2026, 8, 18, 4, 0, 0);
let cloudReady = false;              // クラウドの内容を一度でも読めたか
let restLoadedOnce = false;          // REST で評価まで全件読み込んだか（以降は差分だけ取り直す）
let cloudPollTimer = null;
let cloudPullRunning = false;
const lastCloudJson = {};            // 'videos/<key>' → クラウド上の内容（正規化済み JSON）
const videoUpdateTimes = {};         // 録画キー → クラウドの updateTime（評価の取り直し判定に使う）
const cloudWriteQueue = {};          // path → 次に送る内容（同じ行は最新だけ送る）
const cloudWriteRunning = {};        // path → 送信中か
// 送信待ち・送信中・送信失敗の path。送れるまで端末に控え、再読み込み後も自動で再送する。
// ここに載っている行は、クラウドから取り込んでも手元の内容を正とする（まだ届いていないだけなので）。
const pendingCloudPaths = new Set(loadJsonFromStorage('interview_unsent_paths', []));
// 削除した録画は文書を消さず「削除済み」の印（deleted: true）を残す。
// 文書ごと消すと、古い控えを持った端末が「クラウドに無い＝未送信」と見なして復活させてしまう。
const deletedVideoKeys = new Set();
const localTombstones = loadJsonFromStorage('interview_deleted_videos', {}); // 送信待ちの削除印
let restFailedOnce = false;
// 手元にしか無い録画を送り直すのは、作成から14日以内のものだけ（古い削除済みデータの復活を防ぐ）
const RESEND_MAX_AGE_MS = 14 * 24 * 60 * 60 * 1000;

function loadJsonFromStorage(name, fallback) {
  try {
    const raw = localStorage.getItem(name);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}

function persistSyncBookkeeping() {
  try {
    localStorage.setItem('interview_unsent_paths', JSON.stringify([...pendingCloudPaths]));
    localStorage.setItem('interview_deleted_videos', JSON.stringify(localTombstones));
  } catch (e) {}
}

function withoutFileObject(row) {
  const copy = { ...row };
  delete copy.fileObject;
  return copy;
}

function keyTimestamp(key) {
  const m = /^custom_(\d{13})$/.exec(key || '');
  return m ? Number(m[1]) : 0;
}

// 一覧は新しい順（登録が新しいものが上）。キーに登録時刻が入っているのでそれを使い、無ければ日付で比べる
function videoSortTime(v) {
  const ts = keyTimestamp(v && v.key);
  if (ts) return ts;
  const m = /(\d{4})\D(\d{1,2})\D(\d{1,2})/.exec(String((v && v.date) || ''));
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])).getTime() : 0;
}

function sortVideosNewestFirst(list) {
  return list.slice().sort((a, b) => videoSortTime(b) - videoSortTime(a));
}

// 面接官名の候補（実データに登場する面接官欄の値）
function collectKnownGroups(rows) {
  const groups = new Set();
  rows.forEach(r => {
    if (!r || r.deleted === true || DEMO_VIDEO_KEYS.includes(r.key)) return;
    if (r.group && r.group !== 'その他') groups.add(r.group);
  });
  return groups;
}

// ファイル名の先頭（「脇_採用…」「【田口_採用】…」など）から面接官を推定する。
// 取り込み直後は面接官欄が「その他」になり、選び直し忘れると面接官で絞り込んだ一覧・履歴に
// 出なくなる（2026-09-18、脇さんの2件がこれで見えなかった）。
function inferGroupFromName(name, groups) {
  const base = String(name || '').replace(/^[\s【\[（(]+/, '');
  return [...groups].sort((a, b) => b.length - a.length).find(g => base.startsWith(g)) || '';
}

function firestoreRestBase() {
  const config = getFirebaseConfig();
  return `https://firestore.googleapis.com/v1/projects/${config.projectId}/databases/(default)/documents`;
}

function firestoreRestKeyParam() {
  return `key=${encodeURIComponent(getFirebaseConfig().apiKey)}`;
}

// v3.0.0〜 Firestore はログインした許可済みの利用者しか読み書きできない（firestore.rules）。
// REST には必ずログイン中の ID トークンを付けること。付けないと 403 になる。
async function firestoreAuthHeaders(extra) {
  const token = typeof AuthGate !== 'undefined' ? await AuthGate.idToken() : '';
  return { ...(extra || {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) };
}

function toFirestoreValue(v) {
  if (v === null || v === undefined) return { nullValue: null };
  if (typeof v === 'boolean') return { booleanValue: v };
  if (typeof v === 'number') {
    if (!Number.isFinite(v)) return { nullValue: null };
    return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  }
  if (typeof v === 'string') return { stringValue: v };
  if (Array.isArray(v)) {
    return { arrayValue: { values: v.filter(x => x !== undefined && typeof x !== 'function').map(toFirestoreValue) } };
  }
  if (typeof v === 'object') return { mapValue: { fields: toFirestoreFields(v) } };
  return { stringValue: String(v) };
}

function toFirestoreFields(obj) {
  const fields = {};
  for (const k in obj) {
    if (obj[k] === undefined || typeof obj[k] === 'function') continue;
    fields[k] = toFirestoreValue(obj[k]);
  }
  return fields;
}

function fromFirestoreValue(v) {
  if (!v || typeof v !== 'object') return null;
  if ('nullValue' in v) return null;
  if ('booleanValue' in v) return v.booleanValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return Number(v.doubleValue);
  if ('stringValue' in v) return v.stringValue;
  if ('timestampValue' in v) return v.timestampValue;
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(fromFirestoreValue);
  if ('mapValue' in v) return fromFirestoreFields(v.mapValue.fields || {});
  return null;
}

function fromFirestoreFields(fields) {
  const obj = {};
  for (const k in fields) obj[k] = fromFirestoreValue(fields[k]);
  return obj;
}

// キーの並び順に左右されない JSON。手元とクラウドが同じ内容かの比較に使う
function stableStringify(v) {
  if (v === undefined || typeof v === 'function') return 'null';
  if (typeof v === 'number' && !Number.isFinite(v)) return 'null';
  if (v === null || typeof v !== 'object') return JSON.stringify(v);
  if (Array.isArray(v)) return '[' + v.map(stableStringify).join(',') + ']';
  return '{' + Object.keys(v)
    .filter(k => v[k] !== undefined && typeof v[k] !== 'function')
    .sort()
    .map(k => JSON.stringify(k) + ':' + stableStringify(v[k]))
    .join(',') + '}';
}

function httpError(message, status) {
  const err = new Error(`${message} (HTTP ${status})`);
  err.status = status;
  err.code = status === 429 ? 'クラウドの利用上限に達しています' : `HTTP ${status}`;
  return err;
}

async function restListCollection(collection) {
  const docs = [];
  let pageToken = '';
  do {
    const url = `${firestoreRestBase()}/${collection}?pageSize=300&${firestoreRestKeyParam()}`
              + (pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : '');
    const res = await fetch(url, { cache: 'no-store', headers: await firestoreAuthHeaders() });
    if (!res.ok) throw httpError(`${collection} の取得に失敗`, res.status);
    const json = await res.json();
    (json.documents || []).forEach(d => {
      docs.push({ id: d.name.split('/').pop(), updateTime: d.updateTime, data: fromFirestoreFields(d.fields || {}) });
    });
    pageToken = json.nextPageToken || '';
  } while (pageToken);
  return docs;
}

async function restGetDoc(collection, id) {
  const url = `${firestoreRestBase()}/${collection}/${encodeURIComponent(id)}?${firestoreRestKeyParam()}`;
  const res = await fetch(url, { cache: 'no-store', headers: await firestoreAuthHeaders() });
  if (res.status === 404) return null;
  if (!res.ok) throw httpError(`${collection}/${id} の取得に失敗`, res.status);
  const json = await res.json();
  return fromFirestoreFields(json.fields || {});
}

// SDK の set() と同じく、文書を丸ごと置き換える（updateMask を付けない PATCH）
async function restSetDoc(collection, id, data) {
  const url = `${firestoreRestBase()}/${collection}/${encodeURIComponent(id)}?${firestoreRestKeyParam()}`;
  const res = await fetch(url, {
    method: 'PATCH',
    headers: await firestoreAuthHeaders({ 'Content-Type': 'application/json; charset=utf-8' }),
    body: JSON.stringify({ fields: toFirestoreFields(data) })
  });
  if (!res.ok) throw httpError(`${collection}/${id} の保存に失敗`, res.status);
}

async function restDeleteDoc(collection, id) {
  const url = `${firestoreRestBase()}/${collection}/${encodeURIComponent(id)}?${firestoreRestKeyParam()}`;
  const res = await fetch(url, { method: 'DELETE', headers: await firestoreAuthHeaders() });
  if (!res.ok && res.status !== 404) throw new Error(`${collection}/${id} の削除に失敗 (HTTP ${res.status})`);
}

function queueCloudWrite(collection, id, data) {
  if (!firebaseDb || !id) return;
  const path = `${collection}/${id}`;
  const json = stableStringify(data);
  if (!cloudWriteRunning[path] && !cloudWriteQueue[path] && lastCloudJson[path] === json) {
    if (pendingCloudPaths.delete(path)) persistSyncBookkeeping();
    return;
  }
  if (cloudWriteQueue[path] && cloudWriteQueue[path].json === json) return;
  // 送る時点の内容で固定する（送信待ちの間に画面側のオブジェクトが書き換わっても混ざらないように）
  cloudWriteQueue[path] = { collection, id, data: JSON.parse(JSON.stringify(data)), json };
  pendingCloudPaths.add(path);
  persistSyncBookkeeping();
  if (!cloudWriteRunning[path]) runCloudWrite(path);
}

// 同じ行への書き込みは1本ずつ順に送る。並行に送ると古い内容が後から届いて勝つことがある
async function runCloudWrite(path) {
  cloudWriteRunning[path] = true;
  try {
    while (cloudWriteQueue[path]) {
      const job = cloudWriteQueue[path];
      delete cloudWriteQueue[path];
      if (lastCloudJson[path] === job.json) {
        if (!cloudWriteQueue[path]) pendingCloudPaths.delete(path);
        continue;
      }
      try {
        await restSetDoc(job.collection, job.id, job.data);
        lastCloudJson[path] = job.json;
        if (job.collection === 'videos' && job.data.deleted === true) {
          deletedVideoKeys.add(job.id);
          delete localTombstones[job.id];
        }
        if (!cloudWriteQueue[path]) pendingCloudPaths.delete(path);
        bumpSyncVersion();
      } catch (err) {
        // 失敗した path は pendingCloudPaths に残し、次の同期（30秒ごと）で送り直す
        console.error('クラウド保存に失敗しました（自動で再送します）:', path, err);
        notifyCloudSaveFailed(err);
      }
    }
  } finally {
    cloudWriteRunning[path] = false;
    persistSyncBookkeeping();
    // 送り終えたら「未送信 N件」の表示をすぐ更新する（次の確認まで待たせない）
    if (cloudReady && !cloudReadBlocked && !Object.values(cloudWriteRunning).some(Boolean)) {
      setCloudSyncBadge('ok');
    }
  }
}

// 他の端末に「変更があった」と知らせる印を更新する。続けて保存したときは最後に1回だけ書く
function bumpSyncVersion() {
  if (syncBumpTimer) clearTimeout(syncBumpTimer);
  syncBumpTimer = setTimeout(() => {
    syncBumpTimer = null;
    restSetDoc('shared_settings', 'sync_state', { version: Date.now(), updatedAt: new Date().toISOString() })
      .catch(err => console.warn('変更の印を更新できませんでした（他の端末への反映が最大30分遅れます）:', err));
  }, 1500);
}

// 送れていない行を、手元の最新の内容で送り直す
function retryUnsentWrites() {
  if (!cloudReady) return;
  [...pendingCloudPaths].forEach(path => {
    if (cloudWriteRunning[path] || cloudWriteQueue[path]) return;
    const slash = path.indexOf('/');
    const collection = path.slice(0, slash);
    const id = path.slice(slash + 1);
    let data = null;
    if (collection === 'videos') {
      if (localTombstones[id]) {
        data = localTombstones[id];
      } else {
        const row = VIDEOS_DATA.find(v => v.key === id);
        if (row) data = withoutFileObject(row);
      }
    } else if (collection === 'feedbacks') {
      data = MOCK_FEEDBACKS[id] || null;
    }
    if (data) {
      queueCloudWrite(collection, id, data);
    } else {
      pendingCloudPaths.delete(path);
    }
  });
  persistSyncBookkeeping();
}

// 録画を削除する。文書は消さずに削除済みの印を残す（上の deletedVideoKeys の説明を参照）
function markVideoDeletedInCloud(row) {
  if (!row || !row.key) return;
  const tombstone = {
    ...withoutFileObject(row),
    status: 'deleted',   // 旧版の画面でも履歴・一覧に出ないように
    hidden: true,
    deleted: true,
    deletedAt: new Date().toISOString()
  };
  deletedVideoKeys.add(row.key);
  localTombstones[row.key] = tombstone;
  persistSyncBookkeeping();
  queueCloudWrite('videos', row.key, tombstone);
}

function deleteCloudDoc(collection, id) {
  if (!firebaseDb || !id) return Promise.resolve();
  const path = `${collection}/${id}`;
  delete cloudWriteQueue[path];
  if (pendingCloudPaths.delete(path)) persistSyncBookkeeping();
  return restDeleteDoc(collection, id)
    .then(() => { delete lastCloudJson[path]; bumpSyncVersion(); })
    .catch(err => {
      console.error('クラウドからの削除に失敗しました:', path, err);
      notifyCloudSaveFailed(err);
    });
}

function setCloudSyncBadge(state) {
  const badge = document.getElementById('global-sync-badge');
  const firebaseStatus = document.getElementById('firebase-status');
  const unsent = pendingCloudPaths.size;
  const views = {
    checking: ['🟡 クラウド確認中…', 'pending', '接続確認中'],
    ok:       unsent > 0
      ? [`🟡 クラウド未送信 ${unsent}件（自動で再送中）`, 'pending', `接続完了（未送信 ${unsent}件を再送中）`]
      : ['🟢 クラウド同期中', 'done', '接続完了（クラウド同期中）'],
    offline:  ['🔴 クラウドに接続できません（この端末の控えを表示中）', 'pending', '接続エラー（この端末の控えを表示中）'],
    quota:    ['🔴 クラウドの利用上限に達しました（16〜17時ごろ復旧・この端末に控えています）', 'pending', '利用上限超過（16〜17時ごろ復旧）']
  };
  const [text, cls, statusText] = views[state] || views.checking;
  if (badge) {
    badge.textContent = text;
    badge.className = `status-badge ${cls}`;
  }
  if (firebaseStatus) {
    firebaseStatus.textContent = statusText;
    firebaseStatus.className = `status-badge ${cls}`;
  }
}

// クラウドから取り込んだ録画一覧を画面に反映する（REST・SDK 共通の合流点）
function applyCloudVideos(loadedVideos) {
  // 削除済みの印が付いた録画は表示しない
  loadedVideos = loadedVideos.filter(lv => {
    if (lv.deleted === true) deletedVideoKeys.add(lv.key);
    return lv.deleted !== true && !localTombstones[lv.key];
  });
  // 自分が送信中の行は、手元の内容を正とする（送る前の古い内容に戻さない）
  loadedVideos = loadedVideos.map(lv => {
    const local = VIDEOS_DATA.find(v => v.key === lv.key);
    return (local && pendingCloudPaths.has(`videos/${lv.key}`)) ? local : lv;
  });
  VIDEOS_DATA.forEach(v => {
    if (pendingCloudPaths.has(`videos/${v.key}`) && !localTombstones[v.key] && !loadedVideos.some(lv => lv.key === v.key)) {
      loadedVideos.push(v);
    }
  });

  if (loadedVideos.length > 0) {
    // Preserve local fileObjects and prevent status regression
    loadedVideos.forEach(lv => {
      const existing = VIDEOS_DATA.find(v => v.key === lv.key);
      if (existing && existing !== lv) {
        // Preserve local fileObjects in memory (only if they are valid File instances)
        if (existing.fileObject && existing.fileObject instanceof File) {
          lv.fileObject = existing.fileObject;
        }
        // Prevent Firestore snapshot from regressing a locally-completed 'done'
        // back to 'processing'. This happens when the 'processing' write reaches
        // Firestore first, triggers an onSnapshot, and the 'done' write hasn't
        // arrived yet.
        if (existing.status === 'done' && lv.status === 'processing') {
          lv.status = existing.status;
          lv.grade = existing.grade;
          lv.score = existing.score;
          lv.model = existing.model;
        }
      }
    });

    const presetsToAppend = DEMO_VIDEOS.filter(p => !loadedVideos.some(lv => lv.key === p.key));
    VIDEOS_DATA = [...loadedVideos, ...presetsToAppend];
  } else {
    // Firestore が0件でも、手元にあるデータは絶対に捨てない。
    //
    // 以前はここで無条件にデモ3件へ置き換えていた。そのため
    // 権限エラーや読み込み遅延で一瞬でも 0 件を受け取ると、
    // localStorage から復元した実データが画面から消えていた。
    // さらにその状態で何か保存操作をすると、空になった VIDEOS_DATA で
    // localStorage まで上書きされ、控えごと失われる。
    // 「分析履歴がすべて消えた」の原因はこれ。
    const hasRealData = VIDEOS_DATA.some(v => !DEMO_VIDEO_KEYS.includes(v.key));
    if (hasRealData) {
      console.warn('Firestore の videos が0件でしたが、手元のデータを保持します。');
    } else {
      VIDEOS_DATA = [...DEMO_VIDEOS];
    }
  }

  // Rebuild HISTORY_DATA (safeguarding missing properties)
  HISTORY_DATA = VIDEOS_DATA.filter(v => v.status === 'done').map(v => ({
    key: v.key,
    date: v.date || new Date().toLocaleDateString('ja-JP'),
    name: (v.name ? extractCandidateName(v.name) : '不明な候補者') + '面接官',
    score: v.score || 0,
    grade: v.grade || 'C',
    group: v.group || 'その他'
  }));

  HISTORY_DATA.sort((a, b) => {
    const dateA = new Date(a.date);
    const dateB = new Date(b.date);
    return (isNaN(dateB) ? 0 : dateB) - (isNaN(dateA) ? 0 : dateA);
  });

  // 次回の起動時に古い控えから始まらないよう、取り込んだ内容を端末にも残す
  persistStateLocally();

  // Re-render UI components dynamically
  updateGroupDropdowns();
  if (document.getElementById('trendChart')) initTrendChart();
  if (document.getElementById('historyChart')) initHistoryChart();
  if (document.getElementById('gradeDistChart')) initGradeDistChart();
  renderHistoryList();
  renderInterviewerTendencies();
  renderVideosTable();
  updateDashboardMetrics();
  updateApiCostTracker();
}

function applyCloudFeedbacks(loadedFeedbacks) {
  for (const k in loadedFeedbacks) {
    if (pendingCloudPaths.has(`feedbacks/${k}`)) delete loadedFeedbacks[k];
  }
  Object.assign(MOCK_FEEDBACKS, loadedFeedbacks);
  updateApiCostTracker();
}

// 起動して最初にクラウドを読んだとき、手元の控えとクラウドを突き合わせて取りこぼしを埋める。
//  (1) この端末にだけある分析結果（送信に失敗した・旧版で常時接続が使えず届かなかった）を送り直す
//  (2) 評価だけ残って録画の行が消えたもの（迷子）を一覧に戻す
//  (3) 面接官欄が「その他」のままの行を、ファイル名から埋める
// どの端末で開いても同じ結論になる（冪等）ので、複数の端末が同時に直しても壊れない。
function reconcileLocalWithCloud(cloudVideos, cloudFeedbacks) {
  const fixes = [];
  const isDeleted = k => deletedVideoKeys.has(k) || !!localTombstones[k];
  const isRealFeedback = fb => !!fb && typeof fb === 'object' && fb.isMock !== true;
  const knownGroups = collectKnownGroups([...Object.values(cloudVideos), ...VIDEOS_DATA]);
  const upsertLocal = row => {
    const i = VIDEOS_DATA.findIndex(v => v.key === row.key);
    if (i >= 0) {
      const fileObject = VIDEOS_DATA[i].fileObject;
      if (fileObject instanceof File) row.fileObject = fileObject;
      VIDEOS_DATA[i] = row;
    } else {
      VIDEOS_DATA.unshift(row);
    }
  };

  // (1) この端末にだけある分析結果
  for (const k in MOCK_FEEDBACKS) {
    if (!k.startsWith('custom_')) continue;
    const fb = MOCK_FEEDBACKS[k];
    if (!isRealFeedback(fb) || cloudFeedbacks[k] || isDeleted(k)) continue;
    const cv = cloudVideos[k];
    const lv = VIDEOS_DATA.find(v => v.key === k);
    let row;
    if (cv) {
      // 誰かが「再分析」「リセット」した後の古い結果は送らない
      if (cv.resetAt && !(fb.analyzedAt && fb.analyzedAt > cv.resetAt)) continue;
      row = {
        ...cv,
        status: 'done',
        grade: fb.grade || cv.grade,
        score: (fb.total !== undefined && fb.total !== null) ? fb.total : cv.score,
        isNew: false,
        hidden: false,
        model: cv.model || (lv && lv.model) || ''
      };
    } else {
      if (!lv || lv.status !== 'done') continue;
      if (Date.now() - keyTimestamp(k) > RESEND_MAX_AGE_MS) continue;
      row = withoutFileObject(lv);
    }
    upsertLocal(row);
    queueCloudWrite('videos', k, withoutFileObject(row));
    queueCloudWrite('feedbacks', k, fb);
    fixes.push(`未送信だった分析結果を送信: ${row.name}`);
  }

  // (2) 評価だけ残って録画の行が無いもの
  const cloudNames = new Set(Object.values(cloudVideos).filter(v => v.deleted !== true).map(v => v.name));
  for (const k in cloudFeedbacks) {
    const fb = cloudFeedbacks[k];
    if (!k.startsWith('custom_') || cloudVideos[k] || isDeleted(k) || !isRealFeedback(fb)) continue;
    // 同じ名前の録画がある＝やり直す前の古い結果なので戻さない
    if (!fb.title || cloudNames.has(fb.title)) continue;
    if (pendingCloudPaths.has(`videos/${k}`)) continue;
    const parts = String(fb.subtitle || '').split(' ・ ');
    const ts = keyTimestamp(k);
    const dateFromSubtitle = (parts[0] || '').split(' ')[0];
    const row = {
      key: k,
      name: fb.title,
      date: /^\d{4}\/\d{1,2}\/\d{1,2}$/.test(dateFromSubtitle)
        ? dateFromSubtitle
        : (ts ? new Date(ts) : new Date()).toLocaleDateString('ja-JP'),
      duration: parts[1] || '30分',
      size: parts[2] || '—',
      status: 'done',
      grade: fb.grade || 'C',
      score: (fb.total !== undefined && fb.total !== null) ? fb.total : 0,
      isNew: false,
      hidden: false,
      group: inferGroupFromName(fb.title, knownGroups) || 'その他',
      model: ''
    };
    upsertLocal(row);
    queueCloudWrite('videos', k, row);
    cloudNames.add(fb.title);
    fixes.push(`録画の行が消えていた分析結果を一覧に戻す: ${fb.title}`);
  }

  // (2b) 手元にだけある録画（クラウドを読めない間に取り込んだものなど）
  VIDEOS_DATA.forEach(lv => {
    if (!lv || !lv.key || !lv.key.startsWith('custom_')) return;
    if (cloudVideos[lv.key] || isDeleted(lv.key)) return;
    if (pendingCloudPaths.has(`videos/${lv.key}`)) return;
    if (keyTimestamp(lv.key) < RECOVER_LOCAL_ONLY_SINCE) return;
    queueCloudWrite('videos', lv.key, withoutFileObject(lv));
    fixes.push(`この端末にだけあった録画を送信: ${lv.name}`);
  });

  // (3) 面接官欄が「その他」のままの行
  Object.values(cloudVideos).forEach(cv => {
    if (!cv || cv.deleted === true || DEMO_VIDEO_KEYS.includes(cv.key)) return;
    if (cv.group && cv.group !== 'その他') return;
    if (pendingCloudPaths.has(`videos/${cv.key}`)) return;
    const group = inferGroupFromName(cv.name, knownGroups);
    if (!group) return;
    const row = { ...cv, group };
    upsertLocal(row);
    queueCloudWrite('videos', cv.key, row);
    fixes.push(`面接官欄を「${group}」に設定: ${cv.name}`);
  });

  if (fixes.length > 0) {
    console.info('[同期] クラウドに反映されていなかったデータを修復しました:\n' + fixes.join('\n'));
    showToast('☁️', `クラウドに反映されていなかった ${fixes.length} 件を反映しました`);
  }
}

// REST でクラウドの内容を読み込む。初回は評価も全件、以降は更新された録画の評価だけ取り直す
async function pullFromCloudViaRest() {
  if (!firebaseDb || cloudPullRunning) return;
  cloudPullRunning = true;
  try {
    const firstLoad = !restLoadedOnce;
    // 印を先に読む。一覧を読んでいる間に誰かが保存しても、次の確認で印の変化として拾える
    const syncState = await restGetDoc('shared_settings', 'sync_state').catch(err => {
      if (err && err.status === 429) throw err;
      return null;
    });
    const videoDocs = await restListCollection('videos');

    const loadedFeedbacks = {};
    if (firstLoad) {
      const feedbackDocs = await restListCollection('feedbacks');
      feedbackDocs.forEach(d => { loadedFeedbacks[d.id] = d.data; });
    } else {
      const changed = videoDocs.filter(d => videoUpdateTimes[d.id] !== d.updateTime && d.data.status === 'done');
      await Promise.all(changed.map(d => restGetDoc('feedbacks', d.id)
        .then(fb => { if (fb) loadedFeedbacks[d.id] = fb; })
        .catch(err => console.warn('評価の取得に失敗しました:', d.id, err))));
    }

    // 変化が無ければ画面を描き直さない（30秒ごとのチャートのちらつき防止）
    let changedAnything = firstLoad || Object.keys(loadedFeedbacks).length > 0;
    const seen = new Set();
    videoDocs.forEach(d => {
      seen.add(d.id);
      if (videoUpdateTimes[d.id] !== d.updateTime) changedAnything = true;
      videoUpdateTimes[d.id] = d.updateTime;
      lastCloudJson[`videos/${d.id}`] = stableStringify(d.data);
    });
    Object.keys(videoUpdateTimes).forEach(id => {
      if (!seen.has(id)) {
        delete videoUpdateTimes[id];
        delete lastCloudJson[`videos/${id}`];
        changedAnything = true;
      }
    });
    for (const k in loadedFeedbacks) lastCloudJson[`feedbacks/${k}`] = stableStringify(loadedFeedbacks[k]);

    cloudReady = true;
    cloudReadBlocked = false;
    lastFullPullAt = Date.now();
    lastSyncVersion = syncState && syncState.version ? String(syncState.version) : '';
    const cloudVideoRows = videoDocs.map(d => ({ ...d.data, key: d.data.key || d.id }));
    if (firstLoad) {
      const cloudVideosByKey = {};
      cloudVideoRows.forEach(v => { cloudVideosByKey[v.key] = v; });
      reconcileLocalWithCloud(cloudVideosByKey, loadedFeedbacks);
    }
    retryUnsentWrites();
    restLoadedOnce = true;
    if (changedAnything || pendingCloudPaths.size > 0) {
      applyCloudFeedbacks(loadedFeedbacks);
      applyCloudVideos(cloudVideoRows);
    }
    setCloudSyncBadge('ok');
    // 候補者評価は「取り込みが終わった印」が変わったときだけ読み直す（読み取り回数の節約。candidates.js 参照）
    if (typeof CandidatesPage !== 'undefined') CandidatesPage.onCloudChanged();
  } catch (err) {
    console.error('クラウドからの読み込みに失敗しました:', err);
    restFailedOnce = true;
    handleCloudReadError(err);
  } finally {
    cloudPullRunning = false;
  }
}

function handleCloudReadError(err) {
  cloudReadBlocked = true;
  setCloudSyncBadge(err && err.status === 429 ? 'quota' : 'offline');
}

// 30秒ごとの確認。普段は変更の印を1件読むだけで、変わっていたときだけ一覧を読み直す
async function checkCloudForChanges() {
  if (!firebaseDb || cloudPullRunning) return;
  lastCloudCheckAt = Date.now();
  if (!restLoadedOnce || cloudReadBlocked || Date.now() - lastFullPullAt > CLOUD_FULL_RELOAD_MS) {
    await pullFromCloudViaRest();
    return;
  }
  try {
    const state = await restGetDoc('shared_settings', 'sync_state');
    const version = state && state.version ? String(state.version) : '';
    if (version !== lastSyncVersion) {
      await pullFromCloudViaRest();
    } else {
      retryUnsentWrites();
      setCloudSyncBadge('ok');
    }
  } catch (err) {
    console.error('クラウドの変更確認に失敗しました:', err);
    handleCloudReadError(err);
  }
}

function startCloudPolling() {
  const schedule = () => {
    if (cloudPollTimer) clearTimeout(cloudPollTimer);
    cloudPollTimer = setTimeout(async () => {
      if (document.visibilityState !== 'hidden') await checkCloudForChanges();
      schedule();
    }, cloudReadBlocked ? CLOUD_BACKOFF_MS : CLOUD_POLL_INTERVAL_MS);
  };
  pullFromCloudViaRest().finally(schedule);
  // 別タブから戻ってきたときは待たずに確認する（短時間に何度も切り替えても読みすぎないように間引く）
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    if (cloudReadBlocked || Date.now() - lastCloudCheckAt < 10000) return;
    checkCloudForChanges();
  });
}

function collectCustomFeedbacks() {
  const customFeedbacks = {};
  for (const k in MOCK_FEEDBACKS) {
    if (MOCK_FEEDBACKS[k] && k.startsWith('custom_')) {
      customFeedbacks[k] = MOCK_FEEDBACKS[k];
    }
  }
  return customFeedbacks;
}

function captureLocalBaseline() {
  VIDEOS_DATA.forEach(v => {
    if (v && v.key) localBaselineJson[`videos/${v.key}`] = stableStringify(withoutFileObject(v));
  });
  const customFeedbacks = collectCustomFeedbacks();
  for (const k in customFeedbacks) localBaselineJson[`feedbacks/${k}`] = stableStringify(customFeedbacks[k]);
}

// クラウドを読めない間の保存。起動時から変わった行だけを未送信として控え、読めるようになったら送る
function markLocalChangesAsUnsent() {
  let changed = false;
  VIDEOS_DATA.forEach(v => {
    if (!v || !v.key) return;
    const path = `videos/${v.key}`;
    if (stableStringify(withoutFileObject(v)) !== localBaselineJson[path] && !pendingCloudPaths.has(path)) {
      pendingCloudPaths.add(path);
      changed = true;
    }
  });
  const customFeedbacks = collectCustomFeedbacks();
  for (const k in customFeedbacks) {
    const path = `feedbacks/${k}`;
    if (stableStringify(customFeedbacks[k]) !== localBaselineJson[path] && !pendingCloudPaths.has(path)) {
      pendingCloudPaths.add(path);
      changed = true;
    }
  }
  if (changed) persistSyncBookkeeping();
}

function persistStateLocally() {
  try {
    localStorage.setItem('interview_history_data', JSON.stringify(HISTORY_DATA));
    localStorage.setItem('interview_videos_data', JSON.stringify(VIDEOS_DATA));
    localStorage.setItem('interview_custom_feedbacks', JSON.stringify(collectCustomFeedbacks()));
  } catch (e) {
    console.error('端末への保存に失敗しました:', e);
  }
}

function saveStateToLocalStorage() {
  try {
    persistStateLocally();

    if (firebaseDb) {
      if (!cloudReady) {
        // 古い控えでクラウドを上書きしないよう、クラウドを一度読むまでは送らない。
        // ただし、この画面で変えた行は未送信として控え、読めるようになったら送る
        markLocalChangesAsUnsent();
        console.warn('クラウドをまだ読み込めていないため、変更は端末に控えました（読み込めたら自動で送ります）。');
      } else {
        VIDEOS_DATA.forEach(v => {
          if (!v || !v.key) return;
          const docData = { ...v };
          delete docData.fileObject;
          queueCloudWrite('videos', v.key, docData);
        });
        const customFeedbacks = collectCustomFeedbacks();
        for (const k in customFeedbacks) {
          queueCloudWrite('feedbacks', k, customFeedbacks[k]);
        }
      }
    }
    updateApiCostTracker();
  } catch (e) {
    console.error("Failed to save state:", e);
  }
}

function setupFirestoreRealtimeSync() {
  if (!firebaseDb) return;

  // 🟢 は実際にクラウドを読めてから出す（以前は接続確認前に 🟢 を出していたため、
  // 受信できていない端末でも正常に見えていた）
  setCloudSyncBadge('checking');
  captureLocalBaseline();

  // 同期は REST だけで行う（起動時に全件、以降は30秒ごとに変更の印を確認）。常時接続が使えない環境でも動く
  startCloudPolling();

  // videos / feedbacks は SDK では購読しない。REST と二重に読むと読み取り回数が倍になり、
  // 無料枠の上限に早く達する。他の端末の変更は「変更の印」で拾う（CLOUD_POLL_INTERVAL_MS 参照）。

  // Real-time listener for shared settings (Gemini API Key)
  firebaseDb.collection("shared_settings").doc("gemini").onSnapshot(doc => {
    if (doc.exists) {
      const data = doc.data();
      if (data.apiKey) {
        setSharedApiKey(data.apiKey);

        // Update checkbox state on this device
        const shareCheckbox = document.getElementById('settings-share-api-key');
        if (shareCheckbox) {
          const localKey = document.getElementById('settings-api-key') ? document.getElementById('settings-api-key').value.trim() : '';
          shareCheckbox.checked = (localKey === SHARED_API_KEY);
        }
      }
    } else if (!doc.metadata.fromCache) {
      // サーバが「文書は無い」と答えた＝共有が解除されている。控えも消す。
      // fromCache のときは「オフラインで分からない」だけなので、絶対に消さないこと
      // （これを消していたのが「共有APIキーを読み込めませんでした」の原因）。
      clearSharedApiKey();
      const shareCheckbox = document.getElementById('settings-share-api-key');
      if (shareCheckbox) shareCheckbox.checked = false;
    }
    updateApiKeyStatus();
  }, err => {
    console.error("Firestore shared settings snapshot error:", err);
  });
}

let currentFeedbackKey = '';

function navigateTo(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById('page-' + page).classList.add('active');
  const nav = document.getElementById('nav-' + page);
  if (nav) nav.classList.add('active');
  if (nav && nav.closest('#nav-legacy-items')) toggleLegacyNav(true);

  if (page === 'feedback') {
    updateDetailSelects();
    if (!currentFeedbackKey) {
      const firstDoneVideo = VIDEOS_DATA.find(v => v.status === 'done');
      if (firstDoneVideo) {
        showFeedbackPage(firstDoneVideo.key);
      }
    }
  } else if (page === 'settings') {
    updateApiCostTracker();
    if (typeof CandidatesPage !== 'undefined') CandidatesPage.renderSettings();
  } else if (page === 'cand-dashboard' || page === 'candidates' || page === 'cand-detail') {
    if (typeof CandidatesPage !== 'undefined') CandidatesPage.render();
  }
}

// 「過去の面接官評価」のタブを出し入れする（既定は閉じた状態）
function toggleLegacyNav(open) {
  const items = document.getElementById('nav-legacy-items');
  const btn = document.getElementById('nav-legacy-toggle');
  if (!items || !btn) return;
  const show = typeof open === 'boolean' ? open : items.hidden;
  items.hidden = !show;
  btn.setAttribute('aria-expanded', String(show));
}

document.querySelectorAll('.nav-item[data-page]').forEach(item => {
  item.addEventListener('click', () => navigateTo(item.dataset.page));
});

// ===== Show Feedback Page =====
function showFeedbackPage(key) {
  currentFeedbackKey = key;
  let fb = MOCK_FEEDBACKS[key];
  if (!fb) {
    // 以前はここで、評価本体が見つからないときにデモのテンプレートから
    // 「それらしい評価」を作って保存していた。クラウド同期の遅れや権限エラーで
    // 一時的に取れなかっただけでも偽の評価が本物として永続化されるため、廃止した。
    // 見つからないことをそのまま伝え、再分析へ誘導する。
    const video = VIDEOS_DATA.find(v => v.key === key);
    console.warn(`評価データが見つかりません（key: ${key}）。捏造せずに中断します。`);
    if (video && video.status === 'done') {
      showToast('⚠️', `「${video.name}」の評価データが見つかりません。同期中の可能性があります。少し待っても出ない場合は再分析してください。`);
    } else {
      showToast('⚠️', 'フィードバック詳細データが見つかりません。同期中か、まだ分析されていない可能性があります。');
    }
    return;
  }
  
  try {
    // Show or hide simulation warning banner
    const warningEl = document.getElementById('fb-simulation-warning');
    if (warningEl) {
      warningEl.style.display = fb.isMock ? 'flex' : 'none';
    }

    document.getElementById('fbTitle').textContent = fb.title || '無題の面接';
    document.getElementById('fbSubtitle').textContent = fb.subtitle || '';
    document.getElementById('fbTotalScore').textContent = fb.total !== undefined ? fb.total : '—';
    
    const gradeEl = document.getElementById('fbGrade');
    if (gradeEl) {
      gradeEl.textContent = fb.grade || '—';
      const gradeColors = { A:'var(--accent-green)', B:'var(--accent-blue)', C:'var(--accent-orange)', D:'var(--accent-red)' };
      gradeEl.style.color = gradeColors[fb.grade] || 'var(--text-primary)';
    }
    
    const gradeLabelEl = document.getElementById('fbGradeLabel');
    if (gradeLabelEl) {
      gradeLabelEl.textContent = fb.gradeLabel || '判定なし';
    }

    // Score bars
    const scores = fb.scores || { icebreak_listening: 3, question_deepening: 3, attract_structure: 3 };
    const barsHtml = CRITERIA.map(c => {
      const s = scores[c.key] !== undefined ? scores[c.key] : 3;
      const pct = (s / 5) * 100;
      return `<div class="score-bar-container"><div class="score-bar-header"><span class="score-bar-label">${c.icon} ${c.name}</span><span class="score-bar-value">${s} / 5</span></div><div class="score-bar-track"><div class="score-bar-fill" style="width:0%" data-target="${pct}"></div></div></div>`;
    }).join('');
    document.getElementById('scoreBars').innerHTML = barsHtml;

    // Animate bars
    setTimeout(() => {
      document.querySelectorAll('.score-bar-fill').forEach(bar => {
        bar.style.width = bar.dataset.target + '%';
      });
    }, 100);

    // Strengths
    const strengths = Array.isArray(fb.strengths) ? fb.strengths : [];
    document.getElementById('fbStrengths').innerHTML = strengths.map(s =>
      `<div class="insight-card strength"><div class="insight-icon">✅</div><div class="insight-text">${s}</div></div>`
    ).join('');

    // Improvements
    const improvements = Array.isArray(fb.improvements) ? fb.improvements : [];
    document.getElementById('fbImprovements').innerHTML = improvements.map(s =>
      `<div class="insight-card improvement"><div class="insight-icon">💡</div><div class="insight-text">${s}</div></div>`
    ).join('');

    // Criteria detail
    const details = fb.details || {};
    document.getElementById('fbCriteriaDetail').innerHTML = CRITERIA.map(c => {
      const d = details[c.key] || { score: 3, comment: '詳細コメントはありません。', timestamps: [] };
      const timestamps = Array.isArray(d.timestamps) ? d.timestamps : [];
      const tsHtml = timestamps.length ? timestamps.map(t => `<span class="feedback-timestamp">📍 ${t}</span>`).join(' ') : '';
      return `<div class="feedback-item"><div class="feedback-item-header"><div class="feedback-item-title">${c.icon} ${c.name}</div><div class="feedback-item-score" style="color:${d.score>=4?'var(--accent-green)':d.score>=3?'var(--accent-blue)':'var(--accent-orange)'}">${d.score}/5</div></div><div class="feedback-item-comment">${d.comment}</div>${tsHtml?'<div class="mt-12">'+tsHtml+'</div>':''}</div>`;
    }).join('');

    // Overall comment
    document.getElementById('fbOverallComment').textContent = fb.overall || '総評はありません。';

    // Render dialogue bubbles for transcription
    const transcriptionEl = document.getElementById('fbTranscription');
    if (transcriptionEl) {
      if (Array.isArray(fb.transcription) && fb.transcription.length > 0) {
        transcriptionEl.innerHTML = fb.transcription.map(t => {
          const isInterviewer = t.speaker === '面接官';
          const speakerColor = isInterviewer ? 'rgba(34, 211, 238, 0.08)' : 'rgba(52, 211, 153, 0.08)';
          const borderColor = isInterviewer ? 'var(--accent-cyan)' : 'var(--accent-green)';
          const nameColor = isInterviewer ? 'var(--accent-cyan)' : 'var(--accent-green)';
          return `
            <div class="script-bubble-row" style="display: flex; align-items: flex-start; margin-bottom: 12px; gap: 12px;">
              <div style="font-size: 11px; color: var(--text-muted); background: rgba(255,255,255,0.05); padding: 2px 6px; border-radius: 4px; font-family: monospace; align-self: flex-start; margin-top: 4px; min-width: 45px; text-align: center;">
                ${t.time || '00:00'}
              </div>
              <div class="script-bubble" style="flex: 1; padding: 10px 14px; border-radius: 8px; background: ${speakerColor}; border-left: 4px solid ${borderColor};">
                <div style="font-weight: bold; font-size: 11px; margin-bottom: 2px; color: ${nameColor}; display: flex; align-items: center; gap: 4px;">
                  <span>${isInterviewer ? '👤' : '💬'}</span>
                  <span>${t.speaker || '不明'}</span>
                </div>
                <div style="font-size: 13px; line-height: 1.5; color: var(--text-primary); white-space: pre-wrap;">${t.text || ''}</div>
              </div>
            </div>
          `;
        }).join('');
      } else {
        transcriptionEl.innerHTML = `<div style="text-align: center; color: var(--text-muted); padding: 20px; font-size: 13px;">文字起こしデータはありません。</div>`;
      }
    }

    // Radar chart
    renderRadarChart(scores);
    
    // Update selectors in feedback page
    const video = VIDEOS_DATA.find(v => v.key === key);
    if (video) {
      updateDetailSelects();
      const interviewerSelect = document.getElementById('detailInterviewerSelect');
      const videoSelect = document.getElementById('detailVideoSelect');
      if (interviewerSelect && videoSelect) {
        interviewerSelect.value = video.group || 'その他';
        
        // Re-populate video select for this interviewer
        const videos = sortVideosNewestFirst(VIDEOS_DATA.filter(v => v.status === 'done' && (v.group || 'その他') === (video.group || 'その他')));
        videoSelect.innerHTML = '<option value="" disabled selected>動画を選択してください...</option>' +
          videos.map(v => `<option value="${v.key}">${v.name}</option>`).join('');
        videoSelect.value = key;
        videoSelect.disabled = false;
      }
    }
    
    navigateTo('feedback');
  } catch (err) {
    console.error("Error rendering feedback page:", err);
    showToast('⚠️', `詳細ページの読み込みに失敗しました: ${err.message}`);
  }
}

// ===== Charts =====
let trendChartInstance, radarChartInstance, historyChartInstance, gradeDistChartInstance;
let historyChartType = 'all';
let currentAnalysisVideoKey = '';

function initTrendChart() {
  // Chart.js は CDN から読んでいるので、読み込みに失敗すると undefined になる。
  // ここで落ちると呼び出し元の初期化がまとめて止まるため、必ずガードする。
  const canvas = document.getElementById('trendChart');
  if (!canvas || typeof Chart === 'undefined') return;
  const ctx = canvas.getContext('2d');
  if (trendChartInstance) trendChartInstance.destroy();

  // Limit to latest 10 entries for clean visualization
  const recentHistory = HISTORY_DATA.slice(0, 10).reverse();

  trendChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: recentHistory.map(h => h.date ? h.date.slice(5) : ""),
      datasets: [{
        label: '総合スコア',
        data: recentHistory.map(h => h.score),
        borderColor: '#22d3ee',
        backgroundColor: 'rgba(34,211,238,0.1)',
        fill: true, tension: 0.4, pointRadius: 5,
        pointBackgroundColor: '#22d3ee', pointBorderColor: '#0a0e1a', pointBorderWidth: 2
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      scales: {
        y: { min: 0, max: 15, grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#5a6480', font: { size: 11 } } },
        x: { grid: { display: false }, ticks: { color: '#5a6480', font: { size: 11 } } }
      },
      plugins: {
        legend: { display: false },
        tooltip: { backgroundColor: '#1a2140', titleColor: '#e8ecf4', bodyColor: '#8b95b0', borderColor: '#2a3660', borderWidth: 1 }
      }
    }
  });
}

function renderRadarChart(scores) {
  const ctx = document.getElementById('radarChart').getContext('2d');
  if (radarChartInstance) radarChartInstance.destroy();
  radarChartInstance = new Chart(ctx, {
    type: 'radar',
    data: {
      labels: CRITERIA.map(c => c.name),
      datasets: [{
        data: CRITERIA.map(c => scores[c.key]),
        backgroundColor: 'rgba(34,211,238,0.15)',
        borderColor: '#22d3ee', borderWidth: 2,
        pointBackgroundColor: '#22d3ee', pointRadius: 5, pointBorderColor: '#0a0e1a', pointBorderWidth: 2
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: true,
      scales: {
        r: {
          min: 0, max: 5,
          ticks: { stepSize: 1, color: '#5a6480', backdropColor: 'transparent', font: { size: 10 } },
          grid: { color: 'rgba(255,255,255,0.08)' },
          angleLines: { color: 'rgba(255,255,255,0.08)' },
          pointLabels: { color: '#8b95b0', font: { size: 11, family: "'Inter','Noto Sans JP',sans-serif" } }
        }
      },
      plugins: { legend: { display: false } }
    }
  });
}

function initHistoryChart() {
  // Chart.js の読み込み失敗と要素欠落を両方ガードする（initTrendChart と同じ理由）
  const canvas = document.getElementById('historyChart');
  if (!canvas || typeof Chart === 'undefined') return;
  const ctx = canvas.getContext('2d');
  if (historyChartInstance) historyChartInstance.destroy();

  const filterSelect = document.getElementById('historyInterviewerFilter');
  const interviewer = filterSelect ? filterSelect.value : 'all';

  // Filter history data
  const filteredHistory = HISTORY_DATA.filter(h => interviewer === 'all' || h.group === interviewer);
  const recentHistory = filteredHistory.slice(0, 10).reverse();

  if (historyChartType === 'all') {
    historyChartInstance = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: recentHistory.map(h => h.name),
        datasets: [{
          label: '総合スコア',
          data: recentHistory.map(h => h.score),
          backgroundColor: recentHistory.map(h => {
            const colors = { A:'rgba(52,211,153,0.6)', B:'rgba(59,130,246,0.6)', C:'rgba(245,158,11,0.6)', D:'rgba(239,68,68,0.6)' };
            return colors[h.grade] || 'rgba(255,255,255,0.2)';
          }),
          borderRadius: 6, borderSkipped: false
        }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        scales: {
          y: { min: 0, max: 15, grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#5a6480' } },
          x: { grid: { display: false }, ticks: { color: '#5a6480', font: { size: 10 } } }
        },
        plugins: { legend: { display: false } }
      }
    });
  } else {
    // Show line chart with 3 datasets for detailed criteria!
    const datasets = [
      {
        label: 'アイスブレイク・傾聴力',
        data: recentHistory.map(h => {
          const fb = MOCK_FEEDBACKS[h.key];
          return fb && fb.scores ? fb.scores.icebreak_listening : 3;
        }),
        borderColor: '#34d399',
        backgroundColor: 'transparent',
        tension: 0.3,
        pointRadius: 4
      },
      {
        label: '質問・深掘り力',
        data: recentHistory.map(h => {
          const fb = MOCK_FEEDBACKS[h.key];
          return fb && fb.scores ? fb.scores.question_deepening : 3;
        }),
        borderColor: '#3b82f6',
        backgroundColor: 'transparent',
        tension: 0.3,
        pointRadius: 4
      },
      {
        label: 'アトラクト・構造化',
        data: recentHistory.map(h => {
          const fb = MOCK_FEEDBACKS[h.key];
          return fb && fb.scores ? fb.scores.attract_structure : 3;
        }),
        borderColor: '#f59e0b',
        backgroundColor: 'transparent',
        tension: 0.3,
        pointRadius: 4
      }
    ];

    historyChartInstance = new Chart(ctx, {
      type: 'line',
      data: {
        labels: recentHistory.map(h => h.name),
        datasets: datasets
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        scales: {
          y: { min: 0, max: 5, grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#5a6480', stepSize: 1 } },
          x: { grid: { display: false }, ticks: { color: '#5a6480', font: { size: 10 } } }
        },
        plugins: {
          legend: {
            display: true,
            labels: { color: '#8b95b0', font: { size: 10 } }
          }
        }
      }
    });
  }
}

function initGradeDistChart() {
  // Chart.js の読み込み失敗と要素欠落を両方ガードする（initTrendChart と同じ理由）
  const canvas = document.getElementById('gradeDistChart');
  if (!canvas || typeof Chart === 'undefined') return;
  const ctx = canvas.getContext('2d');
  if (gradeDistChartInstance) gradeDistChartInstance.destroy();

  const filterSelect = document.getElementById('historyInterviewerFilter');
  const interviewer = filterSelect ? filterSelect.value : 'all';

  // Filter history data
  const filteredHistory = HISTORY_DATA.filter(h => interviewer === 'all' || h.group === interviewer);

  const counts = { A: 0, B: 0, C: 0, D: 0 };
  filteredHistory.forEach(h => {
    if (counts[h.grade] !== undefined) {
      counts[h.grade]++;
    }
  });

  // Update dynamic count text in index.html
  const total = filteredHistory.length;
  document.getElementById('grade-count-A').textContent = `${counts.A}回 (${total ? Math.round(counts.A/total*100) : 0}%)`;
  document.getElementById('grade-count-B').textContent = `${counts.B}回 (${total ? Math.round(counts.B/total*100) : 0}%)`;
  document.getElementById('grade-count-C').textContent = `${counts.C}回 (${total ? Math.round(counts.C/total*100) : 0}%)`;
  document.getElementById('grade-count-D').textContent = `${counts.D}回 (${total ? Math.round(counts.D/total*100) : 0}%)`;

  gradeDistChartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['A（模範的）','B（良好）','C（改善要）','D（要トレーニング）'],
      datasets: [{
        data: [counts.A, counts.B, counts.C, counts.D],
        backgroundColor: ['#34d399','#3b82f6','#f59e0b','#ef4444'],
        borderWidth: 0,
        spacing: 4
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false, cutout: '65%',
      plugins: {
        legend: { display: false }
      }
    }
  });
}

// ===== History List =====
function renderHistoryList() {
  const el = document.getElementById('historyList');
  if (!el) return;

  const filterSelect = document.getElementById('historyInterviewerFilter');
  const interviewer = filterSelect ? filterSelect.value : 'all';

  const filteredHistory = HISTORY_DATA.filter(h => interviewer === 'all' || h.group === interviewer);

  const totalCountEl = document.querySelector('#page-history .card-header .text-sm.text-muted');
  if (totalCountEl) {
    totalCountEl.textContent = `全${filteredHistory.length}件`;
  }

  if (filteredHistory.length === 0) {
    el.innerHTML = `<div style="text-align: center; color: var(--text-muted); padding: 40px;">該当する履歴はありません。</div>`;
    return;
  }

  el.innerHTML = filteredHistory.map(h => {
    const video = VIDEOS_DATA.find(v => v.key === h.key) || VIDEOS_DATA.find(v => {
      const vName = extractCandidateName(v.name) + '面接官';
      return vName === h.name;
    });
    const key = video ? video.key : null;
    const click = key ? ` onclick="showFeedbackPage('${key}')"` : '';
    const gradeColors = { A:'var(--accent-green)', B:'var(--accent-blue)', C:'var(--accent-orange)', D:'var(--accent-red)' };
    // 録画一覧と同じ基準でデモ結果に印を付ける。履歴やグラフだけを見ている人にも
    // 「この点数は実際の面接のものではない」と分かるようにする。
    const historyFeedback = key ? MOCK_FEEDBACKS[key] : null;
    const isMockHistory = !!(historyFeedback && historyFeedback.isMock === true) && !PRESET_DEMO_KEYS.includes(key);
    const mockMark = isMockHistory
      ? `<span class="status-badge pending" style="background:rgba(239,68,68,0.15);color:var(--accent-red);border-color:rgba(239,68,68,0.4);font-size:10px;margin-left:8px;" title="実際の音声は解析されていません">⚠️ デモ結果</span>`
      : '';
    return `<div class="history-item"${click}><div class="history-date">${h.date}</div><div class="grade-badge ${h.grade}" style="width:30px;height:30px;font-size:13px;">${h.grade}</div><div class="history-name">${h.name}${mockMark}</div><div class="history-score" style="color:${gradeColors[h.grade]}">${h.score}/15</div></div>`;
  }).join('');
}

function handleHistoryFilterChange() {
  initHistoryChart();
  initGradeDistChart();
  renderHistoryList();
  renderInterviewerTendencies();
}

function renderInterviewerTendencies() {
  const filterSelect = document.getElementById('historyInterviewerFilter');
  const interviewer = filterSelect ? filterSelect.value : 'all';
  
  const titleEl = document.getElementById('tendency-interviewer-name');
  if (titleEl) {
    titleEl.textContent = interviewer === 'all' ? 'すべて' : interviewer;
  }
  
  const strengthsEl = document.getElementById('tendency-strengths');
  const improvementsEl = document.getElementById('tendency-improvements');
  if (!strengthsEl || !improvementsEl) return;
  
  const filteredHistory = HISTORY_DATA.filter(h => interviewer === 'all' || h.group === interviewer);
  
  let allStrengths = [];
  let allImprovements = [];
  
  filteredHistory.forEach(h => {
    const fb = MOCK_FEEDBACKS[h.key];
    if (fb) {
      if (Array.isArray(fb.strengths)) allStrengths.push(...fb.strengths);
      if (Array.isArray(fb.improvements)) allImprovements.push(...fb.improvements);
    }
  });
  
  const uniqueStrengths = Array.from(new Set(allStrengths)).slice(0, 6);
  const uniqueImprovements = Array.from(new Set(allImprovements)).slice(0, 6);
  
  if (uniqueStrengths.length === 0) {
    strengthsEl.innerHTML = `<div style="color:var(--text-muted);font-size:13px;padding:8px 0;">まだ分析データがありません。</div>`;
  } else {
    strengthsEl.innerHTML = uniqueStrengths.map(s => 
      `<div style="display:flex; align-items:flex-start; gap:8px; font-size:12.5px; line-height:1.5; color:var(--text-primary);">
        <span style="color:var(--accent-green);">✓</span>
        <span>${s}</span>
      </div>`
    ).join('');
  }
  
  if (uniqueImprovements.length === 0) {
    improvementsEl.innerHTML = `<div style="color:var(--text-muted);font-size:13px;padding:8px 0;">まだ分析データがありません。</div>`;
  } else {
    improvementsEl.innerHTML = uniqueImprovements.map(s => 
      `<div style="display:flex; align-items:flex-start; gap:8px; font-size:12.5px; line-height:1.5; color:var(--text-primary);">
        <span style="color:var(--accent-orange);">•</span>
        <span>${s}</span>
      </div>`
    ).join('');
  }
}

// ===== Settings Criteria =====
function renderCriteriaSettings() {
  const el = document.getElementById('criteriaSettings');
  el.innerHTML = CRITERIA.map(c =>
    `<div class="feedback-item"><div class="feedback-item-header"><div class="feedback-item-title">${c.icon} ${c.name}</div><div class="text-sm text-muted">配点: 1〜5</div></div><div style="margin-top:8px"><input type="text" value="${c.name}" style="width:100%;padding:8px 12px;border-radius:8px;border:1px solid var(--border);background:var(--bg-primary);color:var(--text-primary);font-size:13px;"></div></div>`
  ).join('');
}

// ===== Simulate Scan =====
function simulateScan() {
  showToast('🔍', 'Google Driveをスキャンしています...');
  setTimeout(() => {
    VIDEOS_DATA.forEach(v => {
      if (v.key === 'sato' || v.key === 'takahashi' || v.key === 'ito') {
        v.hidden = false;
      }
    });
    updateGroupDropdowns();
    renderVideosTable();
    updateDashboardMetrics();
    showToast('✅', '3件の新規録画を検出しました！');
    
    saveStateToLocalStorage();
    
    // Update badge on sidebar nav-videos if present
    const badge = document.querySelector('#nav-videos .badge');
    if (badge) {
      const pendingCount = VIDEOS_DATA.filter(v => v.status === 'pending' && !v.hidden).length;
      badge.textContent = pendingCount.toString();
    }
    
    navigateTo('videos');
  }, 2000);
}

// ===== Simulate Single Analysis =====
function simulateAnalyzeSingle(btn) {
  const row = btn.closest('tr');
  const key = row.dataset.key;
  const video = VIDEOS_DATA.find(v => v.key === key);
  if (!video) return;

  // Set the current key as a global variable
  currentAnalysisVideoKey = key;

  // Pre-select the file or preset
  if (video.fileObject && video.fileObject instanceof File) {
    importedFile = video.fileObject;
    selectedPresetKey = null;
  } else {
    importedFile = null;
    selectedPresetKey = key;
  }

  // Update target display
  const targetEl = document.getElementById('active-analysis-target');
  if (targetEl) {
    targetEl.innerHTML = `分析対象: <strong>${video.name}</strong> (${video.group || '面接官未指定'})`;
  }

  // Reset pipeline if already completed/running
  if (pipelineCompleted || pipelineRunning) {
    resetAgentPipeline();
  }

  // Start the pipeline immediately
  startAgentPipeline();
}

function simulateAnalyzeAll() {
  const pendingVideos = VIDEOS_DATA.filter(v => v.status === 'pending' && !v.hidden);
  if (pendingVideos.length === 0) {
    showToast('📝', '分析待ちの動画はありません');
    return;
  }
  
  showToast('🤖', '未分析の全録画を一括分析しています...');
  
  // Set all to processing
  pendingVideos.forEach(v => {
    v.status = 'processing';
  });
  renderVideosTable();
  updateDashboardMetrics();
  
  pendingVideos.forEach((video, i) => {
    setTimeout(() => {
      const grades = ['A', 'B', 'B'];
      const scores = [13, 11, 10];
      const idx = i % 3;
      
      video.status = 'done';
      video.grade = grades[idx];
      video.score = scores[idx];
      video.isNew = false;
      
      const key = video.key;
      // Check if mock feedback exists for this key. If not, create a placeholder using the name.
      if (!MOCK_FEEDBACKS[key]) {
        const candidateName = extractCandidateName(video.name);
        const templateKeys = ['tanaka', 'suzuki', 'yamada'];
        const randTemplate = templateKeys[Math.floor(Math.random() * templateKeys.length)];
        const rawTemplate = MOCK_FEEDBACKS[randTemplate];
        const oldName = randTemplate === 'tanaka' ? '田中' : randTemplate === 'suzuki' ? '鈴木' : '山田';
        MOCK_FEEDBACKS[key] = replaceNameInObject(rawTemplate, oldName, candidateName);
        MOCK_FEEDBACKS[key].title = video.name;
        MOCK_FEEDBACKS[key].subtitle = `${video.date} ・ ${video.duration} ・ ${video.size}`;
        MOCK_FEEDBACKS[key].total = scores[idx];
        MOCK_FEEDBACKS[key].grade = grades[idx];
        MOCK_FEEDBACKS[key].gradeLabel = getGradeFromScore(scores[idx]).label;
      } else {
        MOCK_FEEDBACKS[key].total = scores[idx];
        MOCK_FEEDBACKS[key].grade = grades[idx];
        MOCK_FEEDBACKS[key].gradeLabel = getGradeFromScore(scores[idx]).label;
      }

      // Add to HISTORY_DATA if not already there
      const baseTitle = extractCandidateName(video.name) + '面接官';
      const historyItem = HISTORY_DATA.find(h => h.key === key);
      if (historyItem) {
        historyItem.score = video.score;
        historyItem.grade = video.grade;
        historyItem.group = video.group;
      } else {
        HISTORY_DATA.unshift({
          key: key,
          date: video.date,
          name: baseTitle,
          score: video.score,
          grade: video.grade,
          group: video.group
        });
      }
      
      updateGroupDropdowns();
      renderVideosTable();
      updateDashboardMetrics();
      renderHistoryList();
      
      // Update charts
      if (trendChartInstance) {
        trendChartInstance.data.labels = HISTORY_DATA.map(h => h.date.slice(5) || h.date).reverse();
        trendChartInstance.data.datasets[0].data = HISTORY_DATA.map(h => h.score).reverse();
        trendChartInstance.update();
      }
      if (historyChartInstance) {
        historyChartInstance.data.labels = HISTORY_DATA.map(h => h.name).reverse();
        historyChartInstance.data.datasets[0].data = HISTORY_DATA.map(h => h.score).reverse();
        historyChartInstance.data.datasets[0].backgroundColor = HISTORY_DATA.map(h => {
          const colors = { A:'rgba(52,211,153,0.6)', B:'rgba(59,130,246,0.6)', C:'rgba(245,158,11,0.6)', D:'rgba(239,68,68,0.6)' };
          return colors[h.grade];
        }).reverse();
        historyChartInstance.update();
      }
      if (gradeDistChartInstance) {
        const counts = { A: 0, B: 0, C: 0, D: 0 };
        HISTORY_DATA.forEach(h => {
          if (counts[h.grade] !== undefined) counts[h.grade]++;
        });
        gradeDistChartInstance.data.datasets[0].data = [counts.A, counts.B, counts.C, counts.D];
        gradeDistChartInstance.update();
      }

      // Update nav badge count
      const badge = document.querySelector('#nav-videos .badge');
      if (badge) {
        const pendingCount = VIDEOS_DATA.filter(v => v.status === 'pending' && !v.hidden).length;
        badge.textContent = pendingCount.toString();
      }
      
      showToast('✅', video.name + ' の分析が完了しました');
    }, (i + 1) * 2000);
  });
}

// ===== Toast =====
function showToast(icon, msg, durationMs = 3500) {
  const toast = document.getElementById('toast');
  document.getElementById('toastIcon').textContent = icon;
  document.getElementById('toastMsg').textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), durationMs);
}

// ===== Agent Pipeline State =====
let importedFile = null;
let selectedPresetKey = null;
let pipelineRunning = false;
let pipelineCompleted = false;
let pipelineStepIndex = 1;
let uploadedFileMeta = null;
let parsedResult = null;
let currentTranscription = null;

const nodes = [
  { id: 1, name: 'Drive Trigger', arrowId: 'arrow-1' },
  { id: 2, name: 'Audio Extractor', arrowId: 'arrow-2' },
  { id: 3, name: 'Gemini Uploader', arrowId: 'arrow-3' },
  { id: 4, name: 'Gemini Transcriber', arrowId: 'arrow-4' },
  { id: 5, name: 'Gemini Evaluator', arrowId: 'arrow-5' },
  { id: 6, name: 'Data Transformer', arrowId: 'arrow-6' },
  { id: 7, name: 'Output Connector', arrowId: null }
];

function formatBytes(bytes, decimals = 2) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

function extractCandidateName(filename) {
  const base = filename.replace(/\.[^/.]+$/, "");
  const nameMatch = base.match(/^([^_]+)面接官/) || base.match(/^([^_]+)_面接官/) || base.match(/^([^_]+)面接/) || base.match(/^([^_]+)_面接/) || base.match(/^([^_]+)/);
  return nameMatch ? nameMatch[1] : base;
}

function replaceNameInObject(obj, oldName, newName) {
  if (typeof obj === 'string') {
    return obj.replaceAll(oldName, newName);
  }
  if (Array.isArray(obj)) {
    return obj.map(item => replaceNameInObject(item, oldName, newName));
  }
  if (typeof obj === 'object' && obj !== null) {
    const newObj = {};
    for (const key in obj) {
      newObj[key] = replaceNameInObject(obj[key], oldName, newName);
    }
    return newObj;
  }
  return obj;
}

function getGradeFromScore(total) {
  if (total >= 13) return { grade: 'A', label: '模範的な面接対応' };
  if (total >= 10) return { grade: 'B', label: '良好、標準的' };
  if (total >= 7) return { grade: 'C', label: '一部改善が必要' };
  return { grade: 'D', label: '要トレーニング・指導' };
}

function logToConsole(type, message) {
  const consoleBox = document.getElementById('agent-console');
  if (!consoleBox) return;
  const line = document.createElement('div');
  line.className = `console-line ${type}`;
  line.textContent = message;
  consoleBox.appendChild(line);
  consoleBox.scrollTop = consoleBox.scrollHeight;
}

function clearConsole() {
  const consoleBox = document.getElementById('agent-console');
  if (consoleBox) {
    consoleBox.innerHTML = '';
    logToConsole('system', '[SYSTEM] コンソールログがクリアされました。');
  }
}

function switchPreviewTab(tabName) {
  document.querySelectorAll('.tabs .tab').forEach(tab => {
    tab.classList.remove('active');
  });
  const activeTab = document.getElementById(`tab-${tabName}`);
  if (activeTab) activeTab.classList.add('active');
  
  document.querySelectorAll('.preview-content').forEach(content => {
    content.style.display = 'none';
    content.classList.remove('active');
  });
  const activeContent = document.getElementById(`preview-${tabName}`);
  if (activeContent) {
    activeContent.style.display = 'block';
    activeContent.classList.add('active');
  }
}

function handleFileSelect(file) {
  importedFile = file;
  selectedPresetKey = null;
  // 前に選んでいた録画のキーが残っていると、この新しいファイルの評価結果が
  // そちらの録画に書き込まれてしまう。取り込みのたびに必ず捨てる。
  currentAnalysisVideoKey = '';
  
  const videoSelect = document.getElementById('agent-video-select');
  if (videoSelect) videoSelect.value = "";
  
  const fileInfo = document.getElementById('imported-file-info');
  const infoFileName = document.getElementById('info-file-name');
  const infoFileSize = document.getElementById('info-file-size');
  const dropzone = document.getElementById('import-dropzone');
  const btnRun = document.getElementById('btn-run-pipeline');
  const btnReset = document.getElementById('btn-reset-pipeline');
  
  if (infoFileName) infoFileName.textContent = file.name;
  if (infoFileSize) infoFileSize.textContent = formatBytes(file.size);
  if (fileInfo) fileInfo.style.display = 'block';
  if (dropzone) dropzone.style.display = 'none';
  
  if (btnRun) btnRun.disabled = false;
  if (btnReset) btnReset.disabled = false;
  
  logToConsole('system', `[SYSTEM] ファイル "${file.name}" がインポートされました。サイズ: ${formatBytes(file.size)}`);
}

function clearImportedFile() {
  if (pipelineRunning) return;
  importedFile = null;
  selectedPresetKey = null;
  currentAnalysisVideoKey = '';
  
  const fileInput = document.getElementById('agent-file-input');
  const videoSelect = document.getElementById('agent-video-select');
  const fileInfo = document.getElementById('imported-file-info');
  const dropzone = document.getElementById('import-dropzone');
  const btnRun = document.getElementById('btn-run-pipeline');
  const btnReset = document.getElementById('btn-reset-pipeline');
  
  if (fileInput) fileInput.value = "";
  if (videoSelect) videoSelect.value = "";
  if (fileInfo) fileInfo.style.display = 'none';
  if (dropzone) dropzone.style.display = 'block';
  
  const groupInput = document.getElementById('agent-group-input');
  if (groupInput) groupInput.value = "";
  
  if (btnRun) btnRun.disabled = true;
  if (!pipelineCompleted && btnReset) btnReset.disabled = true;
  
  logToConsole('system', '[SYSTEM] インポートされたファイルがクリアされました。');
}

function selectPresetVideo(value) {
  if (pipelineRunning || pipelineCompleted) return;
  selectedPresetKey = value;
  importedFile = null;
  // 分析対象そのものを切り替える。ここを更新し忘れていたため、
  // 直前に選んでいた実データの録画に、デモの評価結果が上書き保存されていた。
  currentAnalysisVideoKey = value;
  
  const fileInput = document.getElementById('agent-file-input');
  const fileInfo = document.getElementById('imported-file-info');
  const infoFileName = document.getElementById('info-file-name');
  const infoFileSize = document.getElementById('info-file-size');
  const dropzone = document.getElementById('import-dropzone');
  const btnRun = document.getElementById('btn-run-pipeline');
  const btnReset = document.getElementById('btn-reset-pipeline');
  
  if (fileInput) fileInput.value = "";
  
  const videoPreset = VIDEOS_DATA.find(v => v.key === value);
  if (videoPreset) {
    if (infoFileName) infoFileName.textContent = videoPreset.name;
    if (infoFileSize) infoFileSize.textContent = videoPreset.size;
    if (fileInfo) fileInfo.style.display = 'block';
    if (dropzone) dropzone.style.display = 'none';
    if (btnRun) btnRun.disabled = false;
    if (btnReset) btnReset.disabled = false;
    
    const groupInput = document.getElementById('agent-group-input');
    if (groupInput) {
      groupInput.value = videoPreset.group || '';
    }
    
    logToConsole('system', `[SYSTEM] プリセット動画 "${videoPreset.name}" が選択されました。サイズ: ${videoPreset.size}`);
  }
}

// ===== Fast Audio Extraction (Speed Optimization) =====
function audioBufferToWavBlob(buffer) {
  const sampleRate = buffer.sampleRate;
  const samples = buffer.getChannelData(0);
  const dataLength = samples.length * 2;
  const bufferLength = 44 + dataLength;
  const arrayBuffer = new ArrayBuffer(bufferLength);
  const view = new DataView(arrayBuffer);

  function writeString(offset, string) {
    for (let i = 0; i < string.length; i++) {
      view.setUint8(offset + i, string.charCodeAt(i));
    }
  }

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + dataLength, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true); // 16-bit
  writeString(36, 'data');
  view.setUint32(40, dataLength, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
    offset += 2;
  }

  return new Blob([arrayBuffer], { type: 'audio/wav' });
}

async function extractAudioFromVideoFile(videoFile) {
  // 570MBの動画ファイルをブラウザのJavaScriptでdecodeAudioDataするとメモリが数GBに膨れ上がり
  // ブラウザがフリーズするため、Gemini Files APIのサーバー側高速処理に直接ストリーミングします。
  return videoFile;
}

async function uploadFileToGemini(file, apiKey) {
  logToConsole('cmd', `> curl -X POST "https://generativelanguage.googleapis.com/upload/v1beta/files?key=..." \\`);
  logToConsole('cmd', `    -H "X-Goog-Upload-Protocol: resumable" \\`);
  logToConsole('cmd', `    -H "X-Goog-Upload-Command: start" \\`);
  logToConsole('cmd', `    -H "X-Goog-Upload-Header-Content-Length: ${file.size}" \\`);
  logToConsole('cmd', `    -H "X-Goog-Upload-Header-Content-Type: ${file.type || 'video/mp4'}"`);

  const initUrl = `https://generativelanguage.googleapis.com/upload/v1beta/files?key=${apiKey}`;
  const initResponse = await fetch(initUrl, {
    method: 'POST',
    headers: {
      'X-Goog-Upload-Protocol': 'resumable',
      'X-Goog-Upload-Command': 'start',
      'X-Goog-Upload-Header-Content-Length': file.size.toString(),
      'X-Goog-Upload-Header-Content-Type': file.type || 'video/mp4',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      file: {
        display_name: file.name
      }
    })
  });

  if (!initResponse.ok) {
    const errorText = await initResponse.text();
    throw new Error(`Upload initialization failed: ${errorText}`);
  }

  const uploadUrl = initResponse.headers.get('X-Goog-Upload-URL');
  if (!uploadUrl) {
    throw new Error('Failed to retrieve X-Goog-Upload-URL from response headers.');
  }

  logToConsole('info', `[INFO] [${APP_VERSION}] アップロードセッション初期化成功。`);
  logToConsole('info', `[INFO] [${APP_VERSION}] 高速チャンク分割アップロードを開始します (合計サイズ: ${formatBytes(file.size)})...`);

  // 32MB チャンクごとに分割してアップロード（v2.7.0: 8MB→32MBに拡大、HTTPリクエスト数を1/4に削減）
  // v2.7.6: 400MB級のファイルではアップロードに数分かかり、途中の1チャンクが
  //         回線の瞬断・タイムアウトで落ちるだけでパイプライン全体がエラー終了していた。
  //         チャンク単位でリトライし、サーバ側の受信済みバイト数を問い合わせて再開する。
  const chunkSize = 32 * 1024 * 1024;
  const contentType = file.type || 'application/octet-stream';
  let offset = 0;
  let fileMetadata = null;
  let lastLoggedPercent = -10; // 10%刻みでログ出力（DOM更新を削減）
  let stalledCount = 0;        // 受信済み位置を問い合わせても進まなかった回数

  while (offset < file.size) {
    const end = Math.min(offset + chunkSize, file.size);
    const chunk = file.slice(offset, end);
    const isLastChunk = (end === file.size);
    const command = isLastChunk ? 'upload, finalize' : 'upload';

    const percent = Math.round((offset / file.size) * 100);
    if (percent >= lastLoggedPercent + 10) {
      logToConsole('system', `[SYSTEM] アップロード中... ${percent}% (${formatBytes(offset)} / ${formatBytes(file.size)})`);
      lastLoggedPercent = percent;
    }

    const chunkResponse = await uploadChunkWithRetry(uploadUrl, chunk, offset, command, contentType, file.size);

    // 送信に失敗した・位置がずれていると言われたときは、サーバの受信済み位置から送り直す。
    // 回線が切れたように見えてもチャンクの一部はサーバに届いていることがあり、
    // 手元の位置のまま送ると「Client uploaded to the wrong offset」（HTTP 400）で拒否される
    // （2026-09-18、330MB の録画が 256MB 地点でこれにより失敗した）。
    // 受信済み位置が手元より先でも手前でも、サーバの値に合わせる。
    if (chunkResponse === null) {
      const received = await queryUploadOffset(uploadUrl);
      if (received === null || received > file.size) {
        throw new Error(`アップロードの受信済み位置を確認できませんでした（${formatBytes(offset)} 地点）。回線状況を確認して再実行してください。`);
      }
      if (received === offset) {
        stalledCount++;
        if (stalledCount >= 3) {
          throw new Error(`アップロードが ${formatBytes(offset)} 地点から進まなくなりました。回線状況を確認して再実行してください。`);
        }
      } else {
        stalledCount = 0;
        logToConsole('info', `[INFO] サーバの受信済み位置（${formatBytes(received)}）から送信を再開します。`);
      }
      offset = received;
      continue;
    }
    stalledCount = 0;

    if (isLastChunk) {
      fileMetadata = await chunkResponse.json().catch(() => null);
    }

    offset = end;
  }

  // finalize のレスポンスが空・非JSONだった場合はメタデータを問い合わせ直す
  if (!fileMetadata || !fileMetadata.file) {
    logToConsole('info', `[INFO] finalize 応答からメタデータを取得できなかったため、アップロードセッションに問い合わせます...`);
    const finalizeResponse = await fetch(uploadUrl, {
      method: 'POST',
      headers: { 'X-Goog-Upload-Command': 'finalize', 'X-Goog-Upload-Offset': file.size.toString() }
    });
    fileMetadata = await finalizeResponse.json().catch(() => null);
  }

  if (!fileMetadata || !fileMetadata.file) {
    throw new Error('アップロードは完了しましたが、Gemini Files API からファイル情報を取得できませんでした。');
  }

  logToConsole('success', `[SUCCESS] 高速チャンクアップロード100%完了。 File Name: ${fileMetadata.file.name}`);
  return fileMetadata.file;
}

// 受信済みバイト数をサーバに問い合わせる（再開位置の決定に使う）
async function queryUploadOffset(uploadUrl) {
  try {
    const res = await fetch(uploadUrl, {
      method: 'POST',
      headers: { 'X-Goog-Upload-Command': 'query' }
    });
    const received = res.headers.get('X-Goog-Upload-Size-Received');
    return received === null ? null : parseInt(received, 10);
  } catch (err) {
    return null;
  }
}

// 1チャンクを最大4回まで再送する。回復不能なエラー（4xx）は即座に投げる。
async function uploadChunkWithRetry(uploadUrl, chunk, offset, command, contentType, totalSize) {
  const maxAttempts = 4;
  let lastError = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await fetch(uploadUrl, {
        method: 'POST',
        headers: {
          'X-Goog-Upload-Offset': offset.toString(),
          'X-Goog-Upload-Command': command,
          'Content-Type': contentType
        },
        body: chunk
      });

      if (response.ok) {
        return response;
      }

      const errorText = await response.text();

      // 送信位置のずれ。サーバの受信済み位置を問い合わせて、そこから再開させる
      if (response.status === 400 && /wrong offset/i.test(errorText)) {
        logToConsole('error', `[WARNING] 送信位置がサーバとずれていました（${formatBytes(offset)} 地点）。受信済み位置を確認して再開します...`);
        return null;
      }

      // 400/403/404 はリトライしても直らない（セッション失効・権限・課金・クォータ）
      if (response.status >= 400 && response.status < 500 && response.status !== 408 && response.status !== 429) {
        throw new Error(
          `チャンクアップロード失敗 (HTTP ${response.status}) offset=${formatBytes(offset)}/${formatBytes(totalSize)}: ${errorText.substring(0, 400)}`
        );
      }

      lastError = new Error(`HTTP ${response.status}: ${errorText.substring(0, 200)}`);
    } catch (err) {
      // fetch 自体が reject（回線断・CORS・タイムアウト）
      if (err && /チャンクアップロード失敗/.test(err.message)) throw err;
      lastError = err;
      // 途中まで届いている可能性がある。受信済み位置が手元と違えば、同じチャンクを送り直さず
      // 呼び出し側でその位置から再開させる
      const received = await queryUploadOffset(uploadUrl);
      if (received !== null && received !== offset) {
        logToConsole('error', `[WARNING] オフセット ${formatBytes(offset)} の送信が途中で切れました（${lastError && lastError.message ? lastError.message : '不明'}）。受信済み位置から再開します...`);
        return null;
      }
    }

    if (attempt < maxAttempts) {
      const waitMs = 1000 * Math.pow(2, attempt - 1); // 1s → 2s → 4s
      logToConsole('error', `[WARNING] オフセット ${formatBytes(offset)} のアップロードに失敗しました（${attempt}/${maxAttempts}回目: ${lastError ? lastError.message : '不明'}）。${waitMs / 1000}秒後に再送します...`);
      await new Promise(resolve => setTimeout(resolve, waitMs));
    }
  }

  logToConsole('error', `[WARNING] オフセット ${formatBytes(offset)} を ${maxAttempts} 回再送しても成功しませんでした。サーバ側の受信済み位置を確認します...`);
  return null;
}

async function pollFileStatus(fileMetadata, apiKey) {
  const fileId = fileMetadata.name;
  const checkUrl = `https://generativelanguage.googleapis.com/v1beta/${fileId}?key=${apiKey}`;
  
  logToConsole('info', `[INFO] [${APP_VERSION}] Gemini Files APIでのファイル処理状態を高速ポーリング中...`);
  
  let elapsedMs = 0;
  for (let i = 0; i < 300; i++) {
    const response = await fetch(checkUrl);
    if (!response.ok) {
      throw new Error(`Failed to check file status: ${await response.text()}`);
    }
    
    const status = await response.json();
    
    if (status.state === 'ACTIVE') {
      logToConsole('success', `[SUCCESS] ファイルがアクティブになりました (完了時間: ${(elapsedMs / 1000).toFixed(1)}秒)。URI: ${status.uri}`);
      return status;
    } else if (status.state === 'FAILED') {
      throw new Error('Gemini Files API file processing failed.');
    }
    
    // v2.7.0: 動的ポーリング — 最初の3回は200ms間隔で即座に検知、以降は500ms間隔
    const interval = i < 3 ? 200 : 500;
    await new Promise(resolve => setTimeout(resolve, interval));
    elapsedMs += interval;
  }
  
  throw new Error('Timeout waiting for file to become ACTIVE in Gemini Files API.');
}

// 動画/音声の実尺（秒）をブラウザ側で取得する。メタデータだけ読むのでメモリは消費しない。
// 取れなかった場合は null を返し、呼び出し側は分割なしの従来動作にフォールバックする。
async function getMediaDurationSeconds(file) {
  return new Promise((resolve) => {
    let settled = false;
    let url = null;
    const done = (value) => {
      if (settled) return;
      settled = true;
      if (url) { try { URL.revokeObjectURL(url); } catch (e) {} }
      resolve(value);
    };
    try {
      url = URL.createObjectURL(file);
      const el = document.createElement('video');
      el.preload = 'metadata';
      el.muted = true;
      el.onloadedmetadata = () => done(isFinite(el.duration) && el.duration > 0 ? el.duration : null);
      el.onerror = () => done(null);
      setTimeout(() => done(null), 20000); // メタデータが読めない形式で固まらないよう保険
      el.src = url;
    } catch (err) {
      done(null);
    }
  });
}

// "12:34" / "1:02:03" → 秒
function timeStringToSeconds(str) {
  const parts = String(str).split(':').map(p => parseInt(p, 10));
  if (parts.some(isNaN)) return null;
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return null;
}

// 秒 → "12:34"（1時間以上は "1:02:03"）
function secondsToTimeString(total) {
  const s = Math.max(0, Math.round(total));
  const hh = Math.floor(s / 3600);
  const mm = Math.floor((s % 3600) / 60);
  const ss = s % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return hh > 0 ? `${hh}:${pad(mm)}:${pad(ss)}` : `${pad(mm)}:${pad(ss)}`;
}

async function transcribeInterviewWithGemini(fileUri, mimeType, apiKey, modelName, durationSeconds) {
  // v2.7.0: 文字起こしは常にFlash系モデルを使用（品質同等で2〜4倍高速）
  // ユーザー選択モデル(gemini-2.5-pro等)は評価(Node 5)専用
  // 提供終了した gemini-2.0-flash は候補から除外済み
  const candidateModels = ['gemini-3.6-flash', 'gemini-3.7-flash', 'gemini-2.5-flash'];

  // v2.7.7: 30分の動画を1回のリクエストで投げると、出力上限に達していなくても
  //         モデルが途中で勝手に打ち切る（finishReason は STOP のまま）ことがある。
  //         同じファイルでも成功したり11分で止まったりと不安定だったのはこれが原因。
  //         video_metadata の start_offset / end_offset で区間を明示して分割取得し、
  //         「どこまで取れたか」をコード側で保証する。
  const SEGMENT_SECONDS = 480; // 8分ずつ

  // モデルによって出力上限が違うため、400（INVALID_ARGUMENT）で弾かれたら段階的に下げる。
  // 下げても打ち切られた分は継続生成で拾えるので、最悪でも欠落はしない。
  const OUTPUT_TOKEN_STEPS = [65536, 32768, 16384, 8192];
  const MAX_CONTINUATIONS = 6;
  let outputTokenLimit = OUTPUT_TOKEN_STEPS[0];
  let clippingSupported = true; // video_metadata が使えるか（400 が返ったら false に落とす）

  const baseRules = `あなたは面接の文字起こし・話者分離システムです。
提供された音声を分析し、面接官と応募者の会話内容をタイムスタンプ付きで順番に書き起こしてください。

【出力フォーマット】
[分:秒] 話者: 発言内容

【ルール】
1. 話者は「面接官」または「応募者」として識別してください。
2. 各発言の開始時刻を[00:15]のような形式で記載してください。
3. 挨拶、自己紹介、質疑応答の一連の流れを、省略せず最後まで正確に記録してください。
4. 要約・中略・「（以下略）」の類は禁止です。聞こえた発言をすべて書き起こしてください。
5. 余計な解説やスコアは含めず、書き起こしテキストのみを出力してください。`;

  function buildPrompt(segment, continuationTail) {
    let prompt = baseRules;

    if (segment) {
      prompt += `

【対象区間】
この音声のうち ${secondsToTimeString(segment.start)} 〜 ${secondsToTimeString(segment.end)} の部分だけを書き起こしてください。
タイムスタンプは、この区間の先頭を [00:00] とした相対時刻で出力してください。
区間の終わりまで、途中で止めずに書き起こしてください。`;
    }

    if (continuationTail) {
      prompt += `

【続きの生成】
この区間の文字起こしは途中までしか完了していません。以下は出力済みテキストの末尾です。
---
${continuationTail}
---
上の続きから、区間の終わりまで同じフォーマットで書き起こしてください。
すでに出力済みの部分は繰り返さず、続きだけを出力してください。`;
    }

    return prompt;
  }

  async function callGemini(model, segment, continuationTail) {
    const filePart = {
      file_data: {
        mime_type: mimeType,
        file_uri: fileUri
      }
    };

    if (segment && clippingSupported) {
      filePart.video_metadata = {
        start_offset: `${Math.floor(segment.start)}s`,
        end_offset: `${Math.ceil(segment.end)}s`
      };
    }

    const requestBody = {
      contents: [
        {
          parts: [filePart, { text: buildPrompt(segment, continuationTail) }]
        }
      ],
      generationConfig: {
        temperature: 0.0,
        maxOutputTokens: outputTokenLimit
      }
    };

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      const errText = await response.text();
      const err = new Error(`API Error (${response.status}): ${errText.substring(0, 300)}`);
      err.status = response.status;
      err.body = errText;
      throw err;
    }

    const json = await response.json();
    const candidate = json.candidates && json.candidates.length > 0 ? json.candidates[0] : null;
    const text = candidate && candidate.content && candidate.content.parts
      ? candidate.content.parts.map(p => p.text || "").join("\n").trim()
      : "";
    return { text, finishReason: candidate ? (candidate.finishReason || "") : "" };
  }

  // 400 のときだけ、原因に応じて条件を落として再試行する
  async function callGeminiSafely(model, segment, continuationTail) {
    while (true) {
      try {
        return await callGemini(model, segment, continuationTail);
      } catch (err) {
        if (err.status !== 400) throw err;

        // video_metadata（区間指定）が受け付けられない → 分割をやめて全体を1回で取る
        if (segment && clippingSupported && /video_?metadata|start_?offset|end_?offset/i.test(err.body || '')) {
          clippingSupported = false;
          logToConsole('error', `[WARNING] ${model} は区間指定（video_metadata）に対応していないため、分割なしで文字起こしします...`);
          continue;
        }

        const stepIndex = OUTPUT_TOKEN_STEPS.indexOf(outputTokenLimit);
        if (stepIndex >= 0 && stepIndex < OUTPUT_TOKEN_STEPS.length - 1) {
          outputTokenLimit = OUTPUT_TOKEN_STEPS[stepIndex + 1];
          logToConsole('error', `[WARNING] ${model} が maxOutputTokens=${OUTPUT_TOKEN_STEPS[stepIndex]} を受け付けませんでした。${outputTokenLimit} に下げて再試行します...`);
          continue;
        }

        throw err;
      }
    }
  }

  // 1区間（segment が null なら全体）を、出力上限で切れていれば継ぎ足しながら取り切る
  async function transcribeSegment(model, segment) {
    const tailOf = (text, lineCount) => text.split('\n').filter(l => l.trim()).slice(-lineCount).join('\n');

    let result = await callGeminiSafely(model, segment, null);
    if (!result.text) return { text: "", finishReason: result.finishReason };

    let text = result.text;
    let continuations = 0;

    while (result.finishReason === 'MAX_TOKENS' && continuations < MAX_CONTINUATIONS) {
      continuations++;
      logToConsole('info', `[INFO] 出力上限に達したため、続きを生成します（${continuations}/${MAX_CONTINUATIONS}回目）...`);
      result = await callGeminiSafely(model, segment, tailOf(text, 6));
      if (!result.text) break;
      text += '\n' + result.text;
    }

    if (result.finishReason === 'MAX_TOKENS') {
      logToConsole('error', `[WARNING] 継続生成の上限（${MAX_CONTINUATIONS}回）に達しました。この区間の末尾が欠けている可能性があります。`);
    }

    return { text, finishReason: result.finishReason };
  }

  const LINE_REGEX = /^\[(\d{1,3}:\d{2}(?::\d{2})?)\]\s*(面接官|応募者|Interviewer|Applicant)\s*:\s*(.*)$/;

  // 1区間のテキストを配列に変換する。モデルが相対時刻／絶対時刻のどちらを返しても
  // 正しい絶対秒になるよう、区間内の最小タイムスタンプを見て判定する。
  function parseSegmentText(text, segment) {
    let cleanText = text.trim();
    if (cleanText.startsWith('```')) {
      const l = cleanText.split('\n');
      if (l[0].startsWith('```')) l.shift();
      if (l[l.length - 1].trim() === '```') l.pop();
      cleanText = l.join('\n');
    }

    const parsed = [];
    for (const line of cleanText.split('\n')) {
      const match = line.trim().match(LINE_REGEX);
      if (!match) continue;
      const seconds = timeStringToSeconds(match[1]);
      if (seconds === null) continue;
      let speaker = match[2].trim();
      if (speaker === 'Interviewer') speaker = '面接官';
      if (speaker === 'Applicant') speaker = '応募者';
      parsed.push({ seconds, speaker, text: match[3].trim() });
    }

    if (!segment || segment.start === 0 || parsed.length === 0) return parsed;

    // 区間の開始より前の時刻が1つでもあれば「相対時刻」とみなしてオフセットを足す
    const minSeconds = Math.min(...parsed.map(p => p.seconds));
    if (minSeconds < segment.start) {
      parsed.forEach(p => { p.seconds += segment.start; });
    }
    return parsed;
  }

  // 全区間を順に処理する。区間指定が拒否された時点で打ち切り、呼び出し側に知らせる。
  async function runAllSegments(model, segs) {
    const entries = [];
    let emptySegments = 0;

    for (let i = 0; i < segs.length; i++) {
      const segment = segs[i];
      if (segment) {
        logToConsole('system', `[SYSTEM] 区間 ${i + 1}/${segs.length}（${secondsToTimeString(segment.start)}〜${secondsToTimeString(segment.end)}）を文字起こし中...`);
      }

      const segResult = await transcribeSegment(model, segment);

      if (segment && !clippingSupported) {
        return { entries: [], emptySegments: 0, clippingRejected: true };
      }

      const parsed = parseSegmentText(segResult.text, segment);
      if (parsed.length === 0) {
        emptySegments++;
        logToConsole('error', `[WARNING] 区間 ${i + 1}/${segs.length} から発言を取得できませんでした（finishReason: ${segResult.finishReason || '不明'}）。`);
      }
      entries.push(...parsed);
    }

    return { entries, emptySegments, clippingRejected: false };
  }

  // ---- 区間の組み立て
  const segments = [];
  if (durationSeconds && durationSeconds > SEGMENT_SECONDS) {
    for (let start = 0; start < durationSeconds; start += SEGMENT_SECONDS) {
      segments.push({ start, end: Math.min(start + SEGMENT_SECONDS, Math.ceil(durationSeconds)) });
    }
    logToConsole('info', `[INFO] 動画の長さ ${secondsToTimeString(durationSeconds)} を ${segments.length} 区間（各${SEGMENT_SECONDS / 60}分）に分割して文字起こしします。`);
  } else {
    segments.push(null);
    if (!durationSeconds) {
      logToConsole('error', `[WARNING] 動画の長さを取得できなかったため、分割せずに文字起こしします（途中で切れる可能性があります）。`);
    }
  }

  // ---- モデルを1つ選び、その1つで全区間を処理する
  let lastError = null;
  let usedModel = "";
  let collected = [];

  for (const transcribeModel of candidateModels) {
    logToConsole('info', `[INFO] 【文字起こし】音声データから話者分離付きの文字起こしを生成中 (使用モデル: ${transcribeModel})...`);
    logToConsole('cmd', `> curl -X POST "https://generativelanguage.googleapis.com/v1beta/models/${transcribeModel}:generateContent?key=..."`);

    try {
      let run = await runAllSegments(transcribeModel, segments);

      // 区間指定（video_metadata）が使えないと判明したら、分割をやめて全体1回で取り直す
      if (run.clippingRejected) {
        run = await runAllSegments(transcribeModel, [null]);
      }

      const results = run.entries;
      const emptySegments = run.emptySegments;

      if (results.length === 0) {
        logToConsole('error', `[WARNING] ${transcribeModel} では発言を取得できませんでした。次のモデルを試行します...`);
        continue;
      }

      if (emptySegments > 0) {
        logToConsole('error', `[WARNING] ${segments.length} 区間中 ${emptySegments} 区間が空でした。文字起こしに欠落がある可能性があります。`);
      }

      collected = results;
      usedModel = transcribeModel;
      break;
    } catch (err) {
      console.warn(`Exception calling ${transcribeModel}:`, err);
      logToConsole('error', `[WARNING] ${transcribeModel} での呼び出し失敗（${err.message}）。次のモデルを試行します...`);
      lastError = err;
    }
  }

  if (collected.length === 0) {
    throw new Error(`全Geminiモデルでの文字起こし生成に失敗しました。詳細: ${lastError ? lastError.message : '応答テキストが空でした'}`);
  }

  // ---- 時系列に並べ、区間の継ぎ目で生じる重複を除去
  collected.sort((a, b) => a.seconds - b.seconds);

  const transcription = [];
  const seen = new Set();
  for (const entry of collected) {
    const key = `${entry.speaker}|${entry.text}`;
    if (entry.text && seen.has(key)) continue;
    if (entry.text) seen.add(key);
    transcription.push({
      time: secondsToTimeString(entry.seconds),
      speaker: entry.speaker,
      text: entry.text
    });
  }

  const coverage = transcription.length ? transcription[transcription.length - 1].time : '不明';
  const expected = durationSeconds ? ` / 動画長: ${secondsToTimeString(durationSeconds)}` : '';
  logToConsole('success', `[SUCCESS] 【第1段階完了】高精度文字起こしデータを受信しました（発言数: ${transcription.length} / 最終タイムスタンプ: ${coverage}${expected} / モデル: ${usedModel}）。`);

  // 動画長の8割に届いていなければ、欠落として明示的に警告する
  if (durationSeconds && transcription.length) {
    const lastSeconds = timeStringToSeconds(coverage) || 0;
    if (lastSeconds < durationSeconds * 0.8) {
      logToConsole('error', `[WARNING] 文字起こしが動画の末尾（${secondsToTimeString(durationSeconds)}）に届いていません（${coverage} まで）。再分析すると改善する場合があります。`);
    }
  }

  return transcription;
}

async function evaluateTranscriptWithGemini(transcriptFormatted, apiKey, modelName) {
  logToConsole('info', `[INFO] 【評価＆スコアリング】生成された文字起こしテキストのみに基づいて評価を実行中 (使用モデル: ${modelName})...`);
  logToConsole('cmd', `> curl -X POST "https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=..." \\`);
  logToConsole('cmd', `    -H "Content-Type: application/json" \\`);

  const evaluationPrompt = `あなたは企業の人事コンサルタント、および面接官トレーナーです。
提供された面接の文字起こしテキストのみを詳細に分析し、応募者ではなく【面接官（Interviewer）】のコミュニケーションスキルや質問の質を客観的に評価し、フィードバックを行ってください。
ハルシネーションを防ぐため、必ず提供された文字起こしテキストの具体的な発言や文脈のみに基づいて評価し、存在しない発言をでっち上げないでください。

# 提供された文字起こしテキスト:
${transcriptFormatted}

# 処理手順
1. 【面接官のスコアリング】: 以下の評価項目（1〜5点、5点満点）に基づき面接官を採点し、その点数をつけた明確な理由を、面接官の実際の発言や文脈に即して提示してください。
   - アイスブレイク・傾聴力: 冒頭で緊張をほぐせているか。応募者の発言に対して適切な相槌や共感を示し、話しやすい空気を作れているか。
   - 質問・深掘り力: 的確な問いを立てられているか。表面的な回答で終わらせず、エピソードの本質や行動特性を引き出すための「深掘り（なぜ？等）」ができているか。
   - アトラクト・構造化: 自社の魅力や今後の流れを構造化してわかりやすく説明できているか。また、面接官としての立ち振る舞いや言葉遣いが適切か。
2. 【面接官への定性フィードバック】: 面接官としての総評、優れたアドリブや対応だった点、および次回へ向けた具体的な改善アクションを記述してください。`;

  const evaluationRequestBody = {
    contents: [
      {
        parts: [
          {
            text: evaluationPrompt
          }
        ]
      }
    ],
    generationConfig: {
      temperature: 0.2,
      // v2.7.6: 文字起こしが末尾まで揃うと評価JSONも長くなる。8192 で打ち切られると
      //         JSON が壊れて JSON.parse が失敗し、原因不明のまま全モデルで失敗していた。
      maxOutputTokens: 32768,
      responseMimeType: "application/json",
      responseSchema: {
        type: "OBJECT",
        properties: {
          evaluation: {
            type: "OBJECT",
            properties: {
              icebreak_listening: {
                type: "OBJECT",
                properties: {
                  score: { type: "INTEGER", description: "アイスブレイク・傾聴力のスコア (1-5)" },
                  reason: { type: "STRING", description: "具体的な評価理由" }
                },
                required: ["score", "reason"]
              },
              question_deepening: {
                type: "OBJECT",
                properties: {
                  score: { type: "INTEGER", description: "質問・深掘り力のスコア (1-5)" },
                  reason: { type: "STRING", description: "具体的な評価理由" }
                },
                required: ["score", "reason"]
              },
              attract_structure: {
                type: "OBJECT",
                properties: {
                  score: { type: "INTEGER", description: "アトラクト・構造化のスコア (1-5)" },
                  reason: { type: "STRING", description: "具体的な評価理由" }
                },
                required: ["score", "reason"]
              }
            },
            required: ["icebreak_listening", "question_deepening", "attract_structure"]
          },
          overall_feedback: { type: "STRING", description: "面接官に対する客観的なトレーナー目線の総評" },
          good_points: {
            type: "ARRAY",
            items: { type: "STRING" },
            description: "面接官の良かった点（2〜3件）"
          },
          improvement_points: {
            type: "ARRAY",
            items: { type: "STRING" },
            description: "面接官の改善点（2〜3件）"
          }
        },
        required: ["evaluation", "overall_feedback", "good_points", "improvement_points"]
      }
    }
  };

  const evalModels = [];
  if (modelName) evalModels.push(modelName);
  ['gemini-3.7-flash', 'gemini-3.6-flash', 'gemini-2.5-pro'].forEach(m => {
    if (!evalModels.includes(m)) evalModels.push(m);
  });

  let lastEvalErr = null;

  for (const evalModel of evalModels) {
    try {
      logToConsole('info', `[INFO] 【評価＆スコアリング】生成された文字起こしテキストのみに基づいて評価を実行中 (使用モデル: ${evalModel})...`);
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${evalModel}:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(evaluationRequestBody)
      });

      if (!response.ok) {
        const errText = await response.text();
        console.warn(`Evaluation API call with ${evalModel} failed (${response.status}):`, errText);
        logToConsole('error', `[WARNING] ${evalModel} での評価呼び出し失敗 (${response.status})。次のモデルを試行します...`);
        lastEvalErr = new Error(`API Error (${response.status}): ${errText.substring(0, 200)}`);
        continue;
      }

      const json = await response.json();
      let rawEvalText = "";
      const evalCandidate = json.candidates && json.candidates.length > 0 ? json.candidates[0] : null;
      if (evalCandidate && evalCandidate.content && evalCandidate.content.parts) {
        rawEvalText = evalCandidate.content.parts.map(p => p.text || "").join("\n").trim();
      }

      if (evalCandidate && evalCandidate.finishReason && evalCandidate.finishReason !== 'STOP') {
        logToConsole('error', `[WARNING] ${evalModel} の評価出力が途中で終了しました（finishReason: ${evalCandidate.finishReason}）。次のモデルを試行します...`);
        lastEvalErr = new Error(`評価出力が ${evalCandidate.finishReason} で打ち切られました`);
        continue;
      }

      if (rawEvalText) {
        // Clean JSON markdown blocks if any
        if (rawEvalText.startsWith('```')) {
          const lines = rawEvalText.split('\n');
          if (lines[0].startsWith('```')) lines.shift();
          if (lines[lines.length - 1] === '```') lines.pop();
          rawEvalText = lines.join('\n').trim();
        }
        
        const parsedEval = JSON.parse(rawEvalText);
        logToConsole('success', `[SUCCESS] 【第2段階完了】評価およびスコアリングのJSON結果を受信しました (モデル: ${evalModel})。`);
        return parsedEval;
      }
    } catch (err) {
      console.warn(`Evaluation attempt with ${evalModel} failed:`, err);
      lastEvalErr = err;
    }
  }

  throw new Error(`全Geminiモデルでの評価生成に失敗しました。詳細: ${lastEvalErr ? lastEvalErr.message : '応答JSONが解析できませんでした'}`);
}

let simulationForceProceed = false;

function goToSettingsFromModal() {
  const modal = document.getElementById('simulation-confirm-modal');
  if (modal) {
    modal.classList.remove('active');
    setTimeout(() => {
      modal.style.display = 'none';
    }, 250);
  }
  navigateTo('settings');
}

// 以前ここには「デモ用データで進める」ボタンから呼ばれる
// proceedWithSimulationFromModal があり、simulationForceProceed を立てて
// パイプラインを強行していた。その結果、実際の録画の評価がデモ内容に
// 置き換わって保存される事故が起きたため、経路ごと廃止した。
// 復活させないこと。
function closeSimulationModal() {
  const modal = document.getElementById('simulation-confirm-modal');
  if (modal) {
    modal.classList.remove('active');
    setTimeout(() => {
      modal.style.display = 'none';
    }, 250);
  }
}

function closeFileMissingModal() {
  const modal = document.getElementById('file-missing-confirm-modal');
  if (modal) {
    modal.classList.remove('active');
    setTimeout(() => {
      modal.style.display = 'none';
    }, 250);
  }
}

let pipelineStarting = false;

async function startAgentPipeline() {
  if (pipelineRunning || pipelineStarting) return;

  if (!importedFile && !selectedPresetKey) {
    showToast('⚠️', 'ファイルを選択するか、プリセットを指定してください。');
    return;
  }

  // キーの解決は共有キーの取得を待つことがあるので、その間の二重起動を止める
  pipelineStarting = true;
  let apiKey = '';
  try {
    apiKey = await resolveApiKey();
  } finally {
    pipelineStarting = false;
  }

  // Check if trying to run a custom file without an API key
  if (importedFile && !apiKey && !simulationForceProceed) {
    const modal = document.getElementById('simulation-confirm-modal');
    // 原因の切り分け用。問い合わせのときにこの1行を教えてもらえば見当がつく
    const detailEl = document.getElementById('shared-key-error-detail');
    if (detailEl) detailEl.textContent = `詳細: ${lastSharedKeyError || '不明'}（${APP_VERSION}）`;
    if (modal) {
      modal.style.display = 'flex';
      setTimeout(() => {
        modal.classList.add('active');
      }, 10);
    }
    return;
  }

  // Check if we have an API key, but no local file in memory, and it's a custom/Drive video (not a preset):
  const isPreset = ['sato', 'takahashi', 'ito'].includes(selectedPresetKey || currentAnalysisVideoKey);
  if (apiKey && !importedFile && !isPreset && !simulationForceProceed) {
    const modal = document.getElementById('file-missing-confirm-modal');
    const video = VIDEOS_DATA.find(v => v.key === currentAnalysisVideoKey);
    const fileName = video ? video.name : '動画ファイル';
    
    const nameEl = document.getElementById('file-missing-name');
    const nameEl2 = document.getElementById('file-missing-name-2');
    if (nameEl) nameEl.textContent = fileName;
    if (nameEl2) nameEl2.textContent = fileName;
    
    if (modal) {
      modal.style.display = 'flex';
      setTimeout(() => {
        modal.classList.add('active');
      }, 10);
    }
    return;
  }

  // Reset the force proceed flag for subsequent runs
  simulationForceProceed = false;
  
  pipelineRunning = true;
  pipelineCompleted = false;
  
  if (currentAnalysisVideoKey) {
    const video = VIDEOS_DATA.find(v => v.key === currentAnalysisVideoKey);
    if (video) {
      video.status = 'processing';
      saveStateToLocalStorage();
      renderVideosTable();
    }
  }
  
  const btnRun = document.getElementById('btn-run-pipeline');
  const btnReset = document.getElementById('btn-reset-pipeline');
  const videoSelect = document.getElementById('agent-video-select');
  
  if (btnRun) btnRun.disabled = true;
  if (btnReset) btnReset.disabled = true;
  if (videoSelect) videoSelect.disabled = true;
  
  const pipelineStatus = document.getElementById('pipeline-status');
  if (pipelineStatus) {
    pipelineStatus.textContent = '実行中...';
    pipelineStatus.className = 'status-badge processing';
  }
  
  nodes.forEach(n => {
    const nodeEl = document.getElementById(`node-${n.id}`);
    const statusEl = document.getElementById(`node-${n.id}-status`);
    if (nodeEl) nodeEl.className = 'pipeline-node';
    if (statusEl) {
      statusEl.textContent = '待機中';
      statusEl.className = 'node-status';
    }
    if (n.arrowId) {
      const arrowEl = document.getElementById(n.arrowId);
      if (arrowEl) arrowEl.className = 'pipeline-arrow';
    }
  });
  
  clearConsole();
  logToConsole('system', '[SYSTEM] パイプライン処理を開始します...');
  
  const speedRadio = document.querySelector('input[name="agent-speed"]:checked');
  const isFast = speedRadio ? speedRadio.value === 'fast' : false;
  
  pipelineStepIndex = 1;
  runPipelineStep(apiKey, isFast);
}

async function runPipelineStep(apiKey, isFast) {
  if (!pipelineRunning) return;
  
  const n = nodes.find(x => x.id === pipelineStepIndex);
  if (!n) {
    finishPipeline();
    return;
  }
  
  const nodeEl = document.getElementById(`node-${n.id}`);
  const statusEl = document.getElementById(`node-${n.id}-status`);
  if (nodeEl) nodeEl.classList.add('active');
  if (statusEl) {
    statusEl.textContent = '処理中';
  }
  
  if (pipelineStepIndex > 1) {
    const prevArrow = document.getElementById(`arrow-${pipelineStepIndex - 1}`);
    if (prevArrow) {
      prevArrow.className = 'pipeline-arrow active';
    }
  }
  
  let duration = 1000;
  
  try {
    if (pipelineStepIndex === 1) {
      duration = (importedFile && apiKey) ? 100 : (isFast ? 300 : 1500);
      logToConsole('cmd', '> python drive_trigger.py --folder_id 1AbCdEfGhIjKlMnOpQrStUvWxYz');
      logToConsole('info', '[INFO] Google Drive フォルダのスキャンを開始します...');
      
      const fileName = importedFile ? importedFile.name : (MOCK_FEEDBACKS[selectedPresetKey] ? MOCK_FEEDBACKS[selectedPresetKey].title : "不明なファイル");
      const fileSize = importedFile ? formatBytes(importedFile.size) : (MOCK_FEEDBACKS[selectedPresetKey] && MOCK_FEEDBACKS[selectedPresetKey].subtitle ? MOCK_FEEDBACKS[selectedPresetKey].subtitle.split(' ・ ')[2] : "—");
      
      setTimeout(() => {
        logToConsole('success', `[SUCCESS] 新しいファイルを検出しました: ${fileName} (サイズ: ${fileSize})`);
        logToConsole('info', '[INFO] パイプラインを起動します...');
        advancePipeline(apiKey, isFast);
      }, duration);
      
    } else if (pipelineStepIndex === 2) {
      duration = (importedFile && apiKey) ? 100 : (isFast ? 300 : 2000);
      const srcName = importedFile ? importedFile.name : (MOCK_FEEDBACKS[selectedPresetKey] ? MOCK_FEEDBACKS[selectedPresetKey].title : "不明なファイル");
      const destName = srcName.replace(/\.[^/.]+$/, "") + '.mp3';
      
      logToConsole('cmd', `> ffmpeg -i "${srcName}" -q:a 0 -map a "${destName}" -y`);
      logToConsole('info', `[INFO] 音声抽出処理を開始します: ${srcName} -> ${destName}`);
      
      if (!isFast && !(importedFile && apiKey)) {
        setTimeout(() => logToConsole('system', 'ffmpeg output: size=  4096kB time=00:04:12.15 bitrate= 128.0kbits/s speed=35.1x'), 700);
        setTimeout(() => logToConsole('system', 'ffmpeg output: size= 11264kB time=00:13:45.33 bitrate= 128.0kbits/s speed=38.4x'), 1400);
      }
      
      setTimeout(() => {
        const mp3Size = importedFile ? formatBytes(importedFile.size * 0.09) : formatBytes(25 * 1024 * 1024);
        logToConsole('success', `[SUCCESS] 音声抽出完了: ${destName} (サイズ: ${mp3Size})`);
        advancePipeline(apiKey, isFast);
      }, duration);
      
    } else if (pipelineStepIndex === 3) {
      const srcName = importedFile ? importedFile.name : (MOCK_FEEDBACKS[selectedPresetKey] ? MOCK_FEEDBACKS[selectedPresetKey].title : "不明なファイル");
      const destName = srcName.replace(/\.[^/.]+$/, "") + '.mp3';
      
      if (apiKey && importedFile) {
        try {
          const audioFileToUpload = await extractAudioFromVideoFile(importedFile);
          uploadedFileMeta = await uploadFileToGemini(audioFileToUpload, apiKey);
          uploadedFileMeta = await pollFileStatus(uploadedFileMeta, apiKey);
          advancePipeline(apiKey, isFast);
        } catch (err) {
          handlePipelineError(err.message);
        }
      } else {
        duration = isFast ? 600 : 3500;
        logToConsole('cmd', `> python upload_to_gemini.py --file "${destName}"`);
        logToConsole('info', `[INFO] Gemini Files APIへのアップロードを開始します...`);
        
        if (!isFast) {
          setTimeout(() => logToConsole('system', 'upload: [===         ] 25% completed'), 600);
          setTimeout(() => logToConsole('system', 'upload: [======      ] 50% completed'), 1200);
          setTimeout(() => logToConsole('system', 'upload: [=========   ] 75% completed'), 1800);
          setTimeout(() => logToConsole('system', 'upload: [============] 100% completed'), 2400);
        }
        
        setTimeout(() => {
          logToConsole('success', `[SUCCESS] アップロード完了。URI: https://generativelanguage.googleapis.com/v1beta/files/file-${Math.random().toString(36).substring(2, 10)}`);
          logToConsole('info', `[INFO] Gemini Files APIでのファイル処理状態を確認しています...`);
          setTimeout(() => {
            logToConsole('system', `[SYSTEM] State: PROCESSING`);
            setTimeout(() => {
              logToConsole('system', `[SYSTEM] State: ACTIVE`);
              logToConsole('success', `[SUCCESS] ファイルがアクティブになりました。`);
              advancePipeline(apiKey, isFast);
            }, isFast ? 100 : 800);
          }, isFast ? 100 : 800);
        }, duration);
      }
      
    } else if (pipelineStepIndex === 4) {
      // Node 4: Gemini Transcriber (文字起こし)
      if (apiKey && importedFile && uploadedFileMeta) {
        try {
          const modelSelect = document.getElementById('settings-model-select');
          const modelName = modelSelect ? modelSelect.value : 'gemini-3.7-flash';
          // v2.7.7: 実尺を取って区間分割の基準にする（取れなければ分割なしにフォールバック）
          const mediaDuration = await getMediaDurationSeconds(importedFile);
          if (mediaDuration) {
            logToConsole('info', `[INFO] 動画の長さを検出しました: ${secondsToTimeString(mediaDuration)}`);
          }
          const apiResult = await transcribeInterviewWithGemini(uploadedFileMeta.uri, uploadedFileMeta.mimeType, apiKey, modelName, mediaDuration);
          currentTranscription = apiResult;
          advancePipeline(apiKey, isFast);
        } catch (err) {
          handlePipelineError(err.message);
        }
      } else {
        duration = isFast ? 800 : 4000;
        logToConsole('cmd', `> python transcribe_interview.py --file_uri https://generativelanguage.googleapis.com/v1beta/files/file-example`);
        if (!apiKey) {
          logToConsole('error', `⚠️ [WARNING] Gemini APIキーが設定されていないため、実際の音声解析はスキップし、シミュレーション用のモックデータを使用します。`);
        } else if (!importedFile) {
          logToConsole('error', `⚠️ [WARNING] 音声ファイルの実体（ファイルオブジェクト）がメモリ内に存在しないため、実際の音声解析はスキップし、シミュレーション用のモックデータを使用します。（リロード等でメモリから消えた場合は、コントロールパネルからファイルを選択し直してください）`);
        } else {
          logToConsole('error', `⚠️ [WARNING] 音声ファイルのアップロード情報が存在しないため、実際の音声解析はスキップし、シミュレーション用のモックデータを使用します。`);
        }
        logToConsole('info', `[INFO] 【文字起こし処理中】Gemini 2.5 Flashを呼び出しています...`);
        logToConsole('system', `[SYSTEM] 音声データから話者分離（面接官・応募者）およびタイムスタンプ生成中...`);
        
        if (!isFast) {
          setTimeout(() => logToConsole('system', '[SYSTEM] LLM分析実行中 (0.5秒経過)...'), 800);
          setTimeout(() => logToConsole('system', '[SYSTEM] 音声の特徴量から高精度に書き起こしテキストを抽出中...'), 1600);
        }
        
        setTimeout(() => {
          logToConsole('success', `[SUCCESS] ハルシネーション防止用の高精度文字起こしを生成しました。`);
          
          let name = 'カスタム';
          if (importedFile) {
            name = extractCandidateName(importedFile.name);
          } else if (selectedPresetKey) {
            name = selectedPresetKey === 'sato' ? '佐藤' : selectedPresetKey === 'takahashi' ? '高橋' : '伊藤';
          }
          
          let templateKey = 'tanaka';
          if (selectedPresetKey && MOCK_FEEDBACKS[selectedPresetKey]) {
            templateKey = selectedPresetKey;
          } else {
            const templateKeys = ['tanaka', 'suzuki', 'yamada', 'sato', 'takahashi', 'ito'];
            templateKey = templateKeys[Math.floor(Math.random() * templateKeys.length)];
          }
          
          const rawTemplate = MOCK_FEEDBACKS[templateKey];
          const oldName = templateKey === 'tanaka' ? '田中' :
                          templateKey === 'suzuki' ? '鈴木' :
                          templateKey === 'yamada' ? '山田' :
                          templateKey === 'sato' ? '佐藤' :
                          templateKey === 'takahashi' ? '高橋' : '伊藤';
          
          const oldTranscription = rawTemplate.transcription || [];
          const mappedTranscription = oldTranscription.map(t => {
            return {
              time: t.time,
              speaker: t.speaker.replaceAll(oldName, name),
              text: t.text.replaceAll(oldName, name)
            };
          });
          
          currentTranscription = mappedTranscription;
          advancePipeline(apiKey, isFast);
        }, duration);
      }
      
    } else if (pipelineStepIndex === 5) {
      // Node 5: Gemini Evaluator (評価スコアリング)
      if (apiKey && importedFile && uploadedFileMeta && currentTranscription) {
        try {
          const modelSelect = document.getElementById('settings-model-select');
          const modelName = modelSelect ? modelSelect.value : 'gemini-3.7-flash';
          const transcriptFormatted = currentTranscription.map(t => `[${t.time}] ${t.speaker}: ${t.text}`).join('\n');
          const apiResult = await evaluateTranscriptWithGemini(transcriptFormatted, apiKey, modelName);
          
          const evalData = apiResult.evaluation;
          const scores = {
            icebreak_listening: evalData.icebreak_listening.score,
            question_deepening: evalData.question_deepening.score,
            attract_structure: evalData.attract_structure.score
          };
          const details = {
            icebreak_listening: { score: evalData.icebreak_listening.score, comment: evalData.icebreak_listening.reason, timestamps: [] },
            question_deepening: { score: evalData.question_deepening.score, comment: evalData.question_deepening.reason, timestamps: [] },
            attract_structure: { score: evalData.attract_structure.score, comment: evalData.attract_structure.reason, timestamps: [] }
          };
          const totalScore = scores.icebreak_listening + scores.question_deepening + scores.attract_structure;
          
          parsedResult = {
            title: importedFile.name,
            subtitle: `${new Date().toLocaleDateString('ja-JP')} ${new Date().toLocaleTimeString('ja-JP', {hour: '2-digit', minute:'2-digit'})} ・ 30分 ・ ${formatBytes(importedFile.size)}`,
            total: totalScore,
            scores: scores,
            details: details,
            strengths: apiResult.good_points,
            improvements: apiResult.improvement_points,
            overall: apiResult.overall_feedback,
            transcription: currentTranscription,
            diff: 'NEW',
            isMock: false
          };
          
          advancePipeline(apiKey, isFast);
        } catch (err) {
          handlePipelineError(err.message);
        }
      } else {
        duration = isFast ? 800 : 4000;
        logToConsole('cmd', `> python evaluate_transcript.py --transcript_file transcription.txt`);
        if (!apiKey) {
          logToConsole('error', `⚠️ [WARNING] Gemini APIキーが設定されていないため、実際の音声評価はスキップし、シミュレーション用のモックデータを使用します。`);
        } else if (!importedFile) {
          logToConsole('error', `⚠️ [WARNING] 音声ファイルの実体（ファイルオブジェクト）がメモリ内に存在しないため、実際の音声評価はスキップし、シミュレーション用のモックデータを使用します。（リロード等でメモリから消えた場合は、コントロールパネルからファイルを選択し直してください）`);
        } else {
          logToConsole('error', `⚠️ [WARNING] 音声ファイルのアップロード情報が存在しないため、実際の音声評価はスキップし、シミュレーション用のモックデータを使用します。`);
        }
        logToConsole('info', `[INFO] 【評価スコアリング処理中】生成された書き起こしテキストのみに基づいて客観評価を実行中...`);
        logToConsole('system', `[SYSTEM] 3大評価項目（アイスブレイク・傾聴力、質問・深掘り力、アトラクト・構造化）の採点・定性フィードバック作成中...`);
        
        setTimeout(() => {
          logToConsole('success', `[SUCCESS] 評価およびスコアリングのJSON結果を受信しました。`);
          
          let name = 'カスタム';
          if (importedFile) {
            name = extractCandidateName(importedFile.name);
          } else if (selectedPresetKey) {
            name = selectedPresetKey === 'sato' ? '佐藤' : selectedPresetKey === 'takahashi' ? '高橋' : '伊藤';
          }
          
          let templateKey = 'tanaka';
          if (selectedPresetKey && MOCK_FEEDBACKS[selectedPresetKey]) {
            templateKey = selectedPresetKey;
          } else {
            const templateKeys = ['tanaka', 'suzuki', 'yamada', 'sato', 'takahashi', 'ito'];
            templateKey = templateKeys[Math.floor(Math.random() * templateKeys.length)];
          }
          
          const rawTemplate = MOCK_FEEDBACKS[templateKey];
          const oldName = templateKey === 'tanaka' ? '田中' :
                          templateKey === 'suzuki' ? '鈴木' :
                          templateKey === 'yamada' ? '山田' :
                          templateKey === 'sato' ? '佐藤' :
                          templateKey === 'takahashi' ? '高橋' : '伊藤';
          
          parsedResult = replaceNameInObject(rawTemplate, oldName, name);
          parsedResult.transcription = currentTranscription;
          parsedResult.isMock = true;
          
          if (importedFile) {
            parsedResult.title = importedFile.name;
            parsedResult.subtitle = `${new Date().toLocaleDateString('ja-JP')} ${new Date().toLocaleTimeString('ja-JP', {hour: '2-digit', minute:'2-digit'})} ・ 30分 ・ ${formatBytes(importedFile.size)}`;
            parsedResult.diff = 'NEW';
          }
          
          advancePipeline(apiKey, isFast);
        }, duration);
      }
      
    } else if (pipelineStepIndex === 6) {
      // Node 6: Data Transformer (データ変換)
      // v2.7.0: 実APIキー処理時は演出タイマー完全撤廃（即時実行）
      const isRealApi = !!(apiKey && importedFile);
      duration = isRealApi ? 0 : (isFast ? 400 : 1500);
      logToConsole('cmd', `> python data_transformer.py --input raw_evaluation.json`);
      logToConsole('info', `[INFO] 評価データの整形・集計処理を開始します...`);
      
      setTimeout(() => {
        const total = parsedResult.total;
        const gradeInfo = getGradeFromScore(total);
        parsedResult.grade = gradeInfo.grade;
        parsedResult.gradeLabel = gradeInfo.label;
        
        logToConsole('system', `[SYSTEM] 合計スコア: ${total}/15, 判定: ${parsedResult.grade} (${parsedResult.gradeLabel})`);
        logToConsole('success', `[SUCCESS] データの変換・構造化が完了しました。`);
        advancePipeline(apiKey, isFast);
      }, duration);
      
    } else if (pipelineStepIndex === 7) {
      // Node 7: Output Connector (出力)
      // v2.7.0: 実APIキー処理時は演出タイマー完全撤廃（即時実行）
      const isRealApi = !!(apiKey && importedFile);
      const fileName = parsedResult.title.replace(/\.[^/.]+$/, "");
      
      logToConsole('cmd', `> python output_connector.py --sheets_data formatted_row.json --drive_text transcription.txt`);
      logToConsole('info', `[INFO] 各外部連携コネクタへの送信処理を開始します...`);
      
      if (isRealApi) {
        // 実API処理時: 全ログを即時出力して即座に完了
        logToConsole('success', `[SUCCESS] Google Sheetsへ1行追加完了。`);
        logToConsole('success', `[SUCCESS] ファイル「${fileName}_文字起こし.txt」の書き込み完了。`);
        logToConsole('success', `[SUCCESS] Slack通知の送信完了。`);
        advancePipeline(apiKey, isFast);
      } else {
        // シミュレーション時: 演出タイマーあり
        duration = isFast ? 500 : 2500;
        logToConsole('info', `[INFO] Google Sheets API: 行データを「評価履歴」シートに追加中...`);
        
        setTimeout(() => {
          logToConsole('success', `[SUCCESS] Google Sheetsへ1行追加完了。`);
          logToConsole('info', `[INFO] Google Drive API: フォルダID「02_文字起こし・詳細レポート出力」に保存中...`);
          
          setTimeout(() => {
            logToConsole('success', `[SUCCESS] ファイル「${fileName}_文字起こし.txt」の書き込み完了。`);
            logToConsole('info', `[INFO] Slack Webhook: 通知チャンネル「#hr-interview-notifications」へメッセージ送信中...`);
            
            setTimeout(() => {
              logToConsole('success', `[SUCCESS] Slack通知の送信完了。`);
              advancePipeline(apiKey, isFast);
            }, isFast ? 200 : 800);
          }, isFast ? 200 : 800);
        }, isFast ? 200 : 900);
      }
    }
  } catch (err) {
    handlePipelineError(err.message);
  }
}

function advancePipeline(apiKey, isFast) {
  const n = nodes.find(x => x.id === pipelineStepIndex);
  if (n) {
    const nodeEl = document.getElementById(`node-${n.id}`);
    const statusEl = document.getElementById(`node-${n.id}-status`);
    if (nodeEl) {
      nodeEl.className = 'pipeline-node done';
    }
    if (statusEl) {
      statusEl.textContent = '完了';
    }
    if (n.arrowId) {
      const arrowEl = document.getElementById(n.arrowId);
      if (arrowEl) arrowEl.className = 'pipeline-arrow done';
    }
  }
  
  pipelineStepIndex++;
  runPipelineStep(apiKey, isFast);
}

// 失敗理由を、画面を見ている人が次に何をすればよいか分かる言葉にする。
// 2026-11-05、前払いクレジット切れ（HTTP 402）が「処理中にエラーが発生しました」としか出ず、
// 全録画で失敗しているのに、特定の面接官や録画の問題に見えていた。
function explainPipelineError(msg) {
  const text = String(msg || '');
  if (/prepayment credits|"code":\s*402|\(402\)/i.test(text)) {
    return 'Gemini API の前払いクレジットが切れています。録画の問題ではありません。管理者が AI Studio でチャージすると分析できるようになります。';
  }
  if (/"code":\s*429|\(429\)|RESOURCE_EXHAUSTED/i.test(text)) {
    return 'Gemini API の利用上限に達しています。録画の問題ではありません。しばらく待ってから再実行してください。';
  }
  return `分析に失敗しました: ${text.substring(0, 120)}`;
}

function handlePipelineError(msg) {
  pipelineRunning = false;
  pipelineCompleted = false;
  
  if (currentAnalysisVideoKey) {
    const video = VIDEOS_DATA.find(v => v.key === currentAnalysisVideoKey);
    if (video) {
      video.status = 'pending';
      saveStateToLocalStorage();
      renderVideosTable();
    }
  }
  
  logToConsole('error', `[ERROR] パイプラインの実行中にエラーが発生しました: ${msg}`);
  
  const n = nodes.find(x => x.id === pipelineStepIndex);
  if (n) {
    const nodeEl = document.getElementById(`node-${n.id}`);
    const statusEl = document.getElementById(`node-${n.id}-status`);
    if (nodeEl) nodeEl.className = 'pipeline-node error';
    if (statusEl) {
      statusEl.textContent = 'エラー';
      statusEl.className = 'node-status error';
    }
  }
  
  const pipelineStatus = document.getElementById('pipeline-status');
  if (pipelineStatus) {
    pipelineStatus.textContent = 'エラー終了';
    pipelineStatus.className = 'status-badge error';
  }
  
  const btnRun = document.getElementById('btn-run-pipeline');
  const btnReset = document.getElementById('btn-reset-pipeline');
  const videoSelect = document.getElementById('agent-video-select');
  
  if (btnRun) btnRun.disabled = false;
  if (btnReset) btnReset.disabled = false;
  if (videoSelect) videoSelect.disabled = false;
  
  showToast('❌', explainPipelineError(msg), 15000);
}

function finishPipeline() {
  pipelineRunning = false;
  pipelineCompleted = true;
  
  const pipelineStatus = document.getElementById('pipeline-status');
  if (pipelineStatus) {
    pipelineStatus.textContent = '処理完了';
    pipelineStatus.className = 'status-badge done';
  }
  
  const btnRun = document.getElementById('btn-run-pipeline');
  const btnReset = document.getElementById('btn-reset-pipeline');
  const videoSelect = document.getElementById('agent-video-select');
  
  if (btnRun) btnRun.disabled = true;
  if (btnReset) btnReset.disabled = false;
  if (videoSelect) videoSelect.disabled = false;
  
  logToConsole('success', `[SUCCESS] 全てのノードの実行が正常に完了しました！成果物が生成されました。`);
  showToast('✅', `${parsedResult.title} の評価・格納が完了しました！`);
  
  // Resolve candidate key: use the tracked currentAnalysisVideoKey which was set
  // before the pipeline started and is always reliable. The old logic of searching
  // for status === 'pending' was broken because startAgentPipeline already sets
  // the video to 'processing', causing the lookup to fail and generating a
  // duplicate key with 'custom_' + Date.now().
  let candidateKey = '';
  if (currentAnalysisVideoKey) {
    candidateKey = currentAnalysisVideoKey;
  } else if (importedFile) {
    const existingVideo = VIDEOS_DATA.find(v => v.name === importedFile.name);
    if (existingVideo) {
      candidateKey = existingVideo.key;
    } else {
      candidateKey = 'custom_' + Date.now();
    }
  } else if (selectedPresetKey) {
    candidateKey = selectedPresetKey;
  } else {
    candidateKey = 'custom_' + Date.now();
  }

  // デモ（モック）結果を、実際にアップロードされた録画の評価として保存しない。
  // 経路がひとつでも漏れると、面接官の実データがデモ内容に置き換わってしまう。
  // 画面上のプレビューだけ出して、保存はせず録画を未分析に戻す。
  if (parsedResult && parsedResult.isMock === true && !PRESET_DEMO_KEYS.includes(candidateKey)) {
    logToConsole('error', '[WARNING] デモ用の模擬データが生成されたため、この録画の評価としては保存しませんでした。実際のファイルを選び直して再分析してください。');
    showToast('⚠️', 'デモ用の模擬結果のため保存しませんでした。ファイルを選び直して再分析してください。');
    const target = VIDEOS_DATA.find(v => v.key === candidateKey);
    if (target && target.status === 'processing') {
      target.status = 'pending';
      saveStateToLocalStorage();
      renderVideosTable();
    }
    if (pipelineStatus) {
      pipelineStatus.textContent = '未保存（デモ結果）';
      pipelineStatus.className = 'status-badge pending';
    }
    updatePreviewsWithResults(candidateKey);
    return;
  }

  updatePreviewsWithResults(candidateKey);
  integrateResultsIntoApp(candidateKey);
}

function updatePreviewsWithResults(candidateKey) {
  const body = document.getElementById('preview-sheets-body');
  if (body) {
    const row = document.createElement('tr');
    row.style.animation = 'fadeIn 0.5s ease';
    
    const formattedDate = new Date().toISOString().replace('T', ' ').substring(0, 19);
    const shortStrengths = parsedResult.strengths.join(', ').substring(0, 20) + '...';
    const shortImprovements = parsedResult.improvements.join(', ').substring(0, 20) + '...';
    const shortOverall = parsedResult.overall.substring(0, 25) + '...';
    
    const groupInput = document.getElementById('agent-group-input');
    const groupName = groupInput ? (groupInput.value.trim() || 'その他') : 'その他';
    
    row.innerHTML = `
      <td>${formattedDate}</td>
      <td><strong>${parsedResult.title.replace('.mp4', '').replace('.mp3', '')}</strong></td>
      <td>${groupName}</td>
      <td>${parsedResult.scores.icebreak_listening}</td>
      <td>${parsedResult.scores.question_deepening}</td>
      <td>${parsedResult.scores.attract_structure}</td>
      <td>${shortStrengths}</td>
      <td>${shortImprovements}</td>
      <td>${shortOverall}</td>
    `;
    
    body.insertBefore(row, body.firstChild);
  }
  
  const driveFiles = document.getElementById('preview-drive-files');
  if (driveFiles) {
    const fileItem = document.createElement('div');
    fileItem.className = 'drive-file-item';
    fileItem.style.animation = 'fadeIn 0.5s ease';
    
    // モック結果は保存対象にしない（finishPipeline のガードと対で効かせる）
    if (!(parsedResult.isMock === true && !PRESET_DEMO_KEYS.includes(candidateKey))) {
      MOCK_FEEDBACKS[candidateKey] = parsedResult;
    }

    const baseTitle = parsedResult.title.replace('.mp4', '').replace('.mp3', '');
    fileItem.innerHTML = `
      <span class="file-icon">📄</span>
      <span class="file-name">${baseTitle}_文字起こし.txt</span>
      <button class="btn btn-sm btn-secondary" onclick="viewDriveFileMock('${candidateKey}')">表示</button>
    `;
    
    driveFiles.insertBefore(fileItem, driveFiles.firstChild);
  }
  
  const slackList = document.getElementById('slack-messages-list');
  if (slackList) {
    const slackMsg = document.createElement('div');
    slackMsg.className = 'slack-message';
    slackMsg.style.animation = 'fadeIn 0.5s ease';
    
    const formattedTime = new Date().toLocaleDateString('ja-JP') + ' ' + new Date().toLocaleTimeString('ja-JP', {hour: '2-digit', minute:'2-digit'});
    const baseTitle = parsedResult.title.replace('.mp4', '').replace('.mp3', '');
    slackMsg.innerHTML = `
      <div class="slack-avatar">🤖</div>
      <div class="slack-content">
        <div class="slack-user">Interview AI Agent <span class="slack-time">${formattedTime}</span></div>
        <div class="slack-text">【面接官評価完了】<strong>${baseTitle}</strong> の評価・格納が完了しました。スプレッドシートおよびDriveをご確認ください。</div>
      </div>
    `;
    
    slackList.insertBefore(slackMsg, slackList.firstChild);
  }
}

function integrateResultsIntoApp(candidateKey) {
  // 再分析・リセットより後の結果かどうかの判定に使う（reconcileLocalWithCloud 参照）
  if (parsedResult && parsedResult.isMock !== true) {
    parsedResult.analyzedAt = new Date().toISOString();
  }
const baseTitle = parsedResult.title.replace('.mp4', '').replace('.mp3', '');
  
  const modelSelect = document.getElementById('settings-model-select');
  // デモ結果に使用モデルを書くと、一覧で本物の分析と見分けがつかなくなる
  const modelName = (parsedResult && parsedResult.isMock === true)
    ? ''
    : (modelSelect ? modelSelect.value : 'gemini-3.7-flash');
  
  const existingVideo = VIDEOS_DATA.find(v => v.key === candidateKey);
  const groupName = existingVideo ? (existingVideo.group || 'その他') : 'その他';
  if (existingVideo) {
    existingVideo.status = 'done';
    existingVideo.grade = parsedResult.grade;
    existingVideo.score = parsedResult.total;
    existingVideo.isNew = false;
    existingVideo.hidden = false;
    existingVideo.group = groupName;
    existingVideo.model = modelName;
    
    MOCK_FEEDBACKS[candidateKey] = parsedResult;
  } else {
    MOCK_FEEDBACKS[candidateKey] = parsedResult;
    
    const newVideo = {
      key: candidateKey,
      name: parsedResult.title,
      date: new Date().toLocaleDateString('ja-JP'),
      duration: parsedResult.subtitle.includes('分') ? parsedResult.subtitle.split(' ・ ')[1] : '30分',
      size: parsedResult.subtitle.includes('MB') ? parsedResult.subtitle.split(' ・ ')[2] : '150 MB',
      status: 'done',
      grade: parsedResult.grade,
      score: parsedResult.total,
      isNew: false,
      hidden: false,
      group: groupName,
      model: modelName
    };
    VIDEOS_DATA.unshift(newVideo);
  }
  
  updateGroupDropdowns();
  renderVideosTable();
  updateDashboardMetrics();
  
  const historyItem = HISTORY_DATA.find(h => h.key === candidateKey);
  if (historyItem) {
    historyItem.score = parsedResult.total;
    historyItem.grade = parsedResult.grade;
    historyItem.group = groupName;
  } else {
    HISTORY_DATA.unshift({
      key: candidateKey,
      date: new Date().toLocaleDateString('ja-JP'),
      name: extractCandidateName(parsedResult.title) + '面接官',
      score: parsedResult.total,
      grade: parsedResult.grade,
      group: groupName
    });
  }
  
  renderHistoryList();
  
  if (trendChartInstance) {
    trendChartInstance.data.labels = HISTORY_DATA.map(h => h.date.slice(5) || h.date).reverse();
    trendChartInstance.data.datasets[0].data = HISTORY_DATA.map(h => h.score).reverse();
    trendChartInstance.update();
  }
  if (historyChartInstance) {
    historyChartInstance.data.labels = HISTORY_DATA.map(h => h.name).reverse();
    historyChartInstance.data.datasets[0].data = HISTORY_DATA.map(h => h.score).reverse();
    historyChartInstance.data.datasets[0].backgroundColor = HISTORY_DATA.map(h => {
      const colors = { A:'rgba(52,211,153,0.6)', B:'rgba(59,130,246,0.6)', C:'rgba(245,158,11,0.6)', D:'rgba(239,68,68,0.6)' };
      return colors[h.grade];
    }).reverse();
    historyChartInstance.update();
  }
  if (gradeDistChartInstance) {
    const counts = { A: 0, B: 0, C: 0, D: 0 };
    HISTORY_DATA.forEach(h => {
      if (counts[h.grade] !== undefined) counts[h.grade]++;
    });
    gradeDistChartInstance.data.datasets[0].data = [counts.A, counts.B, counts.C, counts.D];
    gradeDistChartInstance.update();
  }
  
  saveStateToLocalStorage();
}

function resetAgentPipeline() {
  if (pipelineRunning) return;
  
  importedFile = null;
  selectedPresetKey = null;
  currentAnalysisVideoKey = '';
  uploadedFileMeta = null;
  parsedResult = null;
  pipelineCompleted = false;
  
  const fileInput = document.getElementById('agent-file-input');
  const videoSelect = document.getElementById('agent-video-select');
  const fileInfo = document.getElementById('imported-file-info');
  const dropzone = document.getElementById('import-dropzone');
  const btnRun = document.getElementById('btn-run-pipeline');
  const btnReset = document.getElementById('btn-reset-pipeline');
  
  if (fileInput) fileInput.value = "";
  if (videoSelect) videoSelect.value = "";
  if (fileInfo) fileInfo.style.display = 'none';
  if (dropzone) dropzone.style.display = 'block';
  
  const groupInput = document.getElementById('agent-group-input');
  if (groupInput) groupInput.value = "";
  
  if (btnRun) btnRun.disabled = true;
  if (btnReset) btnReset.disabled = true;
  if (videoSelect) videoSelect.disabled = false;
  
  const pipelineStatus = document.getElementById('pipeline-status');
  if (pipelineStatus) {
    pipelineStatus.textContent = '待機中';
    pipelineStatus.className = 'status-badge pending';
  }
  const targetEl = document.getElementById('active-analysis-target');
  if (targetEl) {
    targetEl.textContent = '分析対象: 未選択';
  }
  
  nodes.forEach(n => {
    const nodeEl = document.getElementById(`node-${n.id}`);
    const statusEl = document.getElementById(`node-${n.id}-status`);
    if (nodeEl) nodeEl.className = 'pipeline-node';
    if (statusEl) {
      statusEl.textContent = '待機中';
      statusEl.className = 'node-status';
    }
    if (n.arrowId) {
      const arrowEl = document.getElementById(n.arrowId);
      if (arrowEl) arrowEl.className = 'pipeline-arrow';
    }
  });
  
  clearConsole();
  logToConsole('system', '[SYSTEM] パイプラインがリセットされました。実行ファイルを選択またはインポートしてください。');
}

function viewDriveFileMock(key) {
  let filename = '';
  let transcriptionText = '';
  
  const fb = MOCK_FEEDBACKS[key];
  if (fb) {
    filename = fb.title.replace('.mp4', '').replace('.mp3', '') + '_文字起こし.txt';
    transcriptionText = Array.isArray(fb.transcription) 
      ? fb.transcription.map(t => `[${t.time}] ${t.speaker}: ${t.text}`).join('\n')
      : fb.transcription || '文字起こしデータはありません。';
  } else {
    showToast('⚠️', 'ファイルが見つかりません');
    return;
  }

  let modalOverlay = document.getElementById('drive-file-modal');
  if (!modalOverlay) {
    modalOverlay = document.createElement('div');
    modalOverlay.id = 'drive-file-modal';
    modalOverlay.className = 'modal-overlay';
    document.body.appendChild(modalOverlay);
  }

  modalOverlay.innerHTML = `
    <div class="modal" style="max-width: 700px; width: 90%;">
      <div class="flex-between mb-16" style="border-bottom: 1px solid var(--border); padding-bottom: 12px;">
        <h3 class="modal-title" style="margin: 0; font-size: 16px; color: var(--accent-cyan);">📁 ${filename}</h3>
        <button class="btn-icon" id="close-modal-btn">✕</button>
      </div>
      <div style="background: #05070f; border: 1px solid var(--border); border-radius: 8px; padding: 16px; max-height: 450px; overflow-y: auto;">
        <pre style="font-family: 'Courier New', Courier, monospace, 'Noto Sans JP'; font-size: 13px; line-height: 1.6; color: var(--text-primary); white-space: pre-wrap; margin: 0;">${transcriptionText}</pre>
      </div>
      <div class="flex mt-20" style="justify-content: flex-end;">
        <button class="btn btn-secondary" id="close-modal-btn-bottom">閉じる</button>
      </div>
    </div>
  `;

  modalOverlay.style.display = 'flex';
  setTimeout(() => {
    modalOverlay.classList.add('active');
  }, 10);

  const closeModal = () => {
    modalOverlay.classList.remove('active');
    setTimeout(() => {
      modalOverlay.style.display = 'none';
    }, 250);
  };

  document.getElementById('close-modal-btn').addEventListener('click', closeModal);
  document.getElementById('close-modal-btn-bottom').addEventListener('click', closeModal);
  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
  });
}

// ===== Update Group Dropdowns =====
function updateGroupDropdowns() {
  const dashboardSelect = document.getElementById('dashboardGroupSelect');
  const filterSelect = document.getElementById('videoTableGroupFilter');
  const historySelect = document.getElementById('historyInterviewerFilter');
  if (!dashboardSelect && !filterSelect && !historySelect) return;

  const dashboardVal = dashboardSelect ? dashboardSelect.value : 'all';
  const filterVal = filterSelect ? filterSelect.value : 'all';
  const historyVal = historySelect ? historySelect.value : 'all';

  const groupsSet = new Set();
  VIDEOS_DATA.forEach(v => {
    if (v.group && !v.hidden) groupsSet.add(v.group);
  });

  const uniqueGroups = Array.from(groupsSet).filter(g => g && g.trim() !== '');

  if (dashboardSelect) {
    dashboardSelect.innerHTML = `<option value="all">すべての面接官</option>` + 
      uniqueGroups.map(g => `<option value="${g}">${g}</option>`).join('');
    if (uniqueGroups.includes(dashboardVal) || dashboardVal === 'all') {
      dashboardSelect.value = dashboardVal;
    } else {
      dashboardSelect.value = 'all';
    }
  }

  if (filterSelect) {
    filterSelect.innerHTML = `<option value="all">すべての面接官</option>` + 
      uniqueGroups.map(g => `<option value="${g}">${g}</option>`).join('');
    if (uniqueGroups.includes(filterVal) || filterVal === 'all') {
      filterSelect.value = filterVal;
    } else {
      filterSelect.value = 'all';
    }
  }

  if (historySelect) {
    historySelect.innerHTML = `<option value="all">すべての面接官</option>` + 
      uniqueGroups.map(g => `<option value="${g}">${g}</option>`).join('');
    if (uniqueGroups.includes(historyVal) || historyVal === 'all') {
      historySelect.value = historyVal;
    } else {
      historySelect.value = 'all';
    }
  }
}

function renderVideosTable() {
  const tbody = document.getElementById('videoTableBody');
  if (!tbody) return;
  
  const filterSelect = document.getElementById('videoTableGroupFilter');
  const activeFilter = filterSelect ? filterSelect.value : 'all';
  
  const filteredVideos = sortVideosNewestFirst(VIDEOS_DATA.filter(v => {
    if (v.hidden) return false;
    return activeFilter === 'all' || v.group === activeFilter;
  }));
  
  if (filteredVideos.length === 0) {
    tbody.innerHTML = `<tr><td colspan="9" style="text-align: center; color: var(--text-muted); padding: 30px;">該当する動画はありません</td></tr>`;
    return;
  }
  
  tbody.innerHTML = filteredVideos.map(v => {
    let deleteBtn = `<button class="btn btn-sm" style="background:transparent; border:none; padding:4px 8px; color:var(--accent-red); cursor:pointer; font-size:14px; margin-left:8px;" onclick="deleteVideo('${v.key}')" title="削除">🗑️</button>`;
    
    const rowFeedback = MOCK_FEEDBACKS[v.key];
    const isMockRow = !!(rowFeedback && rowFeedback.isMock === true) && !PRESET_DEMO_KEYS.includes(v.key);

    // 「種別」列。ステータス（進行状況）とは別に、中身が実際の音声解析なのか
    // デモ用の模擬データなのかを必ず1行ごとに示す。ここが空白だと、過去に起きた
    // 「デモ結果が実データとして紛れ込む」事故に誰も気付けない。
    let kindBadge = `<span style="color:var(--text-muted)">—</span>`;
    if (PRESET_DEMO_KEYS.includes(v.key)) {
      kindBadge = `<span class="status-badge pending" title="最初から入っているデモ用のサンプル録画です">🧪 デモ用</span>`;
    } else if (v.status === 'done') {
      if (isMockRow) {
        kindBadge = `<span class="status-badge pending" style="background:rgba(239,68,68,0.15);color:var(--accent-red);border-color:rgba(239,68,68,0.4);" title="実際の音声は解析されていません。デモ用の模擬データが評価として保存されています">⚠️ デモ結果</span>`;
      } else if (rowFeedback) {
        const modelNote = v.model ? `<div class="file-meta" style="margin-top:4px;">${v.model}</div>` : '';
        kindBadge = `<span class="status-badge done" title="実際の音声をAIが解析した結果です">✅ 実分析</span>${modelNote}`;
      } else {
        kindBadge = `<span class="status-badge pending" title="評価データがまだ手元にありません。クラウド同期中の可能性があります">❔ 未取得</span>`;
      }
    }

    if (v.status === 'done') {
      statusBadge = `<span class="status-badge done">✓ 分析済み</span>`;
      scoreBadge = `<span class="grade-badge ${v.grade}">${v.grade}</span>`;
      actionBtn = `<button class="btn btn-sm btn-secondary" onclick="showFeedbackPage('${v.key}')">詳細</button>` +
                  `<button class="btn btn-sm btn-primary" style="margin-left:8px;" onclick="reanalyzeVideo('${v.key}')">再分析</button>` +
                  deleteBtn;
    } else if (v.status === 'processing') {
      statusBadge = `<span class="status-badge processing">⟳ 分析中...</span>`;
      scoreBadge = `—`;
      actionBtn = `<button class="btn btn-sm btn-primary" disabled>🤖 分析</button>` +
                  `<button class="btn btn-sm btn-secondary" style="margin-left:8px;" onclick="resetVideoStatusToPending('${v.key}')" title="分析ステータスをリセットして未分析に戻します">中止</button>` +
                  deleteBtn;
    } else {
      statusBadge = `<span class="status-badge pending">● 未分析</span>`;
      scoreBadge = `—`;
      actionBtn = `<button class="btn btn-sm btn-primary" onclick="simulateAnalyzeSingle(this)">🤖 分析</button>` + deleteBtn;
    }
    
    const isNewMarkup = v.isNew ? `<strong style="color:var(--accent-cyan)">NEW</strong>` : `Google Drive • 自動検出`;
    
    return `
      <tr data-key="${v.key}">
        <td>
          <div class="file-name">${v.name}</div>
          <div class="file-meta">${isNewMarkup}</div>
        </td>
        <td>
          <input type="text" value="${v.group || ''}" onchange="changeVideoGroup('${v.key}', this.value)" placeholder="面接官名を入力..." style="padding: 6px 12px; border-radius: 6px; border: 1px solid var(--border); background: var(--bg-primary); color: var(--text-primary); font-size: 13px; max-width: 220px; width: 100%; box-sizing: border-box; transition: all 0.3s ease;">
        </td>
        <td>${v.date}</td>
        <td>${v.duration}</td>
        <td>${v.size}</td>
        <td>${statusBadge}</td>
        <td>${kindBadge}</td>
        <td>${scoreBadge}</td>
        <td>${actionBtn}</td>
      </tr>
    `;
  }).join('');
}

function filterVideosTable() {
  renderVideosTable();
}

function changeVideoGroup(key, newGroup) {
  const video = VIDEOS_DATA.find(v => v.key === key);
  if (video) {
    video.group = newGroup;
    // Also update matching entry in HISTORY_DATA
    const historyItem = HISTORY_DATA.find(h => h.key === key);
    if (historyItem) {
      historyItem.group = newGroup;
    }
    updateGroupDropdowns();
    updateDashboardMetrics();
    renderVideosTable();
    saveStateToLocalStorage();
  }
}

function handleDashboardGroupChange() {
  updateDashboardMetrics();
}

function updateDashboardTrendChart(group = 'all') {
  if (!trendChartInstance) return;
  const filteredHistory = HISTORY_DATA.filter(h => group === 'all' || h.group === group);
  
  trendChartInstance.data.labels = filteredHistory.map(h => h.date.slice(5)).reverse();
  trendChartInstance.data.datasets[0].data = filteredHistory.map(h => h.score).reverse();
  trendChartInstance.update();
}

function updateDashboardMetrics() {
  const groupSelect = document.getElementById('dashboardGroupSelect');
  const group = groupSelect ? groupSelect.value : 'all';

  const filteredVideos = VIDEOS_DATA.filter(v => group === 'all' || v.group === group);

  const analyzedVideos = filteredVideos.filter(v => v.status === 'done').length;
  const pendingVideos = filteredVideos.filter(v => v.status === 'pending' && !v.hidden).length;
  
  const analyzedScores = filteredVideos.filter(v => v.status === 'done' && v.score !== null).map(v => v.score);
  const avgScore = analyzedScores.length ? (analyzedScores.reduce((a,b)=>a+b, 0) / analyzedScores.length).toFixed(1) : '—';
  
  const analyzedGrades = filteredVideos.filter(v => v.status === 'done' && v.grade !== '—').map(v => v.grade);
  let highestGrade = '—';
  let highestGradeSub = '判定データなし';
  if (analyzedGrades.length > 0) {
    if (analyzedGrades.includes('A')) {
      highestGrade = 'A';
      const aCount = analyzedGrades.filter(g => g === 'A').length;
      highestGradeSub = `全${analyzedGrades.length}件中 ${aCount}件`;
    } else if (analyzedGrades.includes('B')) {
      highestGrade = 'B';
      const bCount = analyzedGrades.filter(g => g === 'B').length;
      highestGradeSub = `全${analyzedGrades.length}件中 ${bCount}件`;
    } else if (analyzedGrades.includes('C')) {
      highestGrade = 'C';
      const cCount = analyzedGrades.filter(g => g === 'C').length;
      highestGradeSub = `全${analyzedGrades.length}件中 ${cCount}件`;
    } else if (analyzedGrades.includes('D')) {
      highestGrade = 'D';
      const dCount = analyzedGrades.filter(g => g === 'D').length;
      highestGradeSub = `全${analyzedGrades.length}件中 ${dCount}件`;
    }
  }
  
  const statCards = document.querySelectorAll('.stat-card');
  if (statCards[0]) {
    statCards[0].querySelector('.stat-value').textContent = analyzedVideos.toString();
  }
  if (statCards[1]) {
    statCards[1].querySelector('.stat-value').textContent = avgScore.toString();
  }
  if (statCards[2]) {
    statCards[2].querySelector('.stat-value').textContent = highestGrade;
    const changeEl = statCards[2].querySelector('.stat-change');
    if (changeEl) {
      changeEl.textContent = highestGradeSub;
      if (highestGrade === '—') {
        changeEl.className = 'stat-change down';
      } else {
        changeEl.className = 'stat-change up';
      }
    }
  }
  if (statCards[3]) {
    statCards[3].querySelector('.stat-value').textContent = pendingVideos.toString();
  }
  
  renderDashboardRecentFeedback(group);
  updateDashboardTrendChart(group);
  updateApiCostTracker();
}

function renderDashboardRecentFeedback(group = 'all') {
  const container = document.getElementById('dashboard-recent-feedback-list');
  if (!container) return;
  
  const filteredVideos = VIDEOS_DATA.filter(v => group === 'all' || v.group === group);
  const recentDone = filteredVideos.filter(v => v.status === 'done').slice(0, 3);
  
  if (recentDone.length === 0) {
    container.innerHTML = `<div class="empty-state"><p>該当するグループの分析済み録画はありません</p></div>`;
    return;
  }
  
  container.innerHTML = recentDone.map(v => {
    const fb = MOCK_FEEDBACKS[v.key];
    const total = fb ? fb.total : v.score;
    const grade = fb ? fb.grade : v.grade;
    const desc = fb ? fb.overall.substring(0, 45) + '...' : '評価の詳細は詳細ボタンから確認してください。';
    
    return `
      <div class="feedback-item">
        <div class="feedback-item-header">
          <div class="feedback-item-title">🎬 ${v.name}</div>
          <div class="grade-badge ${grade}" style="width:28px; height:28px; font-size:12px;">${grade}</div>
        </div>
        <div class="feedback-item-comment">${desc}</div>
        <div class="flex-between mt-12">
          <span class="text-sm text-muted">📊 スコア: ${total}/15</span>
          <button class="btn btn-sm btn-secondary" onclick="showFeedbackPage('${v.key}')">FB詳細</button>
        </div>
      </div>
    `;
  }).join('');
}

function setupImportEvents() {
  const dropzone = document.getElementById('import-dropzone');
  const fileInput = document.getElementById('agent-file-input');
  
  if (dropzone && fileInput) {
    dropzone.addEventListener('click', () => {
      if (!pipelineRunning && !pipelineCompleted) {
        fileInput.click();
      }
    });

    dropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      if (!pipelineRunning && !pipelineCompleted) {
        dropzone.classList.add('dragover');
      }
    });

    dropzone.addEventListener('dragleave', () => {
      dropzone.classList.remove('dragover');
    });

    dropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropzone.classList.remove('dragover');
      if (pipelineRunning || pipelineCompleted) return;
      
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        handleFileSelect(e.dataTransfer.files[0]);
      }
    });

    fileInput.addEventListener('change', (e) => {
      if (e.target.files && e.target.files.length > 0) {
        handleFileSelect(e.target.files[0]);
      }
    });
  }
}

function setupVideosImportEvents() {
  const dropzone = document.getElementById('videos-import-dropzone');
  const fileInput = document.getElementById('videos-file-input');
  
  if (dropzone && fileInput) {
    dropzone.addEventListener('click', () => {
      fileInput.click();
    });

    dropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropzone.classList.add('dragover');
    });

    dropzone.addEventListener('dragleave', () => {
      dropzone.classList.remove('dragover');
    });

    dropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropzone.classList.remove('dragover');
      
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        handleVideosFileSelect(e.dataTransfer.files[0]);
      }
    });

    fileInput.addEventListener('change', (e) => {
      if (e.target.files && e.target.files.length > 0) {
        handleVideosFileSelect(e.target.files[0]);
      }
    });
  }
}

function handleVideosFileSelect(file) {
  // 同じ名前の録画がすでに一覧にある場合、以前は問答無用で
  // 「既存行にファイルを紐づけるだけ」に倒していた。そのため一覧に新しい行が出ず、
  // しかも該当行が絞り込みで隠れていたり下のほうにあると画面上は何も起きず、
  // 「このファイルだけアップロードできない」ように見えていた。
  //
  // 撮り直しや分析のやり直しで「別の録画として追加したい」場合も必ずあり、
  // どちらの意図かは機械には判断できない。その場で選んでもらう。
  const existingVideo = VIDEOS_DATA.find(v => v.name === file.name);
  if (existingVideo) {
    console.log('[診断] 同名の既存行が見つかりました:', {
      キー: existingVideo.key,
      名前: existingVideo.name,
      非表示: existingVideo.hidden,
      状態: existingVideo.status,
      面接官: existingVideo.group,
      一覧の総件数: VIDEOS_DATA.length,
      表示対象の件数: VIDEOS_DATA.filter(v => !v.hidden).length
    });

    const addAsNew = confirm(
      `「${file.name}」と同じ名前の録画が、すでに一覧にあります。\n\n` +
      `［OK］　　　　別の録画として新しく追加する\n` +
      `［キャンセル］既存の行にこのファイルを紐づける（そのまま分析できます）`
    );

    // ［キャンセル］のときだけ既存行に紐づけて終わる。
    // ［OK］なら下へ抜けて、通常どおり新しい行を追加する。
    if (!addAsNew) {
      existingVideo.fileObject = file;
      existingVideo.size = formatBytes(file.size);
      existingVideo.hidden = false;

      // Pre-select for the AI agent panel
      currentAnalysisVideoKey = existingVideo.key;
      importedFile = file;
      selectedPresetKey = null;

      // 絞り込みのせいで該当行が見えないなら「すべて」に戻す
      const filterSelect = document.getElementById('videoTableGroupFilter');
      if (filterSelect && filterSelect.value !== 'all' && filterSelect.value !== existingVideo.group) {
        filterSelect.value = 'all';
      }

      // 一覧は登録の新しい順に並ぶので、既存の行は登録日の位置にある
      const nextAction = existingVideo.status === 'done'
        ? 'すでに分析済みです。やり直すなら「再分析」を押してください。'
        : `一覧の登録日 ${existingVideo.date || ''} の行にあります。「🤖 分析」を押すと開始できます。`;
      showToast('📁', `「${file.name}」はすでに一覧にあります。ファイルを紐づけました。${nextAction}`);

      saveStateToLocalStorage();
      updateGroupDropdowns();
      renderVideosTable();
      updateDashboardMetrics();

      // Update target display in AI agent tab if it exists
      const targetEl = document.getElementById('active-analysis-target');
      if (targetEl) {
        targetEl.innerHTML = `分析対象: <strong>${existingVideo.name}</strong> (${existingVideo.group || '面接官未指定'})`;
      }
      return;
    }
  }

  const fileKey = 'custom_' + Date.now();
  const newVideo = {
    key: fileKey,
    name: file.name,
    date: new Date().toLocaleDateString('ja-JP'),
    duration: '30分',
    size: formatBytes(file.size),
    status: 'pending',
    grade: '—',
    score: null,
    isNew: true,
    hidden: false,
    fileObject: file,
    group: inferGroupFromName(file.name, collectKnownGroups(VIDEOS_DATA)) || 'その他'
  };
  
  VIDEOS_DATA.unshift(newVideo);
  
  updateGroupDropdowns();
  renderVideosTable();
  updateDashboardMetrics();
  
  // Update sidebar badge
  const badge = document.querySelector('#nav-videos .badge');
  if (badge) {
    const pendingCount = VIDEOS_DATA.filter(v => v.status === 'pending' && !v.hidden).length;
    badge.textContent = pendingCount.toString();
  }
  
  showToast('✅', `${file.name} を録画一覧に追加しました`);
  saveStateToLocalStorage();
}

function setupApiKeyEvents() {
  const apiKeyInput = document.getElementById('settings-api-key');
  const apiKeyStatus = document.getElementById('api-key-status');
  const modelSelect = document.getElementById('settings-model-select');
  const firebaseConfigInput = document.getElementById('settings-firebase-config');
  const firebaseStatus = document.getElementById('firebase-status');
  
  // Load settings on initialization
  if (apiKeyInput) {
    const savedKey = localStorage.getItem('gemini_api_key');
    if (savedKey) {
      apiKeyInput.value = savedKey;
    }
  }
  if (modelSelect) {
    const savedModel = localStorage.getItem('gemini_model_select');
    if (savedModel) {
      modelSelect.value = savedModel;
      updateModelSettingsText();
    }
  }
  if (firebaseConfigInput) {
    const savedConfig = localStorage.getItem('gemini_firebase_config');
    if (savedConfig) {
      firebaseConfigInput.value = savedConfig;
    } else {
      firebaseConfigInput.value = JSON.stringify(DEFAULT_FIREBASE_CONFIG, null, 2);
    }
  }
  
  if (apiKeyInput && apiKeyStatus) {
    const checkStatus = () => {
      const val = apiKeyInput.value.trim();
      if (val) {
        localStorage.setItem('gemini_api_key', val);
      } else {
        localStorage.removeItem('gemini_api_key');
      }
      updateApiKeyStatus();
    };
    
    apiKeyInput.addEventListener('input', checkStatus);
    checkStatus();
  }

  if (modelSelect) {
    modelSelect.addEventListener('change', () => {
      localStorage.setItem('gemini_model_select', modelSelect.value);
    });
  }

  if (firebaseConfigInput) {
    const checkFirebaseStatus = () => {
      const val = firebaseConfigInput.value.trim();
      if (val) {
        try {
          JSON.parse(val);
          localStorage.setItem('gemini_firebase_config', val);
          if (firebaseStatus) {
            firebaseStatus.textContent = '接続設定保存完了（再読込で接続）';
            firebaseStatus.className = 'status-badge done';
          }
        } catch (e) {
          if (firebaseStatus) {
            firebaseStatus.textContent = '無効なJSON形式です';
            firebaseStatus.className = 'status-badge pending';
          }
        }
      } else {
        localStorage.removeItem('gemini_firebase_config');
        if (firebaseStatus) {
          firebaseStatus.textContent = '未接続（ローカル保存）';
          firebaseStatus.className = 'status-badge pending';
        }
      }
    };
    firebaseConfigInput.addEventListener('input', checkFirebaseStatus);
    // Initial status check
    if (firebaseDb && firebaseStatus) {
      firebaseStatus.textContent = '接続完了（クラウド同期中）';
      firebaseStatus.className = 'status-badge done';
    } else {
      checkFirebaseStatus();
    }
  }
}

function switchHistoryChart(btn, type) {
  document.querySelectorAll('#page-history .tab-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  historyChartType = type;
  initHistoryChart();
}

// ===== Init =====
function updateModelSettingsText() {
  const modelSelect = document.getElementById('settings-model-select');
  const costHintEl = document.getElementById('model-cost-hint');
  if (modelSelect && costHintEl) {
    const model = modelSelect.value;
    // 3.7 と 3.6 Flash は同単価（入力 $0.75 / 出力 $3.75 per 1M）のため同額表示
    if (model === 'gemini-3.7-flash') {
      costHintEl.innerHTML = `💡 推定コスト: 30分動画1本あたり <strong>約8円</strong>（Gemini 3.7 Flash使用時）`;
    } else if (model === 'gemini-3.6-flash') {
      costHintEl.innerHTML = `💡 推定コスト: 30分動画1本あたり <strong>約8円</strong>（Gemini 3.6 Flash使用時）`;
    } else if (model === 'gemini-2.5-pro') {
      costHintEl.innerHTML = `💡 推定コスト: 30分動画1本あたり <strong>約120円</strong>（Gemini 2.5 Pro使用時）`;
    }
  }
}

// ===== 管理者表示の切り替え =====
// APIキー欄と Firebase 設定は、面接官が使うぶんには不要で、むしろ
// 共有キーの取得経路をそのまま晒すことになる。既定では設定画面から隠し、
// URL に ?admin=1 を付けて開いたときだけ表示する（この端末に記憶される）。
// 解除は ?admin=0 か、設定画面の「管理者用の設定を隠す」ボタン。
//
// ※ これは「画面に出さない」だけで、鍵そのものを守る仕組みではない。
//   ブラウザで動く以上、通信内容を見れば共有キーは取り出せる。
//   悪用を本当に防ぐなら Google Cloud 側でキーに使用上限を掛けること。
function isAdminMode() {
  try {
    const params = new URLSearchParams(location.search);
    const flag = params.get('admin');
    if (flag === '1') {
      localStorage.setItem('admin_mode', '1');
      return true;
    }
    if (flag === '0') {
      localStorage.removeItem('admin_mode');
      return false;
    }
    return localStorage.getItem('admin_mode') === '1';
  } catch (e) {
    return false;
  }
}

function applyAdminMode() {
  document.body.classList.toggle('admin-mode', isAdminMode());
}

function disableAdminMode() {
  localStorage.removeItem('admin_mode');
  // URL に ?admin=1 が残っていると再読み込みで復活するので消してから戻る
  location.href = location.pathname;
}

document.addEventListener('DOMContentLoaded', async () => {
  // 管理者以外に見せない要素の表示可否は、何よりも先に決める
  applyAdminMode();

  // フッターのバージョン表記を、実際に読み込まれた app.js の値で上書きする。
  // ブラウザが古い app.js をキャッシュしていれば古い値が出るので、これで新旧を判別できる
  const versionEl = document.querySelector('.version');
  if (versionEl) {
    versionEl.textContent = `${APP_VERSION} ・ Powered by Gemini AI`;
  }

  // Tag all initial presets as mock data
  for (const key in MOCK_FEEDBACKS) {
    if (MOCK_FEEDBACKS[key]) {
      MOCK_FEEDBACKS[key].isMock = true;
    }
  }

  // Load custom feedbacks from localStorage
  try {
    const savedFeedbacks = localStorage.getItem('interview_custom_feedbacks');
    if (savedFeedbacks) {
      const customFeedbacks = JSON.parse(savedFeedbacks);
      Object.assign(MOCK_FEEDBACKS, customFeedbacks);
    }
  } catch (e) {
    console.error("Failed to load custom feedbacks from localStorage:", e);
  }

  // Load HISTORY_DATA from localStorage
  try {
    const savedHistory = localStorage.getItem('interview_history_data');
    if (savedHistory) {
      HISTORY_DATA = JSON.parse(savedHistory);
    } else {
      HISTORY_DATA = [];
    }
  } catch (e) {
    HISTORY_DATA = [];
  }

  // Load VIDEOS_DATA from localStorage
  try {
    const savedVideos = localStorage.getItem('interview_videos_data');
    if (savedVideos) {
      VIDEOS_DATA = JSON.parse(savedVideos);
      // Delete any serialized junk {} objects that are not actual File objects
      VIDEOS_DATA.forEach(v => {
        if (v.fileObject && !(v.fileObject instanceof File)) {
          delete v.fileObject;
        }
      });
    } else {
      VIDEOS_DATA = [...DEMO_VIDEOS];
    }
  } catch (e) {
    VIDEOS_DATA = [...DEMO_VIDEOS];
  }

  // v3.0.0〜 クラウドの読み書きは Google ログイン（許可リストに載った人）の後でしか行わない。
  // ログイン前に共有APIキーや一覧を取りに行くと、ルールで 403 になって「接続できません」と出てしまう。
  try {
    const config = getFirebaseConfig();
    AuthGate.start(config).then(() => {
      // 共有APIキーは Firestore の常時接続に依存せず、REST でも取りに行く。
      // これが済んでいれば、分析ボタンを押した時点で待たされない。
      try {
        loadSharedApiKeyViaRest();
      } catch (e) {
        console.error('共有APIキーの取得を開始できませんでした:', e);
      }
      firebaseDb = firebase.firestore();
      setupFirestoreRealtimeSync();
      if (typeof CandidatesPage !== 'undefined') CandidatesPage.start();
    });
  } catch (e) {
    console.error("Failed to initialize Firebase:", e);
    const firebaseStatus = document.getElementById('firebase-status');
    const globalSyncBadge = document.getElementById('global-sync-badge');
    if (firebaseStatus) {
      firebaseStatus.textContent = '接続エラー';
      firebaseStatus.className = 'status-badge pending';
    }
    if (globalSyncBadge) {
      globalSyncBadge.textContent = '🔴 接続エラー';
      globalSyncBadge.className = 'status-badge pending';
    }
  }

  // 初期化は1つでも例外を投げると、それ以降が丸ごと実行されない。
  // 実際これで setupVideosImportEvents() まで到達せず、ドロップゾーンに
  // イベントが登録されないまま＝「ドロップしても何も起きない」状態になっていた。
  // Firestore の購読はこれより前に済んでいるので、一覧の表示と同期バッジだけは
  // 正常に見えてしまい、原因が分かりにくかった。
  // 1つの失敗が他を巻き込まないよう、個別に保護する。
  const safeInit = (label, fn) => {
    try {
      fn();
    } catch (e) {
      console.error(`初期化に失敗しました（${label}）:`, e);
    }
  };

  // 動画の追加と分析に必要なイベント登録を最優先で行う。
  // グラフなど見た目まわりが壊れても、ここだけは死守する。
  safeInit('録画一覧のドロップゾーン', setupVideosImportEvents);
  safeInit('AI分析タブのドロップゾーン', setupImportEvents);
  safeInit('APIキー設定', setupApiKeyEvents);

  safeInit('面接官の絞り込み', updateGroupDropdowns);
  safeInit('録画一覧の描画', renderVideosTable);
  safeInit('ダッシュボードの集計', updateDashboardMetrics);
  safeInit('スコア推移グラフ', initTrendChart);
  safeInit('履歴グラフ', initHistoryChart);
  safeInit('判定分布グラフ', initGradeDistChart);
  safeInit('履歴一覧', renderHistoryList);
  safeInit('面接官の傾向', renderInterviewerTendencies);
  safeInit('評価基準の設定', renderCriteriaSettings);

  // Initialize custom styled dropdowns
  safeInit('ドロップダウンの装飾', () => {
    makeCustomSelect('detailInterviewerSelect');
    makeCustomSelect('detailVideoSelect');
    makeCustomSelect('videoTableGroupFilter');
    makeCustomSelect('settings-model-select');
  });
});

function updateApiKeyStatus() {
  const localKey = document.getElementById('settings-api-key') ? document.getElementById('settings-api-key').value.trim() : '';
  const statusEl = document.getElementById('api-key-status');
  if (!statusEl) return;
  
  if (localKey) {
    statusEl.textContent = '● 設定済み (端末ローカル)';
    statusEl.className = 'status-badge done';
  } else if (SHARED_API_KEY) {
    statusEl.textContent = '🟢 クラウド共有キーが有効';
    statusEl.className = 'status-badge done';
  } else {
    statusEl.textContent = 'シミュレーション';
    statusEl.className = 'status-badge pending';
  }
}

function toggleShareApiKey(checked) {
  if (!firebaseDb) {
    showToast('⚠️', 'Firebaseに接続されていません。まずFirebase共有設定を保存してください。');
    const chk = document.getElementById('settings-share-api-key');
    if (chk) chk.checked = false;
    return;
  }
  
  const localKey = document.getElementById('settings-api-key') ? document.getElementById('settings-api-key').value.trim() : '';
  if (checked) {
    if (!localKey) {
      showToast('⚠️', '共有するAPIキーが設定されていません。入力フィールドにAPIキーを記入してください。');
      const chk = document.getElementById('settings-share-api-key');
      if (chk) chk.checked = false;
      return;
    }
    firebaseDb.collection("shared_settings").doc("gemini").set({
      apiKey: localKey,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    }).then(() => {
      showToast('✅', 'APIキーをチームメンバー全員と共有しました！');
    }).catch(err => {
      showToast('⚠️', `共有に失敗しました: ${err.message}`);
      const chk = document.getElementById('settings-share-api-key');
      if (chk) chk.checked = false;
    });
  } else {
    firebaseDb.collection("shared_settings").doc("gemini").delete().then(() => {
      showToast('ℹ️', '共有APIキーを削除しました。');
    }).catch(err => {
      showToast('⚠️', `削除に失敗しました: ${err.message}`);
    });
  }
}

function deleteVideo(key) {
  if (!confirm('この動画および分析結果を完全に削除してもよろしいですか？')) {
    return;
  }
  
  const target = VIDEOS_DATA.find(v => v.key === key);

  // 1. Remove from VIDEOS_DATA
  VIDEOS_DATA = VIDEOS_DATA.filter(v => v.key !== key);

  // 2. Remove from MOCK_FEEDBACKS
  delete MOCK_FEEDBACKS[key];

  // 3. クラウドには削除済みの印を残し、評価は消す
  if (typeof firebaseDb !== 'undefined' && firebaseDb) {
    markVideoDeletedInCloud(target || { key });
    deleteCloudDoc('feedbacks', key);
  }
  
  // 4. Save state, refresh views
  saveStateToLocalStorage();
  updateGroupDropdowns();
  renderVideosTable();
  updateDashboardMetrics();
  
  showToast('🗑️', '動画と分析結果を削除しました');
}

function updateDetailSelects() {
  const interviewerSelect = document.getElementById('detailInterviewerSelect');
  if (!interviewerSelect) return;
  
  const analyzedVideos = VIDEOS_DATA.filter(v => v.status === 'done');
  const interviewers = [...new Set(analyzedVideos.map(v => v.group || 'その他'))];
  
  const prevVal = interviewerSelect.value;
  
  interviewerSelect.innerHTML = '<option value="" disabled selected>選択してください...</option>' + 
    interviewers.map(int => `<option value="${int}">${int}</option>`).join('');
    
  if (prevVal && interviewers.includes(prevVal)) {
    interviewerSelect.value = prevVal;
  }
}

function onDetailInterviewerChange() {
  const interviewerSelect = document.getElementById('detailInterviewerSelect');
  const videoSelect = document.getElementById('detailVideoSelect');
  if (!interviewerSelect || !videoSelect) return;
  
  const interviewer = interviewerSelect.value;
  const videos = sortVideosNewestFirst(VIDEOS_DATA.filter(v => v.status === 'done' && (v.group || 'その他') === interviewer));
  
  videoSelect.innerHTML = '<option value="" disabled selected>動画を選択してください...</option>' +
    videos.map(v => `<option value="${v.key}">${v.name}</option>`).join('');
  videoSelect.disabled = false;
}

function onDetailVideoChange() {
  const videoSelect = document.getElementById('detailVideoSelect');
  if (!videoSelect) return;
  const key = videoSelect.value;
  if (key) {
    showFeedbackPage(key);
  }
}

function makeCustomSelect(selectId) {
  const nativeSelect = document.getElementById(selectId);
  if (!nativeSelect) return;
  
  // Hide native select
  nativeSelect.style.display = 'none';
  
  // Create or get wrapper
  let wrapper = document.getElementById('custom-wrapper-' + selectId);
  if (!wrapper) {
    wrapper = document.createElement('div');
    wrapper.className = 'custom-select-wrapper';
    wrapper.id = 'custom-wrapper-' + selectId;
    nativeSelect.parentNode.insertBefore(wrapper, nativeSelect.nextSibling);
  }
  
  // Apply native dimensions/styles to custom wrapper
  if (nativeSelect.style.minWidth) {
    wrapper.style.minWidth = nativeSelect.style.minWidth;
  }
  if (nativeSelect.style.width) {
    wrapper.style.width = nativeSelect.style.width;
  }
  
  // Create HTML inside wrapper
  wrapper.innerHTML = `
    <div class="custom-select-trigger">
      <span class="custom-select-value"></span>
      <span class="custom-select-arrow">▾</span>
    </div>
    <div class="custom-select-options-list"></div>
  `;
  
  const trigger = wrapper.querySelector('.custom-select-trigger');
  const valueSpan = wrapper.querySelector('.custom-select-value');
  const optionsList = wrapper.querySelector('.custom-select-options-list');
  
  // Function to sync native select to custom UI
  function syncFromNative() {
    if (nativeSelect.disabled) {
      wrapper.classList.add('disabled');
    } else {
      wrapper.classList.remove('disabled');
    }
    
    const selectedOption = nativeSelect.options[nativeSelect.selectedIndex];
    valueSpan.textContent = selectedOption ? selectedOption.text : '選択してください...';
    
    optionsList.innerHTML = Array.from(nativeSelect.options).map((opt, index) => {
      const isSelected = index === nativeSelect.selectedIndex;
      const isDisabled = opt.disabled;
      return `
        <div class="custom-select-option ${isSelected ? 'selected' : ''} ${isDisabled ? 'disabled' : ''}" 
             data-value="${opt.value}" data-index="${index}">
          ${opt.text}
        </div>
      `;
    }).join('');
  }
  
  // Run initial sync
  syncFromNative();
  
  // Trigger click handler
  trigger.addEventListener('click', (e) => {
    if (nativeSelect.disabled) return;
    e.stopPropagation();
    
    // Close all other dropdowns
    document.querySelectorAll('.custom-select-wrapper').forEach(w => {
      if (w !== wrapper) w.classList.remove('open');
    });
    
    wrapper.classList.toggle('open');
  });
  
  // Option selection handler
  optionsList.addEventListener('click', (e) => {
    const option = e.target.closest('.custom-select-option');
    if (!option || option.classList.contains('disabled')) return;
    
    const index = parseInt(option.dataset.index);
    nativeSelect.selectedIndex = index;
    
    // Dispatch change event to native select
    nativeSelect.dispatchEvent(new Event('change'));
    
    wrapper.classList.remove('open');
    syncFromNative();
  });
  
  // MutationObserver to watch native changes
  const observer = new MutationObserver(() => {
    syncFromNative();
  });
  observer.observe(nativeSelect, { childList: true, attributes: true, subtree: true });
}

// Global click handler to close dropdowns when clicking outside
document.addEventListener('click', () => {
  document.querySelectorAll('.custom-select-wrapper').forEach(w => {
    w.classList.remove('open');
  });
});

function reanalyzeVideo(key) {
  const video = VIDEOS_DATA.find(v => v.key === key);
  if (!video) return;
  
  if (!confirm(`「${video.name}」を再分析しますか？\n（現在の分析結果は上書きされます）`)) {
    return;
  }
  
  // Reset status to pending
  video.status = 'pending';
  video.score = null;
  video.grade = '—';
  // 他の端末に残っている古い結果を「未送信」と取り違えて送り直させないための印
  video.resetAt = new Date().toISOString();

  // Remove existing feedback from MOCK_FEEDBACKS
  delete MOCK_FEEDBACKS[key];
  if (firebaseDb) {
    deleteCloudDoc('feedbacks', key);
  }
  
  // Save state (will sync status update to Firestore)
  saveStateToLocalStorage();
  
  // Set active analysis video key
  currentAnalysisVideoKey = key;
  
  // Pre-select file or preset
  if (video.fileObject && video.fileObject instanceof File) {
    importedFile = video.fileObject;
    selectedPresetKey = null;
  } else {
    importedFile = null;
    selectedPresetKey = key;
  }
  
  // Update target display in AI agent tab
  const targetEl = document.getElementById('active-analysis-target');
  if (targetEl) {
    targetEl.innerHTML = `分析対象: <strong>${video.name}</strong> (${video.group || '面接官未指定'})`;
  }
  
  // Update views
  updateGroupDropdowns();
  renderVideosTable();
  updateDashboardMetrics();
  
  // Navigate to Videos page
  navigateTo('videos');
  
  // Reset pipeline if completed/running
  if (pipelineCompleted || pipelineRunning) {
    resetAgentPipeline();
  }
  
  // Start the pipeline immediately
  startAgentPipeline();
}

// ===== API Cost Tracker Helpers =====
function getMonthKey(dateStr) {
  if (!dateStr) return 'その他';
  const cleaned = dateStr.replace(/-/g, '/');
  const parts = cleaned.split('/');
  if (parts.length >= 2) {
    const year = parts[0].trim();
    const month = parseInt(parts[1]).toString();
    return `${year}年${month}月`;
  }
  return 'その他';
}

function parseDurationToMinutes(durationStr) {
  if (!durationStr) return 30;
  const match = durationStr.match(/(\d+)/);
  return match ? parseInt(match[1]) : 30;
}

function updateApiCostTracker() {
  const listEl = document.getElementById('cost-monthly-list');
  const currentMonthValEl = document.getElementById('cost-current-month-val');
  const currentMonthCountEl = document.getElementById('cost-current-month-count');
  const totalValEl = document.getElementById('cost-total-val');
  const totalCountEl = document.getElementById('cost-total-count');
  const exchangeRateInput = document.getElementById('cost-exchange-rate');
  if (!listEl) return;
  
  const exchangeRate = exchangeRateInput ? parseFloat(exchangeRateInput.value) || 150 : 150;
  
  const monthlyData = {};
  let overallTotalCost = 0;
  let overallTotalCount = 0;
  
  const now = new Date();
  const currentMonthKey = `${now.getFullYear()}年${now.getMonth() + 1}月`;
  
  VIDEOS_DATA.forEach(v => {
    if (v.status !== 'done') return;
    
    // Skip mock files (if it is a demo analysis)
    const fb = MOCK_FEEDBACKS[v.key];
    const isMock = fb ? (fb.isMock === true) : !v.key.startsWith('custom_');
    if (isMock) return;
    
    const monthKey = getMonthKey(v.date);
    const minutes = parseDurationToMinutes(v.duration);
    
    // Estimate cost: Pro is ~4.0 JPY/min, Flash is ~0.4 JPY/min
    const isFlash = v.model && v.model.includes('flash');
    const ratePerMinute = isFlash ? (0.4 * (exchangeRate / 150)) : (4.0 * (exchangeRate / 150));
    const cost = minutes * ratePerMinute;
    
    if (!monthlyData[monthKey]) {
      monthlyData[monthKey] = { cost: 0, count: 0, minutes: 0 };
    }
    
    monthlyData[monthKey].cost += cost;
    monthlyData[monthKey].count += 1;
    monthlyData[monthKey].minutes += minutes;
    
    overallTotalCost += cost;
    overallTotalCount += 1;
  });
  
  if (totalValEl) totalValEl.textContent = `¥${Math.round(overallTotalCost).toLocaleString('ja-JP')}`;
  if (totalCountEl) totalCountEl.textContent = `分析数: ${overallTotalCount}本`;
  
  const currentMonthData = monthlyData[currentMonthKey] || { cost: 0, count: 0 };
  if (currentMonthValEl) currentMonthValEl.textContent = `¥${Math.round(currentMonthData.cost).toLocaleString('ja-JP')}`;
  if (currentMonthCountEl) currentMonthCountEl.textContent = `分析数: ${currentMonthData.count}本`;
  
  const monthsSorted = Object.keys(monthlyData).sort((a, b) => {
    const parseMonth = (str) => {
      const match = str.match(/(\d+)年(\d+)月/);
      if (!match) return 0;
      return parseInt(match[1]) * 12 + parseInt(match[2]);
    };
    return parseMonth(b) - parseMonth(a);
  });
  
  const maxMonthCost = Math.max(...Object.values(monthlyData).map(m => m.cost), 1);
  
  if (monthsSorted.length === 0) {
    listEl.innerHTML = `<div style="text-align:center; color:var(--text-muted); font-size:12px; padding:20px 0;">実績データはありません</div>`;
  } else {
    listEl.innerHTML = monthsSorted.map(mKey => {
      const data = monthlyData[mKey];
      const percent = Math.min(100, Math.max(5, (data.cost / maxMonthCost) * 100));
      return `
        <div style="background: rgba(255,255,255,0.01); padding: 8px 10px; border-radius: 6px; border: 1px solid rgba(255,255,255,0.05); text-align: left;">
          <div style="display:flex; justify-content:space-between; align-items:center; font-size:12px; margin-bottom:4px;">
            <span style="font-weight:600; color:var(--text-primary);">${mKey}</span>
            <span style="font-weight:700; color:var(--accent-cyan);">¥${Math.round(data.cost).toLocaleString('ja-JP')}</span>
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center; font-size:10px; color:var(--text-muted); margin-bottom:6px;">
            <span>分析件数: ${data.count}件 (${data.minutes}分)</span>
          </div>
          <div style="width:100%; height:4px; background:rgba(255,255,255,0.05); border-radius:2px; overflow:hidden;">
            <div style="width:${percent}%; height:100%; background:linear-gradient(90deg, var(--accent-cyan), var(--accent-purple)); border-radius:2px;"></div>
          </div>
        </div>
      `;
    }).join('');
  }
}

function resetVideoStatusToPending(key) {
  if (!confirm('この動画の分析ステータスをリセットし、「未分析」に戻しますか？\n（すでに他の端末で実行中の場合は処理が停止します）')) {
    return;
  }
  
  const video = VIDEOS_DATA.find(v => v.key === key);
  if (video) {
    video.status = 'pending';
    video.score = null;
    video.grade = '—';
    // 他の端末に残っている古い結果を「未送信」と取り違えて送り直させないための印
    video.resetAt = new Date().toISOString();
    saveStateToLocalStorage();
    renderVideosTable();
    updateDashboardMetrics();
    showToast('🔄', '分析ステータスをリセットしました');
  }
}

// ===== Orphaned Feedback Recovery =====
async function recoverOrphanedFeedbacks() {
  if (!firebaseDb) {
    showToast('⚠️', 'Firestore未接続のため復元できません。設定画面でFirebaseを接続してください。');
    return;
  }
  
  showToast('🔍', 'Firestoreから迷子の分析結果を検索中...');
  
  try {
    // 1. Load all feedbacks from Firestore
    // 常時接続が使えない環境でも動くよう REST で読む
    const allFeedbacks = {};
    (await restListCollection('feedbacks')).forEach(d => {
      allFeedbacks[d.id] = d.data;
    });
    
    // 2. Load all videos from Firestore
    const allVideoKeys = new Set();
    const allVideos = {};
    (await restListCollection('videos')).forEach(d => {
      allVideoKeys.add(d.id);
      allVideos[d.id] = d.data;
    });
    
    // 3. Find orphaned feedbacks (feedback key doesn't match any video key)
    const orphanedFeedbacks = {};
    for (const fKey in allFeedbacks) {
      if (!allVideoKeys.has(fKey)) {
        orphanedFeedbacks[fKey] = allFeedbacks[fKey];
      }
    }
    
    const orphanCount = Object.keys(orphanedFeedbacks).length;
    if (orphanCount === 0) {
      showToast('ℹ️', '迷子の分析結果は見つかりませんでした。すべてのデータは正常に紐付いています。');
      return;
    }
    
    console.log(`[Recovery] Found ${orphanCount} orphaned feedback(s):`, Object.keys(orphanedFeedbacks));
    
    // 4. Try to match orphaned feedbacks to videos by title/name
    let recoveredCount = 0;
    let details = [];
    
    for (const orphanKey in orphanedFeedbacks) {
      const feedback = orphanedFeedbacks[orphanKey];
      const feedbackTitle = feedback.title || '';
      
      if (!feedbackTitle) {
        console.log(`[Recovery] Skipping orphan ${orphanKey}: no title field`);
        continue;
      }
      
      // Find a matching video by name (exact or partial match)
      let matchedVideoKey = null;
      let matchedVideo = null;
      
      // Try exact match first
      for (const vKey in allVideos) {
        const video = allVideos[vKey];
        if (video.name === feedbackTitle) {
          matchedVideoKey = vKey;
          matchedVideo = video;
          break;
        }
      }
      
      // Try partial match (feedback title without extension vs video name)
      if (!matchedVideoKey) {
        const titleBase = feedbackTitle.replace(/\.(mp4|mp3|wav|m4a|webm)$/i, '');
        for (const vKey in allVideos) {
          const video = allVideos[vKey];
          const videoBase = (video.name || '').replace(/\.(mp4|mp3|wav|m4a|webm)$/i, '');
          if (titleBase && videoBase && (titleBase === videoBase || video.name.includes(titleBase) || feedbackTitle.includes(videoBase))) {
            matchedVideoKey = vKey;
            matchedVideo = video;
            break;
          }
        }
      }
      
      if (matchedVideoKey && matchedVideo) {
        console.log(`[Recovery] Matched orphan "${orphanKey}" (title: "${feedbackTitle}") → video "${matchedVideoKey}" (name: "${matchedVideo.name}")`);
        
        // 5. Copy feedback to the correct video key
        await restSetDoc('feedbacks', matchedVideoKey, feedback);
        lastCloudJson[`feedbacks/${matchedVideoKey}`] = stableStringify(feedback);
        
        // 6. Update the video's status to 'done' with score/grade from feedback
        const grade = feedback.grade || 'C';
        const score = feedback.total || 0;
        const updatedVideo = { ...matchedVideo, status: 'done', grade: grade, score: score, isMock: feedback.isMock || false };
        await restSetDoc('videos', matchedVideoKey, updatedVideo);
        lastCloudJson[`videos/${matchedVideoKey}`] = stableStringify(updatedVideo);
        
        // 7. Delete the orphaned feedback document
        await restDeleteDoc('feedbacks', orphanKey);
        delete lastCloudJson[`feedbacks/${orphanKey}`];
        bumpSyncVersion();
        
        // 8. Update local state
        MOCK_FEEDBACKS[matchedVideoKey] = feedback;
        const localVideo = VIDEOS_DATA.find(v => v.key === matchedVideoKey);
        if (localVideo) {
          localVideo.status = 'done';
          localVideo.grade = grade;
          localVideo.score = score;
        }
        
        recoveredCount++;
        details.push(`「${feedbackTitle}」→ 復元完了`);
      } else {
        console.log(`[Recovery] No matching video found for orphan "${orphanKey}" (title: "${feedbackTitle}")`);
        details.push(`「${feedbackTitle}」→ 対応する動画が見つかりません`);
      }
    }
    
    // 9. Refresh UI
    if (recoveredCount > 0) {
      saveStateToLocalStorage();
      updateGroupDropdowns();
      renderVideosTable();
      updateDashboardMetrics();
      renderHistoryList();
    }
    
    // 10. Show result
    const resultMsg = recoveredCount > 0
      ? `✅ ${recoveredCount}件の分析結果を復元しました！\n\n${details.join('\n')}`
      : `⚠️ 迷子の分析結果が${orphanCount}件見つかりましたが、対応する動画レコードが見つかりませんでした。\n\n${details.join('\n')}`;
    
    alert(resultMsg);
    console.log('[Recovery] Complete:', resultMsg);
    
  } catch (err) {
    console.error('[Recovery] Error:', err);
    showToast('❌', `復元中にエラーが発生しました: ${err.message}`);
  }
}

// ===== デモ結果になってしまった分析の復旧 =====
// 過去のバグ（分析対象キーの取り違え、デモ実行の保存）で、実際の録画の評価が
// デモ内容に置き換わっている場合がある。録画の行は残したまま未分析に戻し、
// 実ファイルを読み込ませて再分析できる状態にする。
async function resetMockResults() {
  const targets = VIDEOS_DATA.filter(v => {
    if (PRESET_DEMO_KEYS.includes(v.key)) return false;
    const fb = MOCK_FEEDBACKS[v.key];
    return !!(fb && fb.isMock === true);
  });

  if (targets.length === 0) {
    showToast('ℹ️', 'デモ結果になっている分析は見つかりませんでした。');
    return;
  }

  const names = targets.map(v => v.name).join('\n  • ');
  if (!confirm(`以下の ${targets.length} 件は、実際の音声ではなくデモ用の模擬データが評価として保存されています。\n\n  • ${names}\n\nこれらの評価を削除し、「未分析」に戻します。録画の行そのものは残るので、ファイルを読み込ませて再分析できます。\n\nよろしいですか？`)) {
    return;
  }

  showToast('🔧', 'デモ結果を未分析に戻しています...');

  try {
    for (const v of targets) {
      delete MOCK_FEEDBACKS[v.key];
      v.status = 'pending';
      v.grade = '—';
      v.score = null;
      v.model = '';
      if (firebaseDb) {
        await deleteCloudDoc('feedbacks', v.key);
      }
    }

    HISTORY_DATA = HISTORY_DATA.filter(h => !targets.some(v => v.key === h.key));

    saveStateToLocalStorage();
    updateGroupDropdowns();
    renderVideosTable();
    updateDashboardMetrics();
    renderHistoryList();
    if (document.getElementById('trendChart')) initTrendChart();
    if (document.getElementById('historyChart')) initHistoryChart();
    if (document.getElementById('gradeDistChart')) initGradeDistChart();

    showToast('✅', `${targets.length} 件を未分析に戻しました。ファイルを読み込ませて再分析してください。`);
  } catch (err) {
    console.error('デモ結果の復旧に失敗:', err);
    showToast('⚠️', `復旧に失敗しました: ${err.message}`);
  }
}

// ===== Demo Data Cleanup =====
async function cleanupDemoData() {
  // Identify demo records: isMock feedbacks, preset keys, and videos with isMock status
  const PRESET_KEYS = ['sato', 'takahashi', 'ito'];
  
  const demoVideos = VIDEOS_DATA.filter(v => {
    if (PRESET_KEYS.includes(v.key)) return true;
    const fb = MOCK_FEEDBACKS[v.key];
    if (fb && fb.isMock === true) return true;
    return false;
  });
  
  const realVideos = VIDEOS_DATA.filter(v => {
    if (PRESET_KEYS.includes(v.key)) return false;
    const fb = MOCK_FEEDBACKS[v.key];
    if (fb && fb.isMock === true) return false;
    return true;
  });
  
  if (demoVideos.length === 0) {
    showToast('ℹ️', 'デモデータは見つかりませんでした。');
    return;
  }
  
  const demoNames = demoVideos.map(v => v.name).join('\n  • ');
  if (!confirm(`以下の ${demoVideos.length} 件のデモ／シミュレーションデータを削除します。\n\n  • ${demoNames}\n\n実際にアップロードした ${realVideos.length} 件の動画データは保持されます。\n\nよろしいですか？`)) {
    return;
  }
  
  showToast('🧹', 'デモデータを削除中...');
  
  try {
    for (const v of demoVideos) {
      // Remove from Firestore
      if (firebaseDb) {
        await deleteCloudDoc('videos', v.key);
        await deleteCloudDoc('feedbacks', v.key);
      }
      // Remove from local state
      delete MOCK_FEEDBACKS[v.key];
    }
    
    // Remove preset feedbacks that are built-in demos
    for (const pk of PRESET_KEYS) {
      delete MOCK_FEEDBACKS[pk];
    }
    
    // Rebuild VIDEOS_DATA keeping only real ones
    VIDEOS_DATA = realVideos;
    
    // Rebuild HISTORY_DATA
    HISTORY_DATA = VIDEOS_DATA.filter(v => v.status === 'done').map(v => ({
      key: v.key,
      date: v.date || new Date().toLocaleDateString('ja-JP'),
      name: (v.name ? extractCandidateName(v.name) : '不明な候補者') + '面接官',
      score: v.score || 0,
      grade: v.grade || 'C',
      group: v.group || 'その他'
    }));
    
    saveStateToLocalStorage();
    updateGroupDropdowns();
    renderVideosTable();
    updateDashboardMetrics();
    renderHistoryList();
    
    showToast('✅', `${demoVideos.length} 件のデモデータを削除しました。`);
  } catch (err) {
    console.error('[Cleanup] Error:', err);
    showToast('❌', `削除中にエラー: ${err.message}`);
  }
}

