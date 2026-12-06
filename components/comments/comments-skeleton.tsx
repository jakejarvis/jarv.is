import { Skeleton } from "@/components/ui/skeleton";

const CommentSkeleton = ({ lines }: { lines: number }) => (
  <div className="flex gap-3">
    <Skeleton className="mt-px size-6 shrink-0 rounded-full" />
    <div className="flex flex-1 flex-col gap-2 pt-1">
      <Skeleton className="h-3.5 w-32" />
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} className={i === lines - 1 ? "h-3.5 w-2/3" : "h-3.5 w-full"} />
      ))}
    </div>
  </div>
);

const CommentsSkeleton = () => (
  <div aria-hidden="true">
    <Skeleton className="h-[22px] w-64" />
    <div className="mt-8 flex flex-col gap-7">
      <CommentSkeleton lines={2} />
      <CommentSkeleton lines={1} />
    </div>
  </div>
);

export { CommentsSkeleton };
