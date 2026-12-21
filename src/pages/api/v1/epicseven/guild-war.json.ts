import { epicSevenGuildWarFeed } from "../../../../data/epic-seven-guild-war.ts";

export const prerender = true;

export function GET() {
  return new Response(JSON.stringify(epicSevenGuildWarFeed(), null, 2) + "\n", {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}
