"use client";
import { useRouter } from "next/navigation";
import { useAppState } from "@/lib/app-context";
import { BotsBoard } from "@/components/bots/BotsBoard";
import type { Bot } from "@/components/bots/types";

export default function BotsSlot() {
  const { bots, setBots, showToast } = useAppState();
  const router = useRouter();
  return (
    <BotsBoard
      bots={bots}
      onSelect={(id) => router.push(`/app/bots/${id}`)}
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
        router.push(`/app/bots/${nb.id}`);
        showToast(`Created ${nb.name}`);
      }}
    />
  );
}
