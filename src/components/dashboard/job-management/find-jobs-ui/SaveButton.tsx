import { Bookmark } from "lucide-react";

/*
  Bookmark button. Used on the job cards and in the job details.
*/
type SaveButtonProps = {
  saved: boolean;
  onClick: () => void;
};

export default function SaveButton({ saved, onClick }: SaveButtonProps) {
  return (
    <button
      type="button"
      aria-label={saved ? "Remove from saved" : "Save job"}
      onClick={(event) => {
        event.stopPropagation(); // on a card: save the job without opening it
        onClick();
      }}
      className={`shrink-0 rounded-lg p-2 transition hover:bg-white/10 ${
        saved ? "text-violet-400" : "text-slate-500 hover:text-white"
      }`}
    >
      <Bookmark size={18} fill={saved ? "currentColor" : "none"} />
    </button>
  );
}
