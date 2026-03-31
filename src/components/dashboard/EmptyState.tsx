export default function EmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-12 text-center">
      <p className="text-zinc-400">{message}</p>
    </div>
  );
}
