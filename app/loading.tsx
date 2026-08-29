export default function Loading() {
  return (
    <div className="h-screen flex items-center justify-center bg-[#f8fafc] dark:bg-[#0a0a0f]" aria-label="Loading">
      <div className="text-center">
        <div className="w-10 h-10 rounded-xl skeleton mx-auto mb-4" aria-hidden="true" />
        <div className="h-3 w-24 skeleton rounded-full mx-auto mb-2" />
        <div className="h-2 w-32 skeleton rounded-full mx-auto" />
      </div>
    </div>
  );
}
