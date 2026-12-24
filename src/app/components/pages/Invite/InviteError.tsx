import { useRouter } from "next/navigation";

export function InviteError({ message }: { message: string }) {
  const router = useRouter();

  return (
    <div className='text-center bg-slate-900/50 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/5 p-6 sm:p-8 max-w-md'>
      <div className='w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-500/30'>
        <span className='text-3xl'>😞</span>
      </div>
      <h2 className='text-xl font-bold text-white mb-2'>Error</h2>
      <p className='text-slate-300 mb-6'>{message}</p>
      <button
        onClick={() => router.push("/dashboard")}
        className='px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-xl transition-all font-semibold shadow-lg hover:shadow-xl'
      >
        Go to Dashboard
      </button>
    </div>
  );
}
