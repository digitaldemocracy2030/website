export const layout = "page.vto";
export const content_classes = ["prose"];

const projects = {
  digest: "要約",
  idobata: "いどばた",
  "kouchou-ai": "広聴AI",
  website: "Webサイト",
  polimoney: "Polimoney",
  slack: "Slack",
} as const;
type Entry = { subject: typeof projects[keyof typeof projects]; url: string };
type WeekEntry = { week: number; date: Date; entries: Entry[] };

function buildWeeks() {
  const weeks = [] as WeekEntry[];
  const historyRoot = import.meta.resolve("./").replace("file://", "");
  for (const weekEntry of Deno.readDirSync(historyRoot)) {
    if (!weekEntry.isDirectory) continue;
    const entries = [] as Entry[];
    for (
      const fileEntry of Deno.readDirSync(`${historyRoot}/${weekEntry.name}`)
    ) {
      if (!fileEntry.isFile) continue;
      const key = fileEntry.name.replace(".md", "") as keyof typeof projects;
      const subject = projects[key];
      if (!subject) {
        throw new Error(
          `Unknown project in file: ${weekEntry.name}/${fileEntry.name}`,
        );
      }
      entries.push({
        subject,
        url: `/history/${weekEntry.name}/${key}`,
      });
    }
    const { number, date } = parseWeek(weekEntry.name);
    weeks.push({
      week: number,
      date,
      entries,
    });
  }
  return weeks.sort((a, b) => b.week - a.week);
}
const weeks = buildWeeks();

// 月ごとの一行要約。その月の週次レポートをもとに書いた
const monthSummaries: Record<string, string> = {
  "2026年4月":
    "なりすまし詐欺広告について意見を聞く「AIディープサーベイ」を開始",
  "2026年3月":
    "「ストップ詐欺広告」を会見で発表。ブロードリスニングの書籍は校正へ",
  "2026年2月": "詐欺広告対策の会見と、大規模な市民熟議に向けた準備",
  "2026年1月": "オンライン詐欺広告をテーマに、市民熟議のワークショップを開催",
  "2025年12月": "書籍の執筆が進む。Polimoneyは選挙の収支報告書のページを準備",
  "2025年11月": "Code for Japan Summitに向けた準備と、新しいツールの試作",
  "2025年10月": "ブロードリスニングの書籍づくりが始まる",
  "2025年9月": "自治体の庁内ネットワーク（LGWAN）で広聴AIを使う方法を議論",
  "2025年8月": "いどばたに海外のNPOから、Polimoneyに議員から関心が寄せられる",
  "2025年7月": "7月18日にミートアップを開催。いどばたの画面づくりが進む",
  "2025年6月":
    "自治体での広聴AIの導入計画が進み、Slackの参加者は1,000人を超える",
  "2025年5月": "新しいボード体制が始動。大量のパブリックコメントの分析に挑戦",
  "2025年4月": "4月12日にミートアップを開催。Polimoneyを公開",
  "2025年3月": "Slackに多くの人が集まり、広聴AIといどばたの開発が始まる",
};

type MonthEntry = { label: string; summary?: string; weeks: WeekEntry[] };

// 週の最終日が属する月でまとめる（weeks と同じく新しい順）
export const months = weeks.reduce((months, week) => {
  const label = `${week.date.getFullYear()}年${week.date.getMonth() + 1}月`;
  const last = months.at(-1);
  if (last?.label === label) last.weeks.push(week);
  else months.push({ label, summary: monthSummaries[label], weeks: [week] });
  return months;
}, [] as MonthEntry[]);

// "week1_20250319" -> { number: 1, date: Date }
function parseWeek(week: string) {
  const match = week.match(/^week(\d+)_(\d{4})(\d{2})(\d{2})$/);
  if (!match) throw new Error(`Invalid week format: ${week}`);
  const [, numberStr, yearStr, monthStr, dayStr] = match;
  return {
    number: parseInt(numberStr, 10),
    date: new Date(
      parseInt(yearStr, 10),
      parseInt(monthStr, 10) - 1,
      parseInt(dayStr, 10),
    ),
  };
}
