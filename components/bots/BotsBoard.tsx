"use client";
import { GrokBotIcon } from "@/components/sidebar/Sidebar.sub";
import type { Bot } from "./types";

export function BotsBoard({ bots, onSelect, onCreate }: { bots: Bot[]; onSelect: (id: string) => void; onCreate: () => void }) {
  return (
    <section className="aip-card aip-app" aria-label="Bots" style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0 }}>
      <div className="aip-bar" style={{ flex: "none", borderBottom: "none", boxShadow: "0 1px 0 rgba(0,0,0,.06), 0 4px 12px -8px rgba(0,0,0,.08)", background: "var(--card)", zIndex: 1 }}>
        <span className="aip-logo">
          <svg width="22" height="18.6" viewBox="0 0 52 44" aria-hidden="true"><path d="M2 20a17 17 0 0 1 34 0z" fill="#161616"/><path d="M50 24a17 17 0 0 1-34 0z" fill="#161616"/></svg>
        </span>
        <span className="aip-crumb">Bots / <b>All bots</b> <span style={{color:"var(--muted)", fontWeight:400}}>· {bots.length}</span></span>
        <span className="aip-sp" />
        <button className="aip-tg" onClick={onCreate} title="Create bot" aria-label="Create bot" style={{ border: "none", boxShadow: "0 1px 3px rgba(0,0,0,.1), 0 0 0 1px rgba(0,0,0,.06)" }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M12 5v14M5 12h14"/></svg>
        </button>
      </div>
      <div className="aip-main" style={{padding:14, gap:12, display:"flex", flexDirection:"column", overflow:"auto", flex:1, minHeight:0}}>
        <div style={{display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(240px, 1fr))", gap:12}}>
          {bots.map((b, idx) => {
            const botColors = ["#54B9A6", "#885CF5", "#EB4699", "#3C82F6", "#5BC67A", "#ED712E"];
            const fg = (b as any).color || botColors[idx % botColors.length];
            return (
            <button key={b.id} onClick={() => onSelect(b.id)} className="bot-card" style={{textAlign:"left", background:"var(--card)", border:"none", boxShadow:"0 1px 3px rgba(0,0,0,.06), 0 8px 24px -12px rgba(0,0,0,.12)", borderRadius:16, padding:14, display:"flex", flexDirection:"column", gap:10}}>
              <div style={{display:"flex", gap:10, alignItems:"center"}}>
                <span style={{width:40, height:40, borderRadius:12, background:"var(--soft)", display:"grid", placeItems:"center", overflow:"hidden", boxShadow:"0 1px 3px rgba(0,0,0,.08)"}}><GrokBotIcon size={40} fg={fg} /></span>
                <div style={{minWidth:0}}>
                  <b style={{display:"block", fontSize:14, lineHeight:1.2}}>{b.name}</b>
                  <small style={{color:"var(--muted)", fontSize:12}}>@{b.handle} · {b.runs} runs</small>
                </div>
              </div>
              <p style={{fontSize:13, color:"var(--text)", lineHeight:1.5, display:"-webkit-box", WebkitLineClamp:2, WebkitBoxOrient:"vertical" as const, overflow:"hidden"}}>{b.description}</p>
              <div style={{display:"flex", gap:6, flexWrap:"wrap"}}>
                {b.tools.slice(0,3).map(t => (
                  <span key={t.id} style={{fontSize:11, padding:"4px 8px", borderRadius:999, background: t.connected ? "var(--soft)" : "var(--card)", boxShadow: "0 1px 3px rgba(0,0,0,.06), 0 0 0 1px rgba(0,0,0,.06)", color: t.connected ? "var(--ink)" : "var(--muted)"}}>{t.name}</span>
                ))}
                {b.tools.length >3 && <span style={{fontSize:11, color:"var(--muted)"}}>+{b.tools.length-3}</span>}
              </div>
              <div style={{display:"flex", gap:6, marginTop:4}}>
                <span style={{fontSize:11, color:"var(--muted)"}}>{b.automations.filter(a=>a.active).length} automations</span>
                <span style={{flex:1}}/>
                <span style={{fontSize:11, color:"var(--ink)", fontWeight:500}}>Open →</span>
              </div>
            </button>
          );
          })}
          <button onClick={onCreate} style={{border:"none", boxShadow:"0 1px 3px rgba(0,0,0,.06), 0 0 0 1px rgba(0,0,0,.06) inset, 0 0 0 1px rgba(0,0,0,.04)", borderRadius:16, padding:14, display:"grid", placeItems:"center", gap:8, minHeight:160, background:"var(--soft)"}}>
            <span style={{width:36, height:36, borderRadius:10, background:"var(--card)", display:"grid", placeItems:"center", boxShadow:"0 1px 3px rgba(0,0,0,.08)"}}>+</span>
            <b style={{fontSize:13}}>Create bot</b>
            <small style={{color:"var(--muted)", fontSize:12}}>Handle a specific task</small>
          </button>
        </div>
      </div>
    </section>
  );
}
