import Link from "next/link";

export default function Welcome() {
  return (
    <main className="relative flex flex-col items-center justify-center min-h-screen px-6 py-12 overflow-x-hidden">
      {/* Atmospheric Background */}
      <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-[#ff8f77]/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-5%] w-[400px] h-[400px] bg-[#ff6a9e]/5 rounded-full blur-[100px] pointer-events-none" />

      {/* Logo */}
      <div className="mb-12 text-center">
        <span className="font-headline text-2xl font-black tracking-tighter text-white">
          Luminous <span className="bg-gradient-to-r from-[#ff8f77] to-[#ff775b] bg-clip-text text-transparent">Obsidian</span>
        </span>
      </div>

      {/* Hero */}
      <section className="max-w-6xl w-full flex flex-col items-center text-center">
        <h1 className="font-headline text-5xl md:text-7xl font-extrabold tracking-tight mb-6" style={{ textShadow: "0 0 20px rgba(255, 143, 119, 0.4)" }}>
          Welcome to the <br />
          <span className="bg-gradient-to-r from-[#ff8f77] via-[#ff7255] to-[#ff6a9e] bg-clip-text text-transparent">Command Center</span>
        </h1>
        <p className="text-[#adaaaa] text-lg md:text-xl max-w-2xl mb-12">
          Gain total clarity over your digital ecosystem. Track, manage, and optimize every subscription from one obsidian-tinted window.
        </p>

        {/* Dashboard Preview Card */}
        <div className="relative w-full max-w-5xl mb-20 group">
          <div className="absolute -inset-1 bg-gradient-to-r from-[#ff8f77]/20 to-[#ff6a9e]/20 rounded-[2.5rem] blur opacity-75 group-hover:opacity-100 transition duration-1000" />
          <div className="glass-panel relative rounded-[2rem] overflow-hidden shadow-[0px_20px_40px_rgba(0,0,0,0.6)] border border-[#484848]/10">
            {/* Window Chrome */}
            <div className="flex items-center gap-2 px-6 py-4 border-b border-[#484848]/10 bg-[#262626]/30">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-[#d7383b]/40" />
                <div className="w-3 h-3 rounded-full bg-[#e99210]/40" />
                <div className="w-3 h-3 rounded-full bg-[#ff7255]/40" />
              </div>
              <div className="mx-auto bg-[#131313] px-4 py-1 rounded-full text-xs text-[#adaaaa] tracking-widest uppercase">luminous_obsidian_v1.0</div>
            </div>
            {/* Preview Content */}
            <div className="p-8 grid grid-cols-12 gap-6">
              <div className="col-span-12 md:col-span-4 space-y-6">
                <div className="p-6 rounded-2xl bg-[#1f2020]/50 text-left">
                  <p className="text-[#adaaaa] text-xs uppercase tracking-widest mb-1">Monthly Burn</p>
                  <h3 className="font-headline text-3xl font-bold">$142.50</h3>
                  <div className="mt-4 h-1 w-full bg-[#262626] rounded-full overflow-hidden">
                    <div className="h-full bg-[#ff8f77] w-2/3 shadow-[0_0_8px_rgba(255,143,119,0.5)]" />
                  </div>
                </div>
                <div className="p-6 rounded-2xl bg-[#1f2020]/50 text-left">
                  <p className="text-[#adaaaa] text-xs uppercase tracking-widest mb-1">Subscriptions</p>
                  <div className="flex -space-x-2 mt-3">
                    {[
                      { icon: "play_circle", color: "text-[#ff8f77]" },
                      { icon: "music_note", color: "text-[#ff6a9e]" },
                      { icon: "cloud", color: "text-[#ffb152]" },
                    ].map((s, i) => (
                      <div key={i} className="w-8 h-8 rounded-full bg-[#2c2c2c] flex items-center justify-center border-2 border-[#1f2020]">
                        <span className={`material-symbols-outlined text-[16px] ${s.color}`}>{s.icon}</span>
                      </div>
                    ))}
                    <div className="w-8 h-8 rounded-full bg-[#2c2c2c] flex items-center justify-center border-2 border-[#1f2020] text-[10px] font-bold">+9</div>
                  </div>
                </div>
              </div>
              <div className="col-span-12 md:col-span-8">
                <div className="h-full min-h-[240px] rounded-2xl overflow-hidden relative bg-gradient-to-br from-[#ff8f77]/10 via-[#131313] to-[#ff6a9e]/5 flex items-end">
                  <div className="p-6 text-left">
                    <span className="text-[#ff8f77] font-headline font-bold text-sm">Active Insight</span>
                    <p className="text-white text-lg font-medium leading-tight">Optimization available: Save $24/mo on Adobe Creative Cloud</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col md:flex-row gap-6 mb-24">
          <Link href="/" className="bg-gradient-to-r from-[#ff8f77] to-[#ff775b] px-10 py-5 rounded-full font-headline font-bold text-white shadow-[0px_10px_30px_rgba(255,119,91,0.3)] hover:scale-105 active:scale-95 transition-all flex items-center gap-3">
            <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>account_balance</span>
            Connect Your Bank
          </Link>
          <Link href="/add" className="glass-panel border border-[#484848]/20 px-10 py-5 rounded-full font-headline font-bold text-white hover:bg-[#262626] transition-all flex items-center gap-3">
            Start Adding Subscriptions
            <span className="material-symbols-outlined">arrow_forward</span>
          </Link>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-6xl w-full mb-32">
        <div className="flex justify-between items-end mb-12 px-2">
          <div className="text-left">
            <h2 className="font-headline text-3xl font-bold mb-2">Total Control in Three Steps</h2>
            <p className="text-[#adaaaa]">Engineered for simplicity, designed for impact.</p>
          </div>
          <div className="hidden md:block h-[1px] flex-1 mx-12 bg-gradient-to-r from-[#484848]/50 to-transparent" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: "sync", color: "text-[#ff8f77]", bg: "bg-[#ff8f77]/10", step: "01", title: "Sync", desc: "Connect your accounts securely via 256-bit encrypted bank sync or manual entry. We map your spending instantly." },
            { icon: "visibility", color: "text-[#ff6a9e]", bg: "bg-[#ff6a9e]/10", step: "02", title: "Monitor", desc: "Our Luminous engine detects upcoming charges, price hikes, and redundant services before they hit your balance.", offset: true },
            { icon: "savings", color: "text-[#ffb152]", bg: "bg-[#ffb152]/10", step: "03", title: "Save", desc: "Cancel unwanted plans with one click or switch to better-priced tiers curated specifically for your usage patterns." },
          ].map((step, i) => (
            <div key={i} className={`group relative ${step.offset ? "md:mt-8" : ""}`}>
              <div className="h-full glass-panel border border-[#484848]/10 p-8 rounded-3xl transition-all duration-300 hover:bg-[#1f2020]/40">
                <div className={`w-14 h-14 rounded-2xl ${step.bg} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                  <span className={`material-symbols-outlined ${step.color} text-3xl`} style={{ fontVariationSettings: "'FILL' 1" }}>{step.icon}</span>
                </div>
                <h3 className="font-headline text-xl font-bold mb-3">{step.step}. {step.title}</h3>
                <p className="text-[#adaaaa] leading-relaxed">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="w-full max-w-6xl py-8 border-t border-[#484848]/10 flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center gap-8">
          <span className="text-[#adaaaa] text-sm">© 2026 Luminous Obsidian</span>
          <nav className="flex gap-6">
            <a className="text-[#adaaaa] hover:text-[#ff8f77] transition-colors text-sm" href="#">Privacy</a>
            <a className="text-[#adaaaa] hover:text-[#ff8f77] transition-colors text-sm" href="#">Terms</a>
          </nav>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-[#adaaaa] text-xs">TRUSTED BY 50,000+ USERS</span>
          <div className="flex gap-2">
            <div className="w-8 h-8 rounded-full bg-[#1f2020] flex items-center justify-center">
              <span className="material-symbols-outlined text-xs">shield</span>
            </div>
            <div className="w-8 h-8 rounded-full bg-[#1f2020] flex items-center justify-center">
              <span className="material-symbols-outlined text-xs">lock</span>
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
}

