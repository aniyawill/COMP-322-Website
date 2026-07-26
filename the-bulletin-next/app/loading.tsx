// Shows while a page is loading
export default function Loading() {
  return (
    <div className="flex flex-col gap-3">
      {[1, 2, 3].map(i => (
        <div key={i} className="bg-white border border-gray-200 rounded-xl p-4 flex gap-4 animate-pulse">
          <div className="flex flex-col items-center gap-1 min-w-[36px]">
            <div className="w-8 h-7 bg-gray-200 rounded" />
            <div className="w-6 h-4 bg-gray-200 rounded" />
            <div className="w-8 h-7 bg-gray-200 rounded" />
          </div>
          <div className="flex-1">
            <div className="h-3 bg-gray-200 rounded w-1/4 mb-3" />
            <div className="h-5 bg-gray-200 rounded w-3/4 mb-2" />
            <div className="h-3 bg-gray-200 rounded w-full" />
          </div>
        </div>
      ))}
    </div>
  )
}