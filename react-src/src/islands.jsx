/* React-saarekkeet: oikeat React Bits -komponentit (src/reactbits/, haettu
   osoitteesta reactbits.dev/r/<Nimi>-JS-CSS) kiinnitettynä staattisen
   HTML:n yksittäisiin elementteihin. Sivun teksti on edelleen HTML:ssä;
   React korvaa vain kiinnityskohdan sisällön samalla tekstillä. */

import { createRoot } from "react-dom/client";
import Galaxy from "./reactbits/Galaxy.jsx";
import CountUp from "./reactbits/CountUp.jsx";
import ShinyText from "./reactbits/ShinyText.jsx";

function kiinnita(el, node) {
  var root = createRoot(el);
  root.render(node);
  return function () { root.unmount(); };
}

/* Heron tähtikenttä: väistää osoitinta. Värit apin liukuväristä + kulta.
   Kevennetty: dpr 1 (ei retina-tarkkuutta), kaksi tähtikerrosta neljän
   sijaan, ja motion.css rajaa alueen yhden ruudun korkuiseksi. Varjostin
   lasketaan joka pikselille joka ruudulla, joten pikselimäärä ratkaisee. */
export function galaksi(hero) {
  var el = document.createElement("div");
  el.className = "hero-galaxy";
  el.setAttribute("aria-hidden", "true");
  hero.insertBefore(el, hero.firstChild);
  var irrota = kiinnita(el,
    <Galaxy
      transparent
      dpr={1}
      layers={2}
      density={0.75}
      starSpeed={0.35}
      rotationSpeed={0.04}
      glowIntensity={0.35}
      twinkleIntensity={0.5}
      saturation={0.9}
      starColors={["#FFFFFF", "#A68CFA", "#FFD700", "#7D3BED"]}
      mouseRepulsion
      repulsionStrength={1.6}
      clickWarp={false}
    />
  );
  return function () { irrota(); el.remove(); };
}

/* Faktanauhan luku laskee ylös, kun nauha tulee näkyviin. */
export function laskurit() {
  return Array.prototype.map.call(
    document.querySelectorAll("[data-countup]"),
    function (el) {
      var luku = Number(el.getAttribute("data-countup"));
      return kiinnita(el, <CountUp to={luku} duration={1.4} />);
    }
  );
}

/* Kultainen välke latausnappien alla olevassa rivissä. */
export function valke(el) {
  var teksti = el.textContent;
  return kiinnita(el,
    <ShinyText text={teksti} color="rgba(255,255,255,.62)" shineColor="#FFD700" speed={3} />
  );
}
