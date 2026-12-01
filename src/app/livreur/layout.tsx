import Link from "next/link";

export default function LayoutLivreur({ children }: { children: React.ReactNode }) {
  return <div className="app espace-livreur">{children}<Link href="/" className="changer-espace">‹ Changer d&apos;espace</Link></div>;
}
