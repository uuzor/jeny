export type BotTool = { id: string; name: string; icon: string; connected: boolean };
export type BotAutomation = { id: string; name: string; trigger: string; runs: number; active: boolean };
export type Bot = {
  id: string;
  name: string;
  handle: string;
  description: string;
  avatar: string; // color or emoji
  tools: BotTool[];
  automations: BotAutomation[];
  runs: number;
};
