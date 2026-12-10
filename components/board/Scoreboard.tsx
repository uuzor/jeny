"use client";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { AiFile } from "@/lib/types";

type BoardTask = { id: string; title: string; detail: string; status: string; due_at: string | null; priority: string };
type BoardNote = { id: string; title: string; body: string; created_at: string };

function GmailIcon(){return(<svg width="22" height="16" viewBox="0 0 24 16" aria-hidden><rect x="1" y="1" width="22" height="14" rx="2.5" fill="#fff" stroke="#dadad6" strokeWidth="0.7"/><path d="M1.5 2.5 12 9.2 22.5 2.5" fill="none" stroke="#EA4335" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/><path d="M1.5 13.5 8.8 7.2" stroke="#FBBC05" strokeWidth="1.4" strokeLinecap="round"/><path d="M22.5 13.5 15.2 7.2" stroke="#34A853" strokeWidth="1.4" strokeLinecap="round"/><path d="M12 9.2 V13.8" stroke="#4285F4" strokeWidth="1.2" strokeLinecap="round"/></svg>)}
function CalendarIcon({n="31"}:{n?:string}){return(<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden><rect x="2.5" y="3.5" width="19" height="17" rx="3" fill="#fff" stroke="#dadad6" strokeWidth="0.8"/><rect x="2.5" y="3.5" width="19" height="6.5" rx="3" fill="#4285F4"/><rect x="2.5" y="6.8" width="19" height="3" fill="#1a73e8" opacity=".15"/><circle cx="8" cy="6.6" r="1" fill="#fff"/><circle cx="16" cy="6.6" r="1" fill="#fff"/><text x="12" y="17.5" textAnchor="middle" fontSize="9" fontWeight="700" fill="#1a73e8" fontFamily="Inter,sans-serif">{n}</text></svg>)}
function SlackIcon(){return(<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden><rect x="1.5" y="1.5" width="21" height="21" rx="5" fill="#fff" stroke="#ececea"/><g transform="translate(4 4)"><circle cx="3.5" cy="3.5" r="2.2" fill="#E01E5A"/><circle cx="12.5" cy="3.5" r="2.2" fill="#36C5F0"/><circle cx="3.5" cy="12.5" r="2.2" fill="#2EB67D"/><circle cx="12.5" cy="12.5" r="2.2" fill="#ECB22E"/><path d="M3.5 7.2h9M12.8 3.5v9M12.5 8.8H3.5M7.2 12.5V3.5" stroke="#fff" strokeWidth="1.1" strokeLinecap="round" opacity=".95"/></g></svg>)}
function DriveIcon(){return(<svg width="22" height="18" viewBox="0 0 24 18" aria-hidden><path d="M7.2 2.2 1 13.2a1.8 1.8 0 0 0 1.6 2.6h18.8a1.8 1.8 0 0 0 1.6-2.6L16.8 2.2a1.8 1.8 0 0 0-1.6-1H8.8a1.8 1.8 0 0 0-1.6 1Z" fill="#fff" stroke="#dadad6" strokeWidth=".7"/><path d="M12 3.2 3.2 15.8h7.2L17.6 3.2H12Z" fill="#34A853"/><path d="M17.6 3.2 10.4 15.8H20l2.6-4.6-5-8Z" fill="#FBBC04"/><path d="M3.2 15.8 12 3.2 7.2 3.2 1 13.2a1.8 1.8 0 0 0 1.6 2.6H3.2Z" fill="#4285F4" opacity=".95"/></svg>)}

export function Scoreboard({onPreview,onToast}:{onPreview:(f:AiFile)=>void;onToast?:(m:string)=>void}){
  const queryClient = useQueryClient();
  const [notesOpen,setNotesOpen]=useState(false);
  const [done,setDone]=useState<Record<string,boolean>>({});
  // Real Board data (tasks/notes tables via /api/board) — AI-created rows
  // from chat jobs land here; invalidated when a tracked job finishes.
  const board = useQuery({
    queryKey: ["board"],
    queryFn: async () => {
      const res = await fetch("/api/board", { credentials: "same-origin" });
      if (!res.ok) throw new Error(`board ${res.status}`);
      return (await res.json()) as { ok: true; tasks: BoardTask[]; notes: BoardNote[] };
    },
    staleTime: 10_000,
    refetchInterval: 20_000,
  });
  const notes: AiFile[] = (board.data?.notes ?? []).map((n) => ({
    id: n.id,
    name: n.title || n.body.slice(0, 48) || "Note",
    meta: new Date(n.created_at).toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" }),
    kind: "gdoc",
    color: "#34a853",
  }));
  const toggle=(id:string)=>setDone(p=>({...p,[id]:!p[id]}));
  const tasks = (board.data?.tasks ?? []).map((t) => ({
    id: t.id,
    name: t.title,
    pri: (t.priority || "p2").toUpperCase() as "P0" | "P1" | "P2",
    due: t.due_at ? new Date(t.due_at).toLocaleDateString([], { month: "short", day: "2-digit" }) : "—",
    fit: t.priority === "p0" ? 90 : t.priority === "p1" ? 70 : 50,
    done: false,
  }));
  const toggleTask = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: "open" | "done" }) => {
      const res = await fetch(`/api/board/tasks/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("task update failed");
      return res.json();
    },
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: ["board"] });
      const prev = queryClient.getQueryData<{ ok: true; tasks: BoardTask[]; notes: BoardNote[] }>(["board"]);
      if (prev) {
        queryClient.setQueryData(["board"], {
          ...prev,
          tasks: status === "done" ? prev.tasks.filter((t) => t.id !== id) : prev.tasks.map((t) => (t.id === id ? { ...t, status } : t)),
        });
      }
      return { prev };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.prev) queryClient.setQueryData(["board"], ctx.prev);
      onToast?.("Couldn't update that task");
    },
    onSettled: () => void queryClient.invalidateQueries({ queryKey: ["board"] }),
  });
  function NotionTasks(){
    return(
      <div className="notion" aria-label="Tasks">
        <div className="notion-head"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M9 5h10M9 12h10M9 19h10M5 5l.5.5L7 7M5 12l.5.5L7 13M5 19l.5.5L7 20"/></svg><b>Tasks</b><span style={{fontSize:12,color:"#9a9aa0"}}>{tasks.filter(t=>!t.done).length} open</span><span className="sp"/><button className="nt-new" onClick={()=>onToast?.("Tell Jeny in chat — “add a task to call the dentist Tuesday”")}><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2"><path d="M12 5v14M5 12h14"/></svg> New</button></div>
        <div className="notion-toolbar"><span className="nt-chip">All <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M6 9l6 6 6-6"/></svg></span><span className="nt-chip">Priority</span><span className="nt-chip">Due</span><span className="nt-chip">Fit</span></div>
        <div className="notion-thead"><span style={{width:32}}/><span style={{flex:1}}>Name</span><span style={{width:78}}>Priority</span><span style={{width:98}}>Due</span><span style={{width:64,textAlign:"right"}}>State</span></div>
        <div className="notion-body">
          {board.isPending ? (
            <div style={{padding:"10px 12px",fontSize:13,color:"#9a9aa0"}}>Loading tasks…</div>
          ) : tasks.length === 0 ? (
            <div style={{padding:"10px 12px",fontSize:13,color:"#9a9aa0"}}>No open tasks — ask Jeny in chat to add one.</div>
          ) : tasks.slice().sort((a,b)=>a.pri==="P0"?-1:b.pri==="P0"?1:a.pri==="P1"?-1:1).map(t=>(
            <div key={t.id} className={`notion-row ${t.done?"done":""}`}>
              <span className="notion-cell cb"><button onClick={()=>toggleTask.mutate({id:t.id,status:t.done?"open":"done"})} style={{width:18,height:18,borderRadius:5,border:`1px solid ${t.done?"#111":"#d6d6d6"}`,background:t.done?"#111":"#fff",display:"grid",placeItems:"center",color:"#fff"}}>{t.done&&<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.8"><path d="M5 13l4 4L19 7"/></svg>}</button></span>
              <span className="notion-cell name nt-name" title={t.name}>{t.name}</span>
              <span className="notion-cell pri"><span className={`nt-pri ${t.pri==="P0"?"p0":t.pri==="P1"?"p1":"p2"}`}>{t.pri}</span></span>
              <span className="notion-cell due">{t.due}</span>
              <span className="notion-cell fit"><span className={`nt-fit ${t.fit>=80?"":t.fit>=60?"mid":"low"}`}><i/> {t.done ? "Done" : "Open"}</span></span>
            </div>
          ))}
        </div>
        <div className="notion-foot"><button onClick={()=>onToast?.("Tell Jeny in chat — “add a task to …”")}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M12 5v14M5 12h14"/></svg> New task</button></div>
      </div>
    )
  }

  return(
    <div className="sb-board">
      <div className="sb-bento">
        <div className="sb-bento-sug">
          <div style={{marginBottom:8}} className="sb-sec-head"><b>AI Suggestions</b><span>• For today</span><span className="sp"/><span style={{fontSize:11,color:"#9a9aa0",border:"1px solid #ececea",padding:"2px 7px",borderRadius:999,background:"#fff"}}>Priority</span></div>
          <div className="sb-sug-grid">
            <button className="sb-sug pink" onClick={()=>onToast?.("Planning your day…")}><span className="sb-sug-top"><span className="sb-sug-ic"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg></span><span className="sb-sug-go"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M7 17L17 7M9 7h8v8"/></svg></span></span><b>Plan My Day</b></button>
            <button className="sb-sug lav" onClick={()=>onToast?.("Opening scheduler…")}><span className="sb-sug-top"><span className="sb-sug-ic"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 9h18M8 3v4M16 3v4"/></svg></span><span className="sb-sug-go"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M7 17L17 7M9 7h8v8"/></svg></span></span><b>Schedule Meeting</b></button>
            <button className="sb-sug blue" onClick={()=>onToast?.("Groceries list ready")}><span className="sb-sug-top"><span className="sb-sug-ic"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M6 2 3 6v12a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6L18 2H6Z"/><path d="M3 6h18M9 10h.01M15 10h.01M9 14h6"/></svg></span><span className="sb-sug-go"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M7 17L17 7M9 7h8v8"/></svg></span></span><b>Order Groceries</b></button>
            <button className="sb-sug mint" onClick={()=>onToast?.("More suggestions")}><span className="sb-sug-top"><span className="sb-sug-ic"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/><circle cx="5" cy="12" r="1.6"/></svg></span><span className="sb-sug-go"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M7 17L17 7M9 7h8v8"/></svg></span></span><b>More</b></button>
          </div>
        </div>

        <div className="sb-bento-overview">
          <div className="sb-sec-head" style={{marginBottom:8}}><b>Today&apos;s Overview</b><span>6</span><span className="sp"/><a href="#" onClick={e=>{e.preventDefault();onToast?.("See all 6 items")}} >See all <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 6l6 6-6 6"/></svg></a></div>
          <div className="sb-pills">
            <button className={`sb-pill pink ${done.dentist?"done":""}`} onClick={()=>toggle("dentist")}><span className="sb-pill-ic"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="3" y="4" width="18" height="16" rx="2.2"/><path d="M8 2v4M16 2v4M3 10h18"/><circle cx="12" cy="15" r="1.2" fill="currentColor" stroke="none"/></svg></span><span className="sb-pill-tx"><b>Dentist appointment</b><span>10:00 AM <i className="sep"/> Smile dental clinic</span></span><span className="sb-pill-done">{done.dentist?<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#1a7a3a" strokeWidth="2.5"><path d="M5 13l4 4L19 7"/></svg>:<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 13l4 4L19 7"/></svg>}</span></button>
            <button className={`sb-pill lav ${done.client?"done":""}`} onClick={()=>toggle("client")}><span className="sb-pill-ic"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="2.5" y="5" width="14" height="11" rx="2"/><path d="M16.5 8.5 20 6.5v8l-3.5-2z"/></svg></span><span className="sb-pill-tx"><b>Client meeting</b><span>1:00 PM <i className="sep"/> Zoom</span></span><span className="sb-pill-done">{done.client?<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#1a7a3a" strokeWidth="2.5"><path d="M5 13l4 4L19 7"/></svg>:<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 13l4 4L19 7"/></svg>}</span></button>
            <button className={`sb-pill blue ${done.reminder?"done":""}`} onClick={()=>toggle("reminder")}><span className="sb-pill-ic"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M6 8a6 6 0 0 1 12 0c0 7-6 9-6 9s-6-2-6-9"/><path d="M10 21h4"/></svg></span><span className="sb-pill-tx"><b>Reminder set</b><span>8:00 PM <i className="sep"/> Sara&apos;s birthday</span></span><span className="sb-pill-done">{done.reminder?<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#1a7a3a" strokeWidth="2.5"><path d="M5 13l4 4L19 7"/></svg>:<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 13l4 4L19 7"/></svg>}</span></button>
          </div>
        </div>

        <div className="sb-bento-updates">
          <div className="sb-sec-head" style={{marginBottom:8}}><b>Updates</b><span>• From your softwares</span></div>
          <div className="sb-updates">
            <button className="sb-up" onClick={()=>onToast?.("Opened Gmail")}><span className="sb-up-ava"><GmailIcon/></span><span className="sb-up-tx"><small><em>A</em> Christine · Gmail</small><b>Replied to 12 emails</b></span><span className="sb-up-go"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4"><path d="M5 13l4 4L19 7"/></svg></span></button>
            <button className="sb-up" onClick={()=>onToast?.("Opened Calendar")}><span className="sb-up-ava"><CalendarIcon/></span><span className="sb-up-tx"><small><em>A</em> Christine · Google Calendar</small><b>Booked Thu, 3:00 PM</b></span><span className="sb-up-go"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4"><path d="M5 13l4 4L19 7"/></svg></span></button>
            <button className="sb-up" onClick={()=>onToast?.("Opened Slack")}><span className="sb-up-ava"><SlackIcon/></span><span className="sb-up-tx"><small><em>A</em> Christine · Slack</small><b>Posted the weekly update</b></span><span className="sb-up-go"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4"><path d="M5 13l4 4L19 7"/></svg></span></button>
            <button className="sb-up" onClick={()=>onToast?.("Opened Drive")}><span className="sb-up-ava"><DriveIcon/></span><span className="sb-up-tx"><small><em>A</em> Christine · Google Drive</small><b>Organized 214 files</b></span><span className="sb-up-go"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4"><path d="M5 13l4 4L19 7"/></svg></span></button>
          </div>
        </div>

        <div className="sb-bento-tasks"><NotionTasks/></div>

        <div className="sb-bento-notes">
          <div className={`sb-notes ${notesOpen?"open":""}`}>
            <button className="sb-notes-head" onClick={()=>setNotesOpen(v=>!v)} aria-expanded={notesOpen}>
              <span className="sb-notes-ic"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M6 3h8l4 4v14H6z" stroke="#fff"/><path d="M14 3v4h4"/><path d="M9 11h6M9 15h6"/></svg></span>
              <span className="sb-notes-tx"><b>Notes</b><span>{notes.length} notes • Tap to view</span></span>
              <span className="sb-notes-chev"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 9l6 6 6-6"/></svg></span>
            </button>
            {!notesOpen?(
              <div className="sb-notes-atts" aria-hidden>
                {notes.length === 0 ? (
                  <span className="sb-att"><span><b>No notes yet</b><small>Ask Jeny to jot one</small></span></span>
                ) : (
                  <>
                    <span className="sb-att"><i><svg width="18" height="18" viewBox="0 0 24 24"><path d="M6 3h8l4 4v14H6z" fill="#0f9d58"/><path d="M14 3v4h4" fill="#0b7a42"/><path d="M9 12h6M9 15h6M9 18h4" stroke="#fff" strokeWidth="1.5" strokeLinecap="round"/></svg></i><span><b>{notes[0].name}</b><small>{notes[0].meta}</small></span></span>
                    {notes[1] && <button className="sb-att" onClick={()=>onPreview(notes[1])} title={notes[1].name}><i><svg width="18" height="18" viewBox="0 0 24 24"><rect x="3" y="3" width="14" height="15" rx="2" fill="#2d8cff"/><path d="M7 8h7M7 11.5h7M7 15h4" stroke="#fff" strokeWidth="1.5" strokeLinecap="round"/></svg></i><span><b>{notes[1].name}</b><small>{notes[1].meta}</small></span></button>}
                  </>
                )}
              </div>
            ):(
              <div className="sb-notes-list">{notes.map(f=>(
                <button key={f.id} className="sb-note-row" onClick={()=>onPreview(f)}><i>{f.kind==="gsheet"?<svg width="18" height="18" viewBox="0 0 24 24"><rect x="3" y="3" width="14" height="15" rx="2" fill={f.color}/><path d="M7 8h7M7 11.5h7M7 15h4" stroke="#fff" strokeWidth="1.5" strokeLinecap="round"/></svg>:<svg width="18" height="18" viewBox="0 0 24 24"><path d="M6 3h8l4 4v14H6z" fill={f.color}/><path d="M14 3v4h4" fill="#1e8e3e" opacity=".6"/><path d="M9 12h6M9 15h6M9 18h4" stroke="#fff" strokeWidth="1.5" strokeLinecap="round"/></svg>}</i><span style={{minWidth:0,textAlign:"left",flex:1}}><b>{f.name}</b><small>{f.meta}</small></span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#b5b5ae" strokeWidth="1.8" strokeLinecap="round"><path d="M9 6l6 6-6 6"/></svg></button>
              ))}</div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
