import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-brand-surface">
      <Header />
      <main
        id="main-content"
        className="flex-1 flex items-center justify-center px-4 py-12 sm:py-16"
      >
        {children}
      </main>
      <Footer />
    </div>
  );
}
