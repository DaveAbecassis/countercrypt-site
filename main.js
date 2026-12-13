(function () {
  "use strict";
  /* ============================================================
     LEAD FORM ENDPOINT — change here (keep in sync with <form action> in index.html)
     FormSubmit AJAX endpoint: https://formsubmit.co/ajax/<destination email>
     ============================================================ */
  var FORM_ENDPOINT_AJAX = "https://formsubmit.co/ajax/david@countercrypt.com";

  document.documentElement.classList.remove("no-js");

  // sticky nav shadow
  var nav = document.getElementById("nav");
  function onScroll() { nav.classList.toggle("scrolled", window.scrollY > 8); }
  onScroll(); window.addEventListener("scroll", onScroll, { passive: true });

  // reveal on scroll
  var els = [].slice.call(document.querySelectorAll(".reveal"));
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    els.forEach(function (el) { io.observe(el); });
  } else { els.forEach(function (el) { el.classList.add("in"); }); }

  // illustrative gauge (example only)
  var target = 93, fg = document.getElementById("gfg"), num = document.getElementById("gnum");
  if (fg && num) {
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { fg.style.transition = "none"; fg.style.strokeDashoffset = 528 * (1 - target / 100); num.textContent = target; }
    else {
      requestAnimationFrame(function () { fg.style.strokeDashoffset = 528 * (1 - target / 100); });
      var t0 = null;
      (function step(t) { if (!t0) t0 = t; var p = Math.min((t - t0) / 1900, 1); num.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); })(performance.now());
    }
  }

  // demo form
  var form = document.getElementById("demoForm"), thanks = document.getElementById("thanks"),
      msg = document.getElementById("formMsg"), btn = document.getElementById("submitBtn");
  function showThanks() { form.hidden = true; thanks.hidden = false; thanks.scrollIntoView({ behavior: "smooth", block: "center" }); }
  if (/[?&]demo=thanks/.test(location.search)) showThanks(); // landing back from non-JS fallback redirect
  if (form) {
    form.addEventListener("submit", function (ev) {
      var bad = [];
      [].forEach.call(form.querySelectorAll("[required]"), function (f) {
        var ok = f.type === "checkbox" ? f.checked : (f.value || "").trim() !== "" && (f.type !== "email" || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.value));
        f.classList.toggle("bad", !ok); if (!ok) bad.push(f);
      });
      if (bad.length) { ev.preventDefault(); msg.textContent = "Please complete the highlighted fields."; msg.style.color = "#ff8a97"; bad[0].focus(); return; }
      if (form.elements._honey && form.elements._honey.value) { ev.preventDefault(); showThanks(); return; } // bot: pretend success
      if (!window.fetch) return; // fall back to normal POST
      ev.preventDefault(); btn.disabled = true; btn.textContent = "Sending…"; msg.style.color = ""; msg.textContent = "Sending your request…";
      var fd = new FormData(form); fd.delete("_next"); // AJAX: stay on page, show thank-you state
      fetch(FORM_ENDPOINT_AJAX, { method: "POST", body: fd, headers: { Accept: "application/json" } })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function () { showThanks(); })
        .catch(function () {
          btn.disabled = false; btn.textContent = "Book my free demo";
          msg.style.color = "#ff8a97";
          msg.innerHTML = 'We couldn\'t send that just now. Please try again or email <a href="mailto:david@countercrypt.com">david@countercrypt.com</a>.';
        });
    });
    form.addEventListener("input", function (e) { e.target.classList && e.target.classList.remove("bad"); });
  }
})();
