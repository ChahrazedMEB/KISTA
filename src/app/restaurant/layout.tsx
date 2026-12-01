import { MenuDemo } from "@/components/MenuDemo";

export default function LayoutRestaurant({ children }: { children: React.ReactNode }) {
  return <div className="app espace-restaurant">{children}<MenuDemo espace="restaurant" /></div>;
}
