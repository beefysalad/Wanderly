import { cn } from "@/src/lib/utils";
import { initialsOf, paletteFor } from "./avatarUtils";
import { cssVars } from "./Kit/cssVars";

interface UserAvatarProps {
  name: string;
  /** Anything stable (email, id) so a person keeps the same colour everywhere. */
  colorKey?: string;
  imageUrl?: string | null;
  size?: "xl" | "xxl";
}

/** A round photo, or initials on a colour when there isn't one. */
export function UserAvatar({ name, colorKey, imageUrl, size }: UserAvatarProps) {
  return (
    <span className={cn("av", size)} title={name} style={cssVars({ c: paletteFor(colorKey || name) })}>
      {imageUrl ? (
        // A plain <img>: avatars come from our image storage or Google (older ones from Cloudinary), and the CSP allows them.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={imageUrl} alt='' />
      ) : (
        initialsOf(name)
      )}
    </span>
  );
}

export interface AvatarPerson {
  key: string;
  name: string;
  imageUrl?: string | null;
}

/** Overlapping avatars with a "+N" for the rest. */
export function AvatarStack({ people, max = 5 }: { people: AvatarPerson[]; max?: number }) {
  const extra = people.length - max;
  return (
    <span className='stack'>
      {people.slice(0, max).map((person) => (
        <UserAvatar key={person.key} name={person.name} colorKey={person.key} imageUrl={person.imageUrl} />
      ))}
      {extra > 0 ? (
        <span className='av' style={cssVars({ c: "#f8fafc" })}>
          +{extra}
        </span>
      ) : null}
    </span>
  );
}
