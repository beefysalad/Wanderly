import { BtnLink } from "../../shared/Kit/Button";
import { VibePicture } from "../../shared/Kit/art/VibePicture";

/** What a signed-out visitor sees: the invitation and the ways to accept it. */
export function InviteCard({ groupCode }: { groupCode: string }) {
  const redirect = encodeURIComponent(`/invite/${groupCode}`);

  return (
    <div className='tkt split'>
      <VibePicture scheme='blue' />
      <div>
        <p>A friend invited you to</p>
        <h1 className='big md'>Plan a trip together</h1>
        <p>Sign in or create an account to accept, and start planning together.</p>
        <p className='codebig'>{groupCode.toUpperCase()}</p>
        <div className='row'>
          <BtnLink tone='navy' href={`/register?redirect=${redirect}`}>
            Sign up to join
          </BtnLink>
          <BtnLink tone='line' href={`/login?redirect=${redirect}`}>
            Sign in
          </BtnLink>
        </div>
      </div>
    </div>
  );
}
