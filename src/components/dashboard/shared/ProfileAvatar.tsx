import { getInitials } from './sampleData';

/*
  Round user picture. Shows the initials when there is no photo.
  Set the size with className, e.g. <ProfileAvatar className="size-9 text-sm" ... />
*/
type ProfileAvatarProps = {
  fullName: string;
  photo: string;
  className: string;
};

export default function ProfileAvatar({ fullName, photo, className }: ProfileAvatarProps) {
  if (photo) {
    return <img src={photo} alt="" className={`shrink-0 rounded-full object-cover ${className}`} />;
  }

  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-full bg-linear-to-br from-indigo-500 to-fuchsia-500 font-bold text-white ${className}`}
    >
      {getInitials(fullName)}
    </span>
  );
}
