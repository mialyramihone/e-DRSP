function Line({ w = "100%", h = 12, className = "" }) {
  return (
    <div className={`animate-pulse rounded-md bg-gray-200 dark:bg-gray-700 ${className}`} style={{ width: w, height: h }} />
  );
}

function Block({ w = "100%", h = 40, className = "" }) {
  return <div className={`animate-pulse rounded-lg bg-gray-100 dark:bg-gray-800 ${className}`} style={{ width: w, height: h }} />;
}

function Circle({ size = 40, className = "" }) {
  return <div className={`animate-pulse rounded-full bg-gray-200 dark:bg-gray-700 ${className}`} style={{ width: size, height: size }} />;
}

function TableSkeleton({ rows = 8, cols = 5 }) {
  const widths = ["70%", "55%", "65%", "50%", "40%"];
  return (
    <>
      <div className="flex justify-between items-center px-4 py-2.5 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-800">
        <Line w="140px" h={10} />
        <div className="flex gap-1.5">
          <Block h={28} w="90px" />
          <Block h={28} w="90px" />
        </div>
      </div>
      <div className="px-4 py-3 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-800">
        <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
          {Array.from({ length: cols }).map((_, i) => <Line key={i} w="60%" h={10} />)}
        </div>
      </div>
      <div className="divide-y divide-gray-100 dark:divide-gray-800">
        {Array.from({ length: rows }).map((_, r) => (
          <div key={r} className="grid gap-4 px-4 py-3.5 items-center" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-gray-200 dark:bg-gray-700 shrink-0" />
              <div className="flex-1 space-y-1.5 min-w-0">
                <Line w="70%" h={11} />
                <Line w="45%" h={9} />
              </div>
            </div>
            {Array.from({ length: cols - 2 }).map((_, c) => (
              <Line key={c} w={widths[c % widths.length]} h={10} />
            ))}
            <div className="flex justify-end gap-1">
              <Block h={26} w="28px" />
              <Block h={26} w="28px" />
              <Block h={26} w="28px" />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function DashboardSkeleton() {
  return (
    <div className="p-4 space-y-3">
      <Block h={70} />
      <div className="grid grid-cols-4 gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="rounded-lg border border-gray-200 dark:border-gray-800 p-3 space-y-2">
            <div className="flex justify-between">
              <Block h={28} w="28px" />
              <Block h={16} w="40px" />
            </div>
            <Line w="50%" h={16} />
            <Line w="70%" h={10} />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-12 gap-3">
        <div className="col-span-8 rounded-lg border border-gray-200 dark:border-gray-800 p-4 space-y-3">
          <Line w="30%" h={12} />
          <Block h={220} />
        </div>
        <div className="col-span-4 rounded-lg border border-gray-200 dark:border-gray-800 p-4 space-y-3">
          <Line w="50%" h={12} />
          <Block h={220} />
        </div>
      </div>
    </div>
  );
}

function FormSkeleton({ sections = 3, fieldsPerSection = 6 }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: sections }).map((_, s) => (
        <div key={s} className="rounded-lg border border-gray-200 dark:border-gray-800 p-4 space-y-3">
          <Line w="25%" h={12} />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {Array.from({ length: fieldsPerSection }).map((_, f) => (
              <div key={f} className="space-y-1.5">
                <Line w="40%" h={9} />
                <Block h={34} />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function CardSkeleton() {
  return (
    <div className="rounded-lg border border-gray-200 dark:border-gray-800 p-4 space-y-3">
      <div className="flex items-center gap-3">
        <Circle size={36} />
        <div className="flex-1 space-y-1.5">
          <Line w="60%" h={12} />
          <Line w="40%" h={10} />
        </div>
      </div>
      <Line w="100%" h={10} />
      <Line w="80%" h={10} />
    </div>
  );
}

function ListSkeleton({ items = 5 }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: items }).map((_, i) => (
        <div key={i} className="rounded-lg border border-gray-200 dark:border-gray-800 p-3 flex items-center gap-3">
          <Circle size={32} />
          <div className="flex-1 space-y-1.5">
            <Line w="50%" h={11} />
            <Line w="30%" h={9} />
          </div>
          <Block h={26} w="60px" />
        </div>
      ))}
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Circle size={40} />
        <div className="flex-1 space-y-1.5">
          <Line w="40%" h={14} />
          <Line w="25%" h={10} />
        </div>
      </div>
      {Array.from({ length: 4 }).map((_, s) => (
        <div key={s} className="space-y-2">
          <Line w="20%" h={9} />
          {Array.from({ length: 3 }).map((_, r) => (
            <div key={r} className="flex justify-between">
              <Line w="25%" h={10} />
              <Line w="40%" h={10} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function PageSkeleton() {
  return (
    <div className="p-4 space-y-4">
      <div className="rounded-lg border border-gray-200 dark:border-gray-800 p-4 flex items-center gap-3">
        <Block h={36} w="36px" />
        <div className="flex-1 space-y-1.5">
          <Line w="30%" h={14} />
          <Line w="50%" h={10} />
        </div>
        <Block h={34} w="120px" />
      </div>
      <FormSkeleton sections={2} />
    </div>
  );
}

function TableRowsSkeleton({ rows = 8, cols = 5 }) {
  const widths = ["70%", "55%", "65%", "50%", "40%"];
  return (
    <>
      {Array.from({ length: rows }).map((_, r) => (
        <tr key={r} className="border-b border-gray-100 dark:border-gray-800 last:border-0">
          {Array.from({ length: cols }).map((_, c) => (
            <td key={c} className="px-4 py-3">
              {c === 0 ? (
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-gray-200 dark:bg-gray-700 shrink-0" />
                  <div className="flex-1 space-y-1.5 min-w-0">
                    <div className="animate-pulse rounded-md bg-gray-200 dark:bg-gray-700" style={{ width: "70%", height: 11 }} />
                    <div className="animate-pulse rounded-md bg-gray-200 dark:bg-gray-700" style={{ width: "45%", height: 9 }} />
                  </div>
                </div>
              ) : (
                <div className="animate-pulse rounded-md bg-gray-200 dark:bg-gray-700" style={{ width: widths[c % widths.length], height: 10 }} />
              )}
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}


export default function Skeleton({ variant = "card", ...props }) {
  switch (variant) {
     case "table":
      return <TableSkeleton {...props} />;
    case "table-rows":
      return <TableRowsSkeleton {...props} />;
    case "dashboard":
      return <DashboardSkeleton {...props} />;
    case "form":
      return <FormSkeleton {...props} />;
    case "list":
      return <ListSkeleton {...props} />;
    case "detail":
      return <DetailSkeleton {...props} />;
    case "page":
      return <PageSkeleton {...props} />;
    case "card":
    default:
      return <CardSkeleton {...props} />;
  }
}

export { Line as SkeletonLine, Block as SkeletonBlock, Circle as SkeletonCircle };