import { createClient } from "@/lib/supabase/server";
import { signInWithTwitter, signOut } from "@/app/actions/auth";
import Link from "next/link";

export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white flex flex-col">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 border-b border-white/10">
        <span className="font-bold text-lg tracking-tight">BallerMarket</span>
        <div className="flex items-center gap-4">
          {user ? (
            <>
              <Link
                href="/market"
                className="text-sm text-white/70 hover:text-white transition-colors"
              >
                Market
              </Link>
              <Link
                href="/portfolio"
                className="text-sm text-white/70 hover:text-white transition-colors"
              >
                Portfolio
              </Link>
              <form action={signOut}>
                <button className="text-sm text-white/50 hover:text-white transition-colors">
                  Sign out
                </button>
              </form>
            </>
          ) : (
            <form action={signInWithTwitter}>
              <button className="bg-white text-black text-sm font-semibold px-4 py-2 rounded-full hover:bg-white/90 transition-colors">
                Sign in with X
              </button>
            </form>
          )}
        </div>
      </nav>

      {/* Hero */}
      <section className="flex-1 flex flex-col items-center justify-center text-center px-6 py-24 gap-8">
        <div className="inline-block bg-green-500/10 text-green-400 text-xs font-semibold px-3 py-1 rounded-full border border-green-500/20 mb-2">
          Premier League · Live Prices
        </div>
        <h1 className="text-5xl sm:text-7xl font-black tracking-tighter max-w-3xl leading-none">
          The stock market for football Twitter.
        </h1>
        <p className="text-white/50 text-lg max-w-xl">
          Buy shares in your favourite players. Watch the price move after every
          match. Flex your portfolio on X.
        </p>
        {user ? (
          <Link
            href="/market"
            className="bg-green-500 hover:bg-green-400 text-black font-bold px-8 py-4 rounded-full text-lg transition-colors"
          >
            Go to Market
          </Link>
        ) : (
          <form action={signInWithTwitter}>
            <button className="bg-white hover:bg-white/90 text-black font-bold px-8 py-4 rounded-full text-lg transition-colors flex items-center gap-2">
              <XIcon />
              Sign in with X to start trading
            </button>
          </form>
        )}
      </section>

      {/* How it works */}
      <section className="border-t border-white/10 px-6 py-16">
        <div className="max-w-4xl mx-auto grid sm:grid-cols-3 gap-8 text-center">
          <div className="flex flex-col items-center gap-3">
            <div className="text-3xl">🔍</div>
            <h3 className="font-bold">Browse Players</h3>
            <p className="text-white/50 text-sm">
              Every Premier League player has a live stock price that moves with
              performance.
            </p>
          </div>
          <div className="flex flex-col items-center gap-3">
            <div className="text-3xl">💰</div>
            <h3 className="font-bold">Buy &amp; Sell</h3>
            <p className="text-white/50 text-sm">
              Use your coins to take positions. Price rises when others buy —
              get in early.
            </p>
          </div>
          <div className="flex flex-col items-center gap-3">
            <div className="text-3xl">📈</div>
            <h3 className="font-bold">Flex on X</h3>
            <p className="text-white/50 text-sm">
              Share your trades and portfolio to Twitter with one tap. The
              ultimate brag.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.253 5.622L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}
