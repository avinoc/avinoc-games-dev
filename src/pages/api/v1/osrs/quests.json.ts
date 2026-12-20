import catalog from "../../../../data/osrs-quests.json";

export function GET() {
  return new Response(JSON.stringify(catalog), {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}
