"use client";
import { useTheme } from "@/components/theme/ThemeProvider";

// Shop icons — copied from shop.html (filled variants)
function IconHome({ active }: { active?: boolean }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ width: 24, height: 24 }}>
      <path
        d="M12.4919 1.79131C12.1691 1.70937 11.8309 1.70937 11.508 1.79131C11.1337 1.88631 10.813 2.11797 10.5574 2.30261L10.4865 2.35369L1.91784 8.48811C1.46877 8.8096 1.36536 9.43427 1.68685 9.88333C2.00834 10.3324 2.633 10.4358 3.08207 10.1143L3.99997 9.45718L3.99997 15.2413C3.99995 16.0463 3.99994 16.7106 4.04416 17.2518C4.09009 17.8139 4.18865 18.3306 4.43594 18.816C4.81944 19.5686 5.43136 20.1805 6.18401 20.564C6.66934 20.8113 7.18604 20.9099 7.74814 20.9558C8.28933 21 8.95368 21 9.75864 21H14.2413C15.0463 21 15.7106 21 16.2518 20.9558C16.8139 20.9099 17.3306 20.8113 17.8159 20.564C18.5686 20.1805 19.1805 19.5686 19.564 18.816C19.8113 18.3306 19.9098 17.8139 19.9558 17.2518C20 16.7106 20 16.0463 20 15.2413V9.45718L20.9179 10.1143C21.3669 10.4358 21.9916 10.3324 22.3131 9.88333C22.6346 9.43427 22.5312 8.8096 22.0821 8.48811L13.5135 2.35369L13.4425 2.30261C13.187 2.11797 12.8663 1.88631 12.4919 1.79131Z"
        fill="currentColor"
      />
    </svg>
  );
}
function IconGrid() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ width: 24, height: 24 }}>
      <path
        d="M4.28174 11.1675C3.5083 11.1675 2.92822 10.9777 2.5415 10.5981C2.16195 10.2114 1.97217 9.61702 1.97217 8.81494V4.32471C1.97217 3.52979 2.16195 2.93896 2.5415 2.55225C2.92822 2.16553 3.5083 1.97217 4.28174 1.97217H8.84717C9.62061 1.97217 10.2007 2.16553 10.5874 2.55225C10.9741 2.93896 11.1675 3.52979 11.1675 4.32471V8.81494C11.1675 9.61702 10.9741 10.2114 10.5874 10.5981C10.2007 10.9777 9.62061 11.1675 8.84717 11.1675H4.28174ZM15.1528 11.1675C14.3794 11.1675 13.7993 10.9777 13.4126 10.5981C13.0259 10.2114 12.8325 9.61702 12.8325 8.81494V4.32471C12.8325 3.52979 13.0259 2.93896 13.4126 2.55225C13.7993 2.16553 14.3794 1.97217 15.1528 1.97217H19.7183C20.4917 1.97217 21.0682 2.16553 21.4478 2.55225C21.8345 2.93896 22.0278 3.52979 22.0278 4.32471V8.81494C22.0278 9.61702 21.8345 10.2114 21.4478 10.5981C21.0682 10.9777 20.4917 11.1675 19.7183 11.1675H15.1528ZM4.28174 22.0278C3.5083 22.0278 2.92822 21.8345 2.5415 21.4478C2.16195 21.0682 1.97217 20.4774 1.97217 19.6753V15.1958C1.97217 14.4009 2.16195 13.8101 2.5415 13.4233C2.92822 13.0366 3.5083 12.8433 4.28174 12.8433H8.84717C9.62061 12.8433 10.2007 13.0366 10.5874 13.4233C10.9741 13.8101 11.1675 14.4009 11.1675 15.1958V19.6753C11.1675 20.4774 10.9741 21.0682 10.5874 21.4478C10.2007 21.8345 9.62061 22.0278 8.84717 22.0278H4.28174ZM15.1528 22.0278C14.3794 22.0278 13.7993 21.8345 13.4126 21.4478C13.0259 21.0682 12.8325 20.4774 12.8325 19.6753V15.1958C12.8325 14.4009 13.0259 13.8101 13.4126 13.4233C13.7993 13.0366 14.3794 12.8433 15.1528 12.8433H19.7183C20.4917 12.8433 21.0682 13.0366 21.4478 13.4233C21.8345 13.8101 22.0278 14.4009 22.0278 15.1958V19.6753C22.0278 20.4774 21.8345 21.0682 21.4478 21.4478C21.0682 21.8345 20.4917 22.0278 19.7183 22.0278H15.1528Z"
        fill="currentColor"
      />
    </svg>
  );
}
function IconCart() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ width: 24, height: 24 }}>
      <path
        d="M7.2207 20.0986C8.244 20.0988 9.07399 20.9289 9.07422 21.9521C9.0741 22.9755 8.24407 23.8055 7.2207 23.8057C6.1974 23.8055 5.36731 22.9755 5.36719 21.9521C5.36742 20.9289 6.19747 20.0988 7.2207 20.0986ZM17.7764 20.0986C18.7997 20.0988 19.6297 20.9289 19.6299 21.9521C19.6298 22.9755 18.7997 23.8055 17.7764 23.8057C16.7531 23.8055 15.923 22.9755 15.9229 21.9521C15.9231 20.9289 16.7531 20.0988 17.7764 20.0986ZM4.34082 1.19824C4.78369 1.23766 5.15287 1.56749 5.23535 2.01172L5.88672 5.52441H19.5928C20.8152 5.52463 21.7515 6.61231 21.5703 7.82129L20.502 14.9443C20.2083 16.9022 18.5265 18.3512 16.5469 18.3516H9.5918C7.66976 18.3516 6.01889 16.9841 5.66113 15.0957L4.07324 6.71094L4.07227 6.70703L3.41992 3.19434H1.00391C0.451621 3.19434 0.00390625 2.74662 0.00390625 2.19434C0.00390625 1.64205 0.451621 1.19434 1.00391 1.19434H4.25195L4.34082 1.19824Z"
        fill="currentColor"
      />
    </svg>
  );
}
function IconTag() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ width: 24, height: 24 }}>
      <path
        d="M10.6719 2C11.4674 2.00008 12.2304 2.31637 12.793 2.87891L20.793 10.8789C21.9643 12.0504 21.9643 13.9496 20.793 15.1211L15.1211 20.793C13.9496 21.9643 12.0504 21.9643 10.8789 20.793L2.87891 12.793C2.31637 12.2304 2.00008 11.4674 2 10.6719V6.32812C2.00008 5.53258 2.31637 4.76957 2.87891 4.20703L4.20703 2.87891C4.76957 2.31637 5.53258 2.00008 6.32812 2H10.6719ZM8 6C6.89543 6 6 6.89543 6 8C6 9.10457 6.89543 10 8 10C9.10457 10 10 9.10457 10 8C10 6.89543 9.10457 6 8 6Z"
        fill="currentColor"
      />
    </svg>
  );
}
function IconBox() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ width: 24, height: 24 }}>
      <path
        d="M15.9297 3C16.9327 3.00002 17.8694 3.50136 18.4258 4.33594L20.4961 7.44141C20.8246 7.93419 21 8.51322 21 9.10547V17C21 19.2091 19.2091 21 17 21H7C4.79086 21 3 19.2091 3 17V9.10547C3.00002 8.51322 3.17539 7.93419 3.50391 7.44141L5.57422 4.33594C6.13061 3.50136 7.06727 3.00002 8.07031 3H15.9297ZM12 4C11.4477 4 11 4.44772 11 5V8H6C5.44772 8 5 8.44772 5 9C5 9.55228 5.44772 10 6 10H18C18.5523 10 19 9.55228 19 9C19 8.44772 18.5523 8 18 8H13V5C13 4.44772 12.5523 4 12 4Z"
        fill="currentColor"
      />
    </svg>
  );
}
function IconHeart() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ width: 24, height: 24 }}>
      <path
        fill="currentColor"
        d="M12.315 5.204a5.584 5.584 0 0 1 7.729-.291l.212.198.009.008.076.077.008.008c2.17 2.227 2.2 5.807.09 8.071l-.007.008-.076.08-.007.007-7.633 7.828a1 1 0 0 1-1.432 0L3.651 13.37c-2.201-2.258-2.201-5.908 0-8.166a5.586 5.586 0 0 1 8.034 0l.315.323z"
      />
    </svg>
  );
}

export function Sidebar({
  onShowBoard,
  onToast,
  bots,
  onBotClick,
  onAddBot,
  activeView,
}: {
  onShowBoard: () => void;
  onToast: (m: string) => void;
  bots?: { id: string; name: string }[];
  onBotClick?: (id: string) => void;
  onAddBot?: () => void;
  activeView?: "board" | "bots" | "chat";
}) {
  const { resolved, toggle } = useTheme();
  const handleChat = () => {
    const el = document.querySelector<HTMLElement>(".chat-wrap");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "nearest" });
    else onToast("Chat — focus");
    // ensure board visible? keep as is
  };
  return (
    <div className="shop-nav" aria-label="Shop navigation">
      {/* Logo — desktop only like shop.html ShopLogoLink 56px pill */}
      <div className="shop-logo">
        <a aria-label="Home" className="shop-logo-link" href="#" onClick={(e) => { e.preventDefault(); onShowBoard(); }}>
          <span className="shop-logo-pill" />
          <span className="shop-logo-icon">
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
              <path
                d="M13.56 0C9.92 0 6.51 1.15 4.06 2.81C3.89 2.93 3.83 3.16 3.94 3.34L6.89 8.54C7 8.73 7.23 8.80 7.41 8.68C9.27 7.53 11.40 6.92 13.57 6.94C19.42 6.94 23.72 11.20 23.72 16.83C23.72 21.63 20.28 25.18 15.91 25.18C12.36 25.18 9.89 23.05 9.89 20.03C9.89 18.30 10.60 16.88 12.45 15.88C12.65 15.78 12.72 15.53 12.60 15.34L9.81 10.47C9.72 10.31 9.53 10.24 9.36 10.30C5.62 11.73 3 15.18 3 19.80C3 26.78 8.39 32 15.91 32C24.69 32 31 25.72 31 16.71C31 7.06 23.66 0 13.56 0Z"
                fill="currentColor"
              />
            </svg>
          </span>
        </a>
      </div>

      {/* Primary pill — 5 icons: Board(Chat) Tasks Calendar Bots  like shop Home/Grid/Cart/Tag/Box */}
      <nav className="shop-pill shop-pill-primary" aria-label="Main">
        <button
          className={`shop-pill-btn ${activeView === "board" || !activeView ? "active" : ""}`}
          aria-label="Board"
          title="Board"
          aria-current={activeView === "board" || !activeView ? "page" : undefined}
          onClick={onShowBoard}
        >
          <IconHome active />
        </button>
        <button className={`shop-pill-btn ${activeView === "chat" ? "active" : ""}`} aria-label="Chat" title="Chat" onClick={handleChat}>
          <IconGrid />
        </button>
        <button className="shop-pill-btn" aria-label="Tasks" title="Tasks" onClick={() => onToast("Tasks — coming soon")}>
          <IconCart />
        </button>
        <button className="shop-pill-btn" aria-label="Calendar" title="Calendar" onClick={() => onToast("Calendar — coming soon")}>
          <IconTag />
        </button>
        <button
          className={`shop-pill-btn ${activeView === "bots" ? "active" : ""}`}
          aria-label="Bots"
          title="Bots"
          onClick={() => (onAddBot ? onAddBot() : onToast("Bots — coming soon"))}
        >
          <IconBox />
        </button>
        {/* Mobile-only Sign in inside primary pill like shop lg:hidden */}
        <button className="shop-pill-btn shop-pill-signin-mobile" aria-label="Sign in" onClick={() => onToast("Sign in — coming soon")}>
          <span className="shop-signin-text">Sign in</span>
        </button>
      </nav>

      {/* Account pill — Heart + Theme + Sign in (desktop) */}
      <nav className="shop-pill shop-pill-account" aria-label="Account">
        <button className="shop-pill-btn" aria-label="Favorites" title="Favorites" onClick={() => onToast("Saved — coming soon")}>
          <IconHeart />
        </button>
        <button className="shop-pill-btn" aria-label={resolved === "dark" ? "Light" : "Dark"} title={resolved === "dark" ? "Light" : "Dark"} onClick={toggle}>
          {resolved === "dark" ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="5" />
              <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            </svg>
          )}
        </button>
        <button className="shop-pill-btn shop-signin-btn" aria-label="Sign in" title="Sign in" onClick={() => onToast("Sign in — coming soon")}>
          <span className="shop-avatar">A</span>
        </button>
      </nav>
    </div>
  );
}
