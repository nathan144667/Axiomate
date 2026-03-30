import type { Metadata } from "next";
import ContactForm from "@/components/contact/ContactForm";

export const metadata: Metadata = {
  title: "Contactez-nous — Axiomate",
  description: "Contactez Axiomate pour discuter de votre projet d'automatisation IA.",
};

export default function ContactPage() {
  return (
    <section className="px-6 py-24 max-w-3xl mx-auto">
      <h1 className="text-4xl md:text-5xl font-bold text-center mb-4">
        Contactez-
        <span className="bg-gradient-to-r from-blue-500 via-violet-500 to-cyan-500 bg-clip-text text-transparent">
          nous
        </span>
      </h1>
      <p className="text-zinc-400 text-center max-w-xl mx-auto mb-12">
        Une question, un projet ? Remplissez le formulaire ci-dessous et nous
        vous répondrons dans les plus brefs délais.
      </p>

      <ContactForm />
    </section>
  );
}
