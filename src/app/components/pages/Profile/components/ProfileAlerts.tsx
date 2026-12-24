interface ProfileAlertsProps {
  error: string | null;
  uploadError: string | null;
}

export function ProfileAlerts({ error, uploadError }: ProfileAlertsProps) {
  if (!error && !uploadError) return null;

  return (
    <div className='flex flex-col gap-2'>
      {error && (
        <div className='rounded-xl border border-[rgba(248,113,113,.3)] bg-[rgba(248,113,113,.08)] px-4 py-3 text-sm text-[#fecaca]'>
          {error}
        </div>
      )}
      {uploadError && (
        <div className='rounded-xl border border-[rgba(245,158,11,.3)] bg-[rgba(245,158,11,.08)] px-4 py-3 text-sm text-[#fde68a]'>
          {uploadError}
        </div>
      )}
    </div>
  );
}
