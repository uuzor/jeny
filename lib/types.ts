export type EmailData = {
  to: string;
  subject: string;
  body: string;
};

export type ImageData = {
  prompt: string;
  imageUrl?: string;
};

export type AiFile = {
  id: string;
  name: string;
  meta: string;
  kind: "gdoc" | "gsheet" | "gslide" | "pdf" | "xlsx" | "docx";
  color: string;
  url?: string;
};

export type TrailItem = { label: string; body?: string };

export type Msg =
  | { id: string; role: "user"; text: string; attachments?: { name: string; meta: string; color: string }[]; quote?: string }
  | { id: string; role: "ai"; title: string; time: string; bodies: string[]; files?: AiFile[]; trail?: TrailItem[]; tools?: string[] }
  | { id: string; role: "ai"; widget: "email"; data: EmailData }
  | { id: string; role: "ai"; widget: "image"; data: ImageData };
