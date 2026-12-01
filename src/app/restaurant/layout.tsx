import Link from "next/link";

export default function LayoutRestaurant({ children }: { children: React.ReactNode }) {
  return <div className="app espace-restaurant">{children}<Link href="/" className="changer-espace">‹ Changer d&apos;espace</Link></div>;
}
