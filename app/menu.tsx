"use client";
import { links } from "./content";

// Menu du téléphone : l'attribut popover gère Échap, le clic à côté et le focus.
export default function Menu() {
  return (
    <>
      <button type="button" className="btn btn-soft menu-btn" popoverTarget="menu">
        Menu
      </button>
      <div
        id="menu"
        className="menu"
        popover="auto"
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("a")) e.currentTarget.hidePopover();
        }}
      >
        <nav aria-label="Menu">
          
          <a href="#projets">Projets</a>
          <a href="#savoir-faire">Savoir-faire</a>
          <a href="#parcours">Parcours</a>
          <a href="#outils">Outils</a>
          <a href={links.cv} download>
            Mon CV en PDF
          </a>
        </nav>
      </div>
    </>
  );
}
