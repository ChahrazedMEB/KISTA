import { Icone } from "@/components/Icone";
import { noterCourse } from "../../actions";

export function Notation({ id, note }: { id: number; note: number | null }) {
  return (
    <div className="box center">
      <b>{note ? "Merci pour votre avis" : "Notez le livreur"}</b>
      <div className="stars" role="group" aria-label="Note du livreur">
        {[1, 2, 3, 4, 5].map((n) => (
          <form key={n} action={noterCourse.bind(null, id, n)}>
            <button className={note && n <= note ? "on" : ""} aria-label={`${n} sur 5`} aria-pressed={note === n}>
              <Icone nom="etoile" className="" />
            </button>
          </form>
        ))}
      </div>
    </div>
  );
}
