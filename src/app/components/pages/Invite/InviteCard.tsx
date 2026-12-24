import { LogIn, Users } from "lucide-react";
import { useRouter } from "next/navigation";

/** What a signed-out visitor sees: the invitation and the ways to accept it. */
export function InviteCard({ groupCode }: { groupCode: string }) {
  const router = useRouter();
  const redirect = encodeURIComponent(`/invite/${groupCode}`);

  return (
    <div className='w-full max-w-2xl'>
      <div className='text-center bg-slate-900/50 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/5 p-8 sm:p-12'>
        <div className='mb-6'>
          <div className='inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-amber-500 to-orange-500 rounded-2xl mb-4 shadow-lg'>
            <Users className='w-10 h-10 text-white' />
          </div>
          <h1 className='text-3xl md:text-4xl font-bold text-white mb-3'>
            You&apos;ve Been Invited! 🎉
          </h1>
          <p className='text-lg text-slate-300 leading-relaxed mb-2'>
            A friend has invited you to join their travel group
          </p>
          <p className='text-sm text-slate-400'>
            Sign in or create an account to accept the invitation and
            start planning together
          </p>
        </div>

        <div className='flex items-center justify-center gap-2 mb-6 p-4 bg-white/5 rounded-xl border border-white/5'>
          <span className='text-sm text-slate-300'>
            Group Code:{" "}
            <span className='font-mono font-bold text-amber-400'>
              {groupCode.toUpperCase()}
            </span>
          </span>
        </div>

        <div className='flex flex-col sm:flex-row gap-4 justify-center'>
          <button
            onClick={() => router.push(`/register?redirect=${redirect}`)}
            className='px-8 py-3 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-500 bg-[length:200%_100%] hover:bg-[length:100%_100%] rounded-lg font-semibold transition-all duration-500 flex items-center justify-center gap-2 shadow-lg hover:shadow-amber-500/60 text-sm overflow-hidden group animate-gradient-shift'
          >
            <span>Sign Up to Join</span>
          </button>
          <button
            onClick={() => router.push(`/login?redirect=${redirect}`)}
            className='px-8 py-3 bg-transparent hover:bg-orange-600/10 border-2 border-orange-500 rounded-lg font-semibold transition-all duration-300 flex items-center justify-center gap-2 hover:scale-105 text-sm shadow-lg hover:shadow-orange-500/50'
          >
            <LogIn className='w-4 h-4' />
            <span>Sign In</span>
          </button>
        </div>
      </div>
    </div>
  );
}
