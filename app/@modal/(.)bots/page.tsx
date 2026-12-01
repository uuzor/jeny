// @ts-nocheck
"use client";
import { useRouter } from "next/navigation";
import { useAppState } from "@/lib/app-context";
import { BotsBoard } from "@/components/bots/BotsBoard";
import type { Bot } from "@/components/bots/types";

export default function BotsModal() {
  const { bots, setBots, showToast } = useAppState();
  const router = useRouter();
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 40,
        display: "grid",
        placeItems: "center",
        background: "rgba(22,22,22,.18)",
        backdropFilter: "blur(2px)",
        padding: 16,
      }}
      onClick={() => router.back()}
    >
      <div
        style={{ width: "min(1100px, 96vw)", height: "min(86vh, 800px)", overflow: "hidden", borderRadius: 18, boxShadow: "0 20px 60px rgba(0,0,0,.18)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <BotsBoard
          bots={bots}
          onSelect={(id) => router.push(`/bots/${id}`)}
          onCreate={() => {
            const n = bots.length + 1;
            const nb: Bot = {
              id: `bot${n}`,
              name: `Bot ${n}`,
              handle: `bot${n}`,
              description: "New bot — configure tools and automations.",
              avatar: `bot${n}`,
              tools: [{ id: "t1", name: "Web Search", icon: "🔍", connected: true }],
              automations: [],
              runs: 0,
            };
            setBots((p) => [...p, nb]);
            router.push(`/bots/${nb.id}`);
            showToast(`Created ${nb.name}`);
          }}
        />
      </div>
    </div>
  );
}
