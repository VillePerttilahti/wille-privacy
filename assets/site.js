/* ==========================================================================
   Will·e – will-e.app

   ┌────────────────────────────────────────────────────────────────────┐
   │  JULKAISUPÄIVÄNÄ: liitä App Store -osoite alle ja tallenna.        │
   │  Se on ainoa muutos. Napit vaihtuvat "Tulossa App Storeen"         │
   │  -tilasta oikeiksi latauslinkeiksi molemmilla kielillä.            │
   └────────────────────────────────────────────────────────────────────┘
   ========================================================================== */

var APP_STORE_URL = "https://apps.apple.com/app/id6776587160";
var PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=fi.wille.wille";
/* Maakoodi (/fi/) jätetty pois tarkoituksella: Apple ohjaa kävijän
   automaattisesti hänen oman maansa App Storeen. Maakoodilla
   englanninkielisen sivun kävijä päätyisi Suomen kauppaan. */

(function () {
  "use strict";

  /* --- 1. App Store -nappien tila --------------------------------------- */

  var buttons = document.querySelectorAll("[data-appstore]");
  var isLive = typeof APP_STORE_URL === "string" && APP_STORE_URL.length > 0;

  Array.prototype.forEach.call(buttons, function (btn) {
    var label = btn.querySelector(".btn-label") || btn;

    if (isLive) {
      btn.href = APP_STORE_URL;
      btn.classList.remove("is-pending");
      btn.removeAttribute("aria-disabled");
      btn.rel = "noopener";
      label.textContent = btn.getAttribute("data-live") || label.textContent;
    } else {
      // Odotustilassa nappi ei vie mihinkään — myöskään näppäimistöllä.
      btn.addEventListener("click", function (e) { e.preventDefault(); });
    }
  });

  // Odotustilan huomautus piiloon heti kun appi on julkaistu.
  if (isLive) {
    Array.prototype.forEach.call(
      document.querySelectorAll("[data-pending-note]"),
      function (el) { el.hidden = true; }
    );
  }

  /* --- 2. Sisääntulo vieritettäessä ------------------------------------- */

  var targets = document.querySelectorAll(".reveal");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduced || !("IntersectionObserver" in window)) {
    Array.prototype.forEach.call(targets, function (el) {
      el.classList.add("in");
    });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.08 });

    Array.prototype.forEach.call(targets, function (el) { io.observe(el); });
  }

  /* --- 3. Heron animaatio ------------------------------------------------ */
  /* Animaatio on kokonaan CSS:ää (style.css kohta 22). Tässä vain päätetään,
     milloin se pyörii: luokka .run on päällä, kun puhelin on näkyvissä.

     Näin animaatio alkaa alusta vasta, kun kävijä näkee sen, eikä pyöri
     taustalla sivun muissa osissa. Vähennetyllä liikkeellä CSS näyttää
     pysäytyskuvan, joten luokkaa ei tarvita. */

  (function () {
    var hd = document.querySelector(".hd");
    if (!hd || reduced) return;

    var nayttamo = hd.querySelector(".hd-stage") || hd;

    if (!("IntersectionObserver" in window)) {
      hd.classList.add("run");
      return;
    }

    new IntersectionObserver(function (havainnot) {
      havainnot.forEach(function (h) {
        hd.classList.toggle("run", h.isIntersecting);
      });
    }, { threshold: 0.35 }).observe(nayttamo);
  })();

  /* --- 4. Kielivalinnan muistaminen -------------------------------------- */
  /* Kun kävijä vaihtaa kieltä (alatunnisteen In English / Suomeksi), valinta talletetaan ja juurisivun
     automaattinen kieliohjaus noudattaa sitä jatkossa. Kirjoitus on
     synkroninen, joten se ehtii tallentua ennen siirtymää. */

  Array.prototype.forEach.call(
    document.querySelectorAll(".lang a[hreflang], .footer-links a[hreflang], .lang-offer a[hreflang]"),
    function (a) {
      a.addEventListener("click", function () {
        try { localStorage.setItem("wille-kieli", a.getAttribute("hreflang")); }
        catch (e) {}
      });
    }
  );

  /* Suomenkielisen etusivun kielipalkin sulkunappi: kävijä jää suomenkieliselle
     sivulle, eikä palkkia näytetä hänelle enää. */
  var palkinSulku = document.querySelector(".lang-offer button");
  if (palkinSulku) {
    palkinSulku.addEventListener("click", function () {
      try { localStorage.setItem("wille-kieli", "fi"); } catch (e) {}
      document.documentElement.className =
        document.documentElement.className.replace(/\s*\btarjoa-en\b/, "");
    });
  }

  /* --- 5. Yläpalkin latausnappi ------------------------------------------ */
  /* Puhelimella ja tabletilla nappi vie suoraan kävijän omaan kauppaan.
     Työpöydällä kauppaa ei voi päätellä, joten nappi jää ankkuriksi, joka
     vierittää heron latausnappien kohdalle.

     iPadOS esiintyy Macina, joten se tunnistetaan kosketuspisteistä. */

  var ua = navigator.userAgent || "";
  var kauppa = null;
  if (/android/i.test(ua)) {
    kauppa = PLAY_STORE_URL;
  } else if (/iphone|ipad|ipod/i.test(ua) ||
             (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) {
    kauppa = APP_STORE_URL;
  }

  if (kauppa) {
    Array.prototype.forEach.call(
      document.querySelectorAll("[data-getapp]"),
      function (a) { a.href = kauppa; a.rel = "noopener"; }
    );
  }

  /* --- 6. Vuosiluku alatunnisteeseen ------------------------------------ */

  var year = document.querySelector("[data-year]");
  if (year) year.textContent = new Date().getFullYear();
})();
