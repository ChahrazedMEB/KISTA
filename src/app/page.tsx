import Link from "next/link";
import { Logo } from "@/components/Logo";
import { BoutonsDemo } from "@/components/BoutonsDemo";

export default function Accueil() {
  return (
    <main className="accueil">
      <div className="logo" style={{ marginTop: 0 }}><Logo taille={40} /></div>
      <p className="k" style={{ margin: "0 0 18px" }}>Livreur clé en main</p>
      <h1>Choisissez votre espace</h1>
      <p className="k">Chaque compte est créé par notre équipe. Connexion avec votre numéro et un code SMS.</p>
      <nav className="choix">
        <Link href="/restaurant"><span><i style={{ background: "var(--nuit)" }} />Restaurant</span>›</Link>
        <Link href="/livreur"><span><i style={{ background: "var(--paprika)" }} />Livreur</span>›</Link>
        <Link href="/admin"><span><i style={{ background: "var(--nuit)", outline: "2px solid var(--l)" }} />Back-office admin</span>›</Link>
      </nav>
      <h2 className="demo-titre">Mode démo</h2>
      <p className="k">Entrez directement dans un espace, sans numéro ni code. Les données sont partagées avec le back-office.</p>
      <BoutonsDemo />
    </main>
  );
}
