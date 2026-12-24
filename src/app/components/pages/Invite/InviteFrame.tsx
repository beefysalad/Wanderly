import type { ReactNode } from "react";
import Footer from "../../shared/Footer";
import Header from "../../shared/Header";

/** The invite page's background, header and footer around one centred card. */
export function InviteFrame({ children }: { children: ReactNode }) {
  return (
    <main className='min-h-screen bg-slate-950 text-white relative flex flex-col'>
      <div className='absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none'>
        <div className='absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-500/10 rounded-full blur-3xl animate-pulse-glow'></div>
        <div className='absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-amber-500/10 rounded-full blur-3xl animate-pulse-glow delay-1000'></div>
      </div>
      <div className='relative z-10 flex-1 flex flex-col'>
        <Header />
        <div className='flex-1 flex items-center justify-center p-4 py-8'>{children}</div>
        <Footer />
      </div>
    </main>
  );
}
