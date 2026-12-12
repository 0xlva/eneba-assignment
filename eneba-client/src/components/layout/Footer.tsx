export default function Footer() {
  return (
    <footer className="w-full bg-[#160638] border-t border-white/10">
      <div className="max-w-page mx-auto px-4 py-6 text-center text-xs text-white/60 space-y-1">
        <p>© {new Date().getFullYear()} ENEBA. Visos teisės saugomos.</p>
        <p className="text-white/45">
          Skaitmeninių žaidimų ir e. dovanų kortelių prekyvietė · Lietuvių | EUR
        </p>
      </div>
    </footer>
  );
}
