import { parseWeek, projects } from "../src/history/_data.ts";

// 週次レポート（src/history/week<番号>_<日付>/<種類>.md）に、フォルダ名とファイル名から
// タイトルなどを付ける。自動生成された Markdown は書き換えずに残す
export default function weeklyReports() {
  return (site: Lume.Site) => {
    site.preprocess([".html"], (pages) => {
      for (const page of pages) {
        const match = page.src.path.match(/^\/history\/(week[^/]+)\/([^/]+)$/);
        if (!match) continue;
        const [, folder, key] = match;
        const { number, date } = parseWeek(folder);
        const subject = projects[key as keyof typeof projects];
        const until = `${date.getFullYear()}年${
          date.getMonth() + 1
        }月${date.getDate()}日`;
        const what = key === "digest" ? subject : `${subject}の活動`;

        page.data.title = `第${number}週（〜${until}）の${what}`;
        page.data.description =
          `デジタル民主主義2030の週ごとの活動記録（第${number}週、${until}まで）。${what}を、当時まとめたものです。`;
        page.data.layout = "weekly_report.vto";
        page.data.search_exclude = true; // サイト内検索に出さない（layout.vto）
      }
    });
  };
}
