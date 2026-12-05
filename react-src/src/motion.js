/* ==========================================================================
   Will·e – liikekerros

   Kolme kirjastoa, jokaisella yksi tehtävä:
     GSAP + ScrollTrigger + SplitText  -> animaatiot ja niiden ajoitus
     Lenis                             -> pehmeä vieritys
     React Bits                        -> valmiit komponentit React-saarekkeina
                                          (islands.jsx): Galaxy, CountUp, ShinyText.
                                          Magneetti ja valokeila ovat React Bitsin
                                          ideoita, mutta tehty tässä GSAP:lla, koska
                                          ne koskevat staattista HTML:ää.

   Paketoidaan Vitellä tiedostoksi assets/dist/app.js (npm run build), joka
   ladataan ENNEN site.js:ää. Kun liike on käytössä, tämä poistaa .reveal-
   luokat, jolloin site.js:n kohta 2 ei löydä mitään animoitavaa. Jos paketti
   ei lataudu tai kävijä on pyytänyt vähennettyä liikettä, mitään ei tapahdu
   ja vanha .reveal-toteutus hoitaa sivun.
   ========================================================================== */

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import { galaksi, laskurit, valke } from "./islands.jsx";

(function () {
  "use strict";

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  gsap.registerPlugin(ScrollTrigger, SplitText);

  /* Kokeilukytkimet: osoitteen ?ilman=galaxy,lenis,parallax jättää
     luetellut osat pois, jotta raskaan kohdan voi paikantaa omalla koneella. */
  var ilman = (new URLSearchParams(location.search).get("ilman") || "").split(",");
  function paalla(nimi) { return ilman.indexOf(nimi) === -1; }

  var root = document.documentElement;
  root.classList.add("motion-on");

  // Vanha sisääntulo pois: elementit ovat tästä eteenpäin GSAP:n vastuulla.
  gsap.utils.toArray(".reveal").forEach(function (el) {
    el.classList.remove("reveal");
  });

  /* --- 1. Lenis: pehmeä vieritys ---------------------------------------- */
  /* Yksi ajuri: GSAP:n ticker. Lenis haluaa millisekunteja, ticker antaa
     sekunteja. lagSmoothing(0) estää scrub-animaatioita jäämästä jälkeen
     pitkän ruudun jälkeen. Ankkurilinkit (#ominaisuudet …) kulkevat Lenisin
     kautta ja noudattavat scroll-padding-top-arvoa. */

  if (paalla("lenis")) {
    var lenis = new Lenis({ autoRaf: false, anchors: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  /* --- 2. Kerran luotavat koriste-elementit ----------------------------- */

  function lisaa(parent, tag, cls) {
    var el = document.createElement(tag);
    el.className = cls;
    el.setAttribute("aria-hidden", "true");
    parent.appendChild(el);
    return el;
  }

  var header = document.querySelector(".site-header");
  var features = document.querySelector(".features");
  var progress = header && lisaa(header, "div", "scroll-progress");
  var trail = features && lisaa(features, "div", "journey-trail");
  var rocket = features && lisaa(features, "img", "journey-rocket");
  if (rocket) { rocket.src = "/assets/rocket.png"; rocket.alt = ""; }

  /* React-saarekkeet, jotka eivät riipu näytön leveydestä (islands.jsx). */
  laskurit();
  var tagline = document.querySelector(".store-tagline span");
  if (tagline) valke(tagline);

  /* Otsikko sana kerrallaan. Ei sumennusta: filter: blur jokaisessa sanassa
     pakottaa selaimen piirtämään sanat uudelleen joka ruudulla, ja se nyki.
     Pelkkä opacity + siirtymä pysyy näytönohjaimella. Ei myöskään maskia —
     se leikkaisi kultaisen rivin hehkun. */
  function sanat(el) {
    return SplitText.create(el, { type: "words" }).words;
  }

  var BLUR_IN = { autoAlpha: 0, y: 24 };

  /* --- 3. Animaatiot ----------------------------------------------------- */
  /* gsap.matchMedia purkaa kaiken (myös SplitTextin) ja ajaa uudelleen, kun
     jokin ehto vaihtuu, esim. ikkuna kapenee alle 901 px. */

  var mm = gsap.matchMedia();

  mm.add({
    kaikki: "(min-width: 0px)",
    levea: "(min-width: 901px)",
    hiiri: "(hover: hover) and (pointer: fine)"
  }, function (ctx) {
    var levea = ctx.conditions.levea;
    var hiiri = ctx.conditions.hiiri;
    var siivous = [];

    /* 3a. Hero: yksi aikajana, ei vieritysehtoa */

    var intro = gsap.timeline({ defaults: { ease: "power3.out" } });

    intro
      .from(sanat(".hero h1"), Object.assign({ duration: .8, stagger: .055 }, BLUR_IN))
      .from(".hero .lead", { autoAlpha: 0, y: 18, duration: .6 }, "-=.45")
      .from(".store-badge", {
        autoAlpha: 0, y: 18, scale: .9, duration: .55, stagger: .08, ease: "back.out(1.6)"
      }, "-=.35")
      .from(".store-tagline", { autoAlpha: 0, duration: .4 }, "-=.25")
      .from(".hd", { autoAlpha: 0, y: 60, scale: .94, duration: 1 }, "-=.5");

    /* 3a2. Heron tähtikenttä (React Bits: Galaxy), myös puhelimella.
            WebGL-varjostin, mutta kevennetty (islands.jsx) ja rajattu yhden
            ruudun korkuiseksi, joten puhelimella pikseleitä on vähän.
            Komponentti pysäyttää itsensä, kun hero ei näy. */

    var hero = document.querySelector(".hero");
    if (hero && paalla("galaxy")) siivous.push(galaksi(hero));

    /* 3b. Koko sivun mittaiset: edistymisviiva ja tähtitaivas */

    if (progress) {
      gsap.to(progress, {
        scaleX: 1, ease: "none",
        scrollTrigger: { start: 0, end: "max", scrub: true }
      });
    }

    if (paalla("parallax")) {
      gsap.to(".starfield", {
        yPercent: -9, ease: "none",
        scrollTrigger: { start: 0, end: "max", scrub: true }
      });
    }

    /* 3c. Faktanauha */

    gsap.from(".factbar .wrap > span", {
      autoAlpha: 0, y: 14, duration: .5, stagger: .08, ease: "power2.out",
      scrollTrigger: { trigger: ".factbar", start: "top 94%" }
    });

    /* 3d. Ominaisuudet: teksti ja kuva tulevat vastakkaisilta puolilta,
           kuva liukuu vierityksen mukana hieman eri tahtiin kuin teksti */

    gsap.utils.toArray(".feature").forEach(function (f, i) {
      var kuvaOikealla = i % 2 === 0;           // style.css: parilliset käännetty
      var suunta = kuvaOikealla ? 1 : -1;
      var shotWrap = f.querySelector(".feature-shot");
      var shot = f.querySelector(".shot");
      var kallistus = gsap.getProperty(shot, "rotation");

      var tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        scrollTrigger: { trigger: f, start: levea ? "top 68%" : "top 82%" }
      });

      tl.from(f.querySelector(".rule"), {
          scaleX: 0, transformOrigin: "left center", duration: .5
        })
        .from(sanat(f.querySelector("h2")),
          Object.assign({ duration: .6, stagger: .035 }, BLUR_IN), "<.1")
        .from(f.querySelectorAll(".feature-text p"), {
          autoAlpha: 0, y: 18, duration: .6, stagger: .1
        }, "-=.35")
        .from(shotWrap, { autoAlpha: 0, x: suunta * (levea ? 90 : 48), duration: .9 }, .1)
        .fromTo(shot,
          { rotation: kallistus * 4, scale: .88 },
          { rotation: kallistus, scale: 1, duration: 1.1, ease: "back.out(1.4)" }, .1)
        .from(f.querySelector(".stop"), {
          scale: 0, duration: .5, ease: "back.out(3)"
        }, .25);

      // Puhelimella kuva on tekstin alla, joten liike on pienempi.
      if (paalla("parallax")) {
        var matka = levea ? 46 : 22;
        gsap.fromTo(shotWrap, { y: matka }, {
          y: -matka, ease: "none",
          scrollTrigger: { trigger: f, start: "top bottom", end: "bottom top", scrub: true }
        });
      }
    });

    /* 3e. Raketti ja kultainen vana: pysyvät ruudun keskikorkeudella ja
           etenevät viivaa pitkin pysäkiltä toiselle. Vain leveällä näytöllä:
           puhelimella ei ole keskiviivaa eikä reunassa tilaa raketille. */

    if (levea && rocket && trail) {
      var matkaST = {
        trigger: features,
        start: "top+=120 center",
        end: "bottom-=120 center",
        scrub: .4,
        invalidateOnRefresh: true
      };

      gsap.to(trail, { scaleY: 1, ease: "none", scrollTrigger: matkaST });

      // Nokka menosuuntaan: alas vierittäessä raketti osoittaa alas.
      var nokka = 0;
      gsap.set(rocket, { rotation: 180 });
      gsap.to(rocket, {
        y: function () { return features.offsetHeight - 240; },
        ease: "none",
        scrollTrigger: Object.assign({}, matkaST, {
          onUpdate: function (self) {
            if (self.direction === nokka) return;
            nokka = self.direction;
            gsap.to(rocket, {
              rotation: nokka > 0 ? 180 : 0, duration: .5, ease: "power2.out", overwrite: "auto"
            });
          }
        })
      });
    }

    /* 3f. Vanhemmille: otsikko, sitten kortit erissä (batch korvaa
           IntersectionObserverin ja porrastaa samaan aikaan näkyviin tulevat) */

    gsap.from(sanat(".section-head h2"), Object.assign({
      duration: .6, stagger: .035, ease: "power3.out",
      scrollTrigger: { trigger: ".section-head", start: "top 80%" }
    }, BLUR_IN));

    gsap.from(".section-head p", {
      autoAlpha: 0, y: 18, duration: .6, delay: .3,
      scrollTrigger: { trigger: ".section-head", start: "top 80%" }
    });

    gsap.set(".card", { autoAlpha: 0, y: 44 });
    ScrollTrigger.batch(".card", {
      start: "top 90%",
      once: true,
      onEnter: function (batch) {
        gsap.to(batch, {
          autoAlpha: 1, y: 0, duration: .7, stagger: .1, ease: "power3.out", overwrite: true
        });
      }
    });

    gsap.from(".fineprint", {
      autoAlpha: 0, duration: .8,
      scrollTrigger: { trigger: ".fineprint", start: "top 92%" }
    });

    /* 3g. Tutkimuskortti */

    gsap.from(".research-card", {
      autoAlpha: 0, y: 60, scale: .96, duration: .9, ease: "power3.out",
      scrollTrigger: { trigger: ".research-card", start: "top 85%" }
    });

    /* 3h. Hiirellä: magneettiset latausnapit ja korttien valokeila */

    if (hiiri) {
      // Magneetti (React Bits: Magnet). quickTo käyttää yhtä tweeniä per
      // akseli eikä luo uutta jokaisella hiiren liikkeellä.
      intro.eventCallback("onComplete", function () {
        gsap.utils.toArray(".store-badge").forEach(function (el) {
          var xTo = gsap.quickTo(el, "x", { duration: .4, ease: "power3" });
          var yTo = gsap.quickTo(el, "y", { duration: .4, ease: "power3" });
          var liike = function (e) {
            var r = el.getBoundingClientRect();
            xTo((e.clientX - r.left - r.width / 2) * .28);
            yTo((e.clientY - r.top - r.height / 2) * .28);
          };
          var pois = function () { xTo(0); yTo(0); };
          el.addEventListener("pointermove", liike);
          el.addEventListener("pointerleave", pois);
          siivous.push(function () {
            el.removeEventListener("pointermove", liike);
            el.removeEventListener("pointerleave", pois);
          });
        });
      });

      // Valokeila (React Bits: SpotlightCard). Tyylit: motion.css kohta 4.
      gsap.utils.toArray(".card").forEach(function (card) {
        var valo = function (e) {
          var r = card.getBoundingClientRect();
          card.style.setProperty("--mx", Math.round(e.clientX - r.left) + "px");
          card.style.setProperty("--my", Math.round(e.clientY - r.top) + "px");
        };
        card.addEventListener("pointermove", valo);
        siivous.push(function () { card.removeEventListener("pointermove", valo); });
      });
    }

    return function () {
      siivous.forEach(function (fn) { fn(); });
    };
  });
})();
