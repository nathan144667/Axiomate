import Image from "next/image";

interface ProfileViewProps {
  fullName: string | null;
  email: string;
  imageUrl: string;
  createdAt: Date | null;
}

export default function ProfileView({ fullName, email, imageUrl, createdAt }: ProfileViewProps) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur">
      <div className="flex items-center gap-5 mb-6">
        <Image
          src={imageUrl}
          alt={fullName ?? "Avatar"}
          width={80}
          height={80}
          className="rounded-full"
        />
        <div>
          <h2 className="text-xl font-semibold text-white">{fullName ?? "Client"}</h2>
          <p className="text-sm text-zinc-400">{email}</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-white/10 bg-white/5 p-4">
          <p className="text-xs text-zinc-500 mb-1">Email</p>
          <p className="text-sm text-zinc-300">{email}</p>
        </div>
        {createdAt && (
          <div className="rounded-lg border border-white/10 bg-white/5 p-4">
            <p className="text-xs text-zinc-500 mb-1">Membre depuis</p>
            <p className="text-sm text-zinc-300">
              {new Intl.DateTimeFormat("fr-FR", { dateStyle: "long" }).format(createdAt)}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
