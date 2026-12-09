import { getSessionUserId } from "@/lib/session";
import { withUser } from "@/lib/db";
import { sieEncode, toVectorLiteral } from "@/lib/sie";

// Persists onboarding answers: display name + preference/memory facts.
// Everything lands in existing tables (users.name, memory_pages/memory_facts)
// so the Board and recall work with it immediately. No client-supplied userId.
export async function POST(request: Request) {
  const userId = await getSessionUserId();
  if (!userId) return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });

  let body: { name?: unknown; helps?: unknown; seeds?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }
  const name = typeof body.name === "string" ? body.name.trim().slice(0, 80) : "";
  const helps = Array.isArray(body.helps)
    ? body.helps.filter((h): h is string => typeof h === "string").map((h) => h.slice(0, 60)).slice(0, 8)
    : [];
  const seeds = Array.isArray(body.seeds)
    ? body.seeds.filter((s): s is string => typeof s === "string").map((s) => s.trim().slice(0, 500)).filter(Boolean).slice(0, 12)
    : [];

  try {
    const facts: { text: string; subject: string }[] = [];
    if (helps.length > 0) facts.push({ text: `Wants JenyAI's help with: ${helps.join(", ")}.`, subject: "preferences" });
    for (const seed of seeds) facts.push({ text: seed, subject: "general" });

    let saved = 0;
    if (facts.length > 0 || name) {
      const vectors = facts.length > 0 ? await sieEncode(facts.map((f) => f.text)) : [];
      await withUser(userId, async (db) => {
        if (name) {
          await db.query(`UPDATE users SET name = $1, updated_at = now()`, [name]);
        }
        for (let i = 0; i < facts.length; i++) {
          const page = await db.query(
            `INSERT INTO memory_pages (user_id, subject, title) VALUES ($1, $2, $2)
             ON CONFLICT (user_id, subject) DO UPDATE SET updated_at = now()
             RETURNING id`,
            [userId, facts[i].subject],
          );
          await db.query(
            `INSERT INTO memory_facts (user_id, page_id, fact, source, embedding)
             VALUES ($1, $2, $3, 'onboarding', $4::vector)`,
            [userId, page.rows[0].id, facts[i].text, toVectorLiteral(vectors[i])],
          );
          saved++;
        }
      });
    }
    return Response.json({ ok: true, saved });
  } catch (err) {
    console.warn("[onboarding] complete failed:", (err as Error).message);
    return Response.json({ ok: false, error: "save_failed" }, { status: 503 });
  }
}
