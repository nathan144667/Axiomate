import Link from "next/link";
import { Show, UserButton } from "@clerk/nextjs";
import HamburgerMenu from "./HamburgerMenu";

const navLinks = [
  { href: "/", label: "Accueil" },
  { href: "/gallery", label: "Galerie" },
  { href: "/contact", label: "Contact" },
] as const;

export default function Navbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0a0a0f]/80 backdrop-blur-xl border-b border-white/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link
            href="/"
            className="text-xl font-bold bg-gradient-to-r from-blue-500 via-violet-500 to-cyan-500 bg-clip-text text-transparent"
          >
            Axiomate
          </Link>

          {/* Desktop navigation */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm text-gray-300 transition-colors hover:text-white"
              >
                {link.label}
              </Link>
            ))}

            <Show when="signed-out">
              <Link
                href="/sign-in"
                className="text-sm text-gray-400 transition-colors hover:text-white"
              >
                Se connecter
              </Link>
            </Show>

            <Show when="signed-in">
              <Link
                href="/dashboard"
                className="text-sm text-gray-300 transition-colors hover:text-white"
              >
                Mon Espace
              </Link>
              <UserButton />
            </Show>
          </div>

          {/* Mobile: hamburger + user button */}
          <div className="flex items-center gap-3 md:hidden">
            <Show when="signed-in">
              <UserButton />
            </Show>
            <HamburgerMenu />
          </div>
        </div>
      </div>
    </nav>
  );
}
