/**
 * Applique le theme avant le premier paint pour eviter le flash blanc.
 * Choix stocke dans localStorage, sinon preference systeme.
 */
const script = `(function(){try{var s=localStorage.getItem("jip-theme");var d=s?s==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;var e=document.documentElement;e.classList.toggle("dark",d);e.dataset.theme=d?"dark":"light";e.style.colorScheme=d?"dark":"light";}catch(_){}})()`;

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
