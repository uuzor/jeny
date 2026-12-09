// Instant shell for /app navigations while the auth gate streams in.
export default function AppLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading JenyAI"
      style={{ display: "grid", placeItems: "center", minHeight: "100dvh", color: "var(--muted)", fontSize: 13 }}
    >
      Loading…
    </div>
  );
}
