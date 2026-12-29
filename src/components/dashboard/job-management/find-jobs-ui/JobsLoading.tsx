import { card } from "../../shared/styles";

/*
  Grey boxes in the shape of the results, shown while the jobs are loading.
*/
const box = "rounded-md bg-white/[0.08]";

export default function JobsLoading() {
  return (
    <div className="grid animate-pulse gap-4 xl:grid-cols-2" aria-hidden="true">
      <div className="space-y-3">
        {[1, 2, 3, 4].map((item) => (
          <div key={item} className={`${card} p-4 sm:p-5`}>
            <div className="flex gap-3">
              <div className={`${box} size-11 shrink-0`} />
              <div className="flex-1 space-y-2">
                <div className={`${box} h-4 w-2/3`} />
                <div className={`${box} h-3 w-1/3`} />
                <div className={`${box} h-3 w-1/4`} />
              </div>
            </div>
            <div className={`${box} mt-5 h-3 w-full`} />
            <div className={`${box} mt-2 h-3 w-4/5`} />
          </div>
        ))}
      </div>

      {/* the details panel is only next to the list on desktop */}
      <div className={`${card} hidden space-y-4 p-6 xl:block`}>
        <div className={`${box} h-6 w-3/4`} />
        <div className={`${box} h-4 w-1/3`} />
        <div className={`${box} h-10 w-1/2`} />
        <div className={`${box} h-40 w-full`} />
      </div>
    </div>
  );
}
