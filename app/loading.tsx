export default function Loading() {
  return (
    <div className="space-y-4">
      <div className="h-8 w-72 rounded-md bg-white/8" />
      <div className="grid grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-28 rounded-lg border border-white/8 bg-white/[0.03]" />
        ))}
      </div>
      <div className="h-96 rounded-lg border border-white/8 bg-white/[0.03]" />
    </div>
  );
}
