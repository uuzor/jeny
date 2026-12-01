"use client";
import { GrokBotIcon } from "@/components/sidebar/Sidebar.sub";
import type { Bot } from "./types";

export function BotDetail({ bot, onBack, onOpenChat }: { bot: Bot; onBack: () => void; onOpenChat: () => void }) {
  return (
    <section className="aip-card aip-app" aria-label={`Bot ${bot.name}`}>
      <div className="aip-bar">
        <button className="aip-tg" onClick={onBack} aria-label="Back to bots"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M15 18l-6-6 6-6"/></svg></button>
        <span className="aip-crumb"><b>{bot.name}</b> <small style={{color:"var(--muted)"}}>· @{bot.handle}</small></span>
        <span className="aip-sp"/>
        <button className="aip-tg" onClick={onOpenChat} title="Open chat"> <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M4.5 12a7.5 7.5 0 1 1 3 6l-3.5 1 1-3.2"/><path d="M12 8.5v3.5l2.2 1.4"/></svg></button>
      </div>
      <div className="aip-main" style={{display:"flex", gap:0}}>
        {/* left: identity + tools/automations */}
        <div style={{flex:"0 0 320px", borderRight:"1px solid var(--line)", padding:16, display:"flex", flexDirection:"column", gap:16, overflow:"auto"}}>
          <div style={{display:"flex", gap:12, alignItems:"center"}}>
            <span style={{width:56, height:56, borderRadius:16, background:"var(--soft)", display:"grid", placeItems:"center", overflow:"hidden"}}><GrokBotIcon size={56} /></span>
            <div>
              <b style={{fontSize:16}}>{bot.name}</b>
              <div style={{fontSize:12, color:"var(--muted)"}}>@{bot.handle} · {bot.runs} runs</div>
              <div style={{marginTop:4, display:"inline-flex", gap:6}}><span style={{fontSize:11, padding:"3px 8px", borderRadius:999, background:"#e6f4ea", color:"#137333", border:"1px solid #c8e6c9"}}>Active</span><span style={{fontSize:11, padding:"3px 8px", borderRadius:999, border:"1px solid var(--line)"}}>Playful</span></div>
            </div>
          </div>
          <p style={{fontSize:13, color:"var(--text)", lineHeight:1.6}}>{bot.description}</p>
          <div>
            <h4 style={{fontSize:12, fontWeight:600, letterSpacing:.4, color:"var(--muted)", marginBottom:8}}>TOOLS · {bot.tools.length}</h4>
            <div style={{display:"flex", flexDirection:"column", gap:8}}>
              {bot.tools.map(t => (
                <div key={t.id} style={{display:"flex", gap:10, alignItems:"center", padding:"10px 12px", borderRadius:12, background: t.connected ? "var(--card)" : "var(--soft)", border:"1px solid var(--line)"}}>
                  <span style={{width:28, height:28, borderRadius:8, background: t.connected ? "var(--soft)" : "var(--card)", border:"1px solid var(--line)", display:"grid", placeItems:"center", fontSize:12}}>{t.icon}</span>
                  <b style={{fontSize:13, flex:1}}>{t.name}</b>
                  <span style={{width:8, height:8, borderRadius:4, background: t.connected ? "#18a957" : "#d6d6d6"}}/>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h4 style={{fontSize:12, fontWeight:600, letterSpacing:.4, color:"var(--muted)", marginBottom:8}}>AUTOMATIONS · {bot.automations.length}</h4>
            <div style={{display:"flex", flexDirection:"column", gap:8}}>
              {bot.automations.map(a => (
                <div key={a.id} style={{padding:"10px 12px", borderRadius:12, background:"var(--card)", border:"1px solid var(--line)", display:"flex", flexDirection:"column", gap:4}}>
                  <b style={{fontSize:13}}>{a.name}</b>
                  <small style={{color:"var(--muted)", fontSize:12}}>{a.trigger} · {a.runs} runs {a.active ? "• Active" : "• Paused"}</small>
                </div>
              ))}
            </div>
          </div>
          <button onClick={onOpenChat} style={{marginTop:"auto", height:36, borderRadius:10, background:"var(--ink)", color:"var(--card)", fontWeight:600}}>Open chat with {bot.name}</button>
        </div>
        {/* right: chat preview (normal chat) */}
        <div style={{flex:1, minWidth:0, background:"var(--soft)", display:"grid", placeItems:"center", padding:16}}>
          <div style={{width:"100%", maxWidth:560, background:"var(--card)", border:"1px solid var(--line)", borderRadius:18, overflow:"hidden", display:"flex", flexDirection:"column", minHeight:420}}>
            <div style={{height:48, borderBottom:"1px solid var(--line)", display:"flex", alignItems:"center", gap:8, padding:"0 14px"}}>
              <span style={{width:24, height:24, borderRadius:8, background:"var(--soft)", display:"grid", placeItems:"center"}}>💬</span>
              <b style={{fontSize:13}}>Chat with {bot.name}</b>
              <span style={{flex:1}}/>
              <span style={{fontSize:11, color:"var(--muted)"}}>Normal chat</span>
            </div>
            <div style={{padding:16, display:"flex", flexDirection:"column", gap:10}}>
              <div style={{alignSelf:"flex-start", background:"var(--soft)", padding:"10px 14px", borderRadius:16, maxWidth:"80%", fontSize:13}}>Hi! I handle <b>{bot.tools[0]?.name}</b> for you. What should I do?</div>
              <div style={{alignSelf:"flex-end", background:"var(--ink)", color:"var(--card)", padding:"10px 14px", borderRadius:16, maxWidth:"80%", fontSize:13}}>Summarise the key decisions</div>
              <div style={{alignSelf:"flex-start", background:"var(--soft)", padding:"10px 14px", borderRadius:16, maxWidth:"80%", fontSize:13}}>I found 2 docs and a deadline Jan 18 — want me to create a task?</div>
            </div>
            <div style={{marginTop:"auto", borderTop:"1px solid var(--line)", padding:10, display:"flex", gap:8, alignItems:"center"}}>
              <input placeholder={`Message ${bot.name}…`} style={{flex:1, height:36, borderRadius:10, border:"1px solid var(--line)", padding:"0 12px", background:"var(--card)"} as any} />
              <button style={{width:36, height:36, borderRadius:10, background:"var(--ink)", color:"var(--card)", display:"grid", placeItems:"center"}}>↑</button>
            </div>
          </div>
          <small style={{marginTop:8, color:"var(--muted)", fontSize:11}}>This is the normal chat — bot identity on left shows tools & automations</small>
        </div>
      </div>
    </section>
  );
}
