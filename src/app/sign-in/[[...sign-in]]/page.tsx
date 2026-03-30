import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <div className="flex min-h-[calc(100vh-5rem)] items-center justify-center px-6 py-24">
      <SignIn
        appearance={{
          elements: {
            rootBox: "mx-auto",
            card: "bg-[#12121a] border border-white/10 shadow-2xl",
            headerTitle: "text-white",
            headerSubtitle: "text-zinc-400",
            socialButtonsBlockButton:
              "bg-white/5 border border-white/10 text-white hover:bg-white/10",
            formFieldLabel: "text-zinc-300",
            formFieldInput:
              "bg-white/5 border-white/10 text-white placeholder:text-zinc-500",
            footerActionLink: "text-blue-500 hover:text-blue-400",
            formButtonPrimary:
              "bg-gradient-to-r from-blue-500 to-violet-500 hover:from-blue-600 hover:to-violet-600",
          },
        }}
      />
    </div>
  );
}
