import type { Metadata } from "next";
import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import ProfileView from "@/components/dashboard/ProfileView";

export const metadata: Metadata = {
  title: "Mon Profil — Axiomate",
  description: "Vos informations personnelles.",
};

export default async function ProfilPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  const user = await currentUser();

  if (!user) {
    redirect("/sign-in");
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-2">
        Mon{" "}
        <span className="bg-gradient-to-r from-blue-500 via-violet-500 to-cyan-500 bg-clip-text text-transparent">
          Profil
        </span>
      </h1>
      <p className="text-zinc-400 mb-8">
        Vos informations personnelles.
      </p>

      <ProfileView
        fullName={user.fullName}
        email={user.primaryEmailAddress?.emailAddress ?? ""}
        imageUrl={user.imageUrl}
        createdAt={user.createdAt ? new Date(user.createdAt) : null}
      />
    </div>
  );
}
