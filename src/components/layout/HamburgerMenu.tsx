"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@clerk/nextjs";

const drawerVariants = {
  closed: { x: "-100%" },
  open: { x: 0 },
} as const;

const overlayVariants = {
  closed: { opacity: 0 },
  open: { opacity: 1 },
} as const;

export default function HamburgerMenu() {
  const { isSignedIn } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const drawerRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => setIsOpen(false), []);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (drawerRef.current && !drawerRef.current.contains(e.target as Node)) {
        close();
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.body.style.overflow = "";
    };
  }, [isOpen, close]);

  return (
    <>
      {/* Hamburger button */}
      <button
        onClick={() => setIsOpen(true)}
        className="flex flex-col items-center justify-center gap-1.5 p-2"
        aria-label="Ouvrir le menu"
      >
        <span className="block h-0.5 w-6 bg-gray-300 transition-transform" />
        <span className="block h-0.5 w-6 bg-gray-300 transition-transform" />
        <span className="block h-0.5 w-6 bg-gray-300 transition-transform" />
      </button>

      {/* Drawer overlay + panel */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Overlay */}
            <motion.div
              className="fixed inset-0 z-40 bg-black/60"
              variants={overlayVariants}
              initial="closed"
              animate="open"
              exit="closed"
              transition={{ duration: 0.2 }}
            />

            {/* Drawer */}
            <motion.div
              ref={drawerRef}
              className="fixed inset-y-0 left-0 z-50 w-72 bg-[#0a0a0f] border-r border-white/10 p-6 flex flex-col gap-6"
              variants={drawerVariants}
              initial="closed"
              animate="open"
              exit="closed"
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
            >
              {/* Close button */}
              <button
                onClick={close}
                className="self-end text-gray-400 hover:text-white text-2xl leading-none"
                aria-label="Fermer le menu"
              >
                &times;
              </button>

              {/* Navigation links */}
              <div className="flex flex-col gap-4">
                <Link
                  href="/"
                  onClick={close}
                  className="text-gray-300 hover:text-white transition-colors"
                >
                  Accueil
                </Link>
                <Link
                  href="/gallery"
                  onClick={close}
                  className="text-gray-300 hover:text-white transition-colors"
                >
                  Galerie
                </Link>
                <Link
                  href="/contact"
                  onClick={close}
                  className="text-gray-300 hover:text-white transition-colors"
                >
                  Contact
                </Link>

                <hr className="border-white/10" />

                {!isSignedIn && (
                  <Link
                    href="/sign-in"
                    onClick={close}
                    className="text-gray-300 hover:text-white transition-colors"
                  >
                    Se connecter
                  </Link>
                )}

                <Link
                  href="/agent"
                  onClick={close}
                  className="text-gray-300 hover:text-white transition-colors"
                >
                  Agent IA
                </Link>

                {isSignedIn && (
                  <Link
                    href="/dashboard"
                    onClick={close}
                    className="text-gray-300 hover:text-white transition-colors"
                  >
                    Mon Espace
                  </Link>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
