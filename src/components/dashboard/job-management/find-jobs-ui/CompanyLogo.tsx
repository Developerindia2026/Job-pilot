import { useState } from "react";
import { Building2 } from "lucide-react";

/*
  Company logo in a small square.
  Shows a building icon when there is no logo, or when the image fails to load.
*/
export default function CompanyLogo({ logo }: { logo: string }) {
  const [failed, setFailed] = useState(false);

  if (!logo || failed) {
    return (
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300">
        <Building2 size={20} />
      </span>
    );
  }

  // White background in both themes, because most logos are made for white
  return (
    <img
      src={logo}
      alt=""
      onError={() => setFailed(true)}
      className="size-11 shrink-0 rounded-xl border border-white/10 bg-always-white object-contain p-1"
    />
  );
}
