import { MenuDemo } from "@/components/MenuDemo";

export default function LayoutLivreur({ children }: { children: React.ReactNode }) {
  return <div className="app espace-livreur">{children}<MenuDemo espace="livreur" /></div>;
}
