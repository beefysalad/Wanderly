import { AppRoot } from "../AppShell/AppRoot";
import { Skeleton } from "../Kit/Skeleton";

/** The page outline shown while something loads. `fullScreen` is for outside the app's own frame. */
export default function LoadingState({ fullScreen = false }: { fullScreen?: boolean }) {
  if (!fullScreen) return <Skeleton />;
  return (
    <AppRoot>
      <main className='view solo'>
        <div className='body flush'>
          <Skeleton />
        </div>
      </main>
    </AppRoot>
  );
}
