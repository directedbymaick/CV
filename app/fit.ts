// La scène ne démarre que si l’appareil peut la montrer correctement :
// une vraie carte graphique, pas de réglage « mouvement réduit », assez de hauteur pour lire les textes.
// Écrit en texte, car il s’exécute avant le premier affichage (layout.tsx), puis à chaque changement (scene.tsx).
export const FIT = `window.sceneFit=function(){
var m=function(q){return matchMedia(q).matches};
if(m('(prefers-reduced-motion: reduce)')||!CSS.supports('height','100svh'))return false;
var p=document.createElement('i');p.style.cssText='position:fixed;top:0;height:100svh;visibility:hidden';
document.body.append(p);var h=p.offsetHeight;p.remove();
if(h<(m('(max-width: 860px)')?640:590)||m('(max-width: 339px)'))return false;
if(window.sceneGl===undefined){window.sceneGl=false;try{
var g=document.createElement('canvas').getContext('webgl2',{failIfMajorPerformanceCaveat:true});
if(g){window.sceneGl=true;var x=g.getExtension('WEBGL_lose_context');if(x)x.loseContext()}}catch(e){}}
return window.sceneGl};
if(sceneFit())document.documentElement.classList.add('scene')`;

declare global {
  interface Window {
    sceneFit?: () => boolean;
  }
}
