/** Fundo em tons de cinza: dá ao vidro luz e forma para refratar. */
export default function AppBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-surface">
      <div className="app-wallpaper absolute inset-0" />
    </div>
  );
}