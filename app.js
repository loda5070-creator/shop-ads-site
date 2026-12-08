/* ============================================================
   رقم الواتساب — غيّره من هنا وبس (بصيغة دولية، من غير + ومن غير 00)
   ============================================================ */
const WHATSAPP_NUMBER = "201281026339";

/* ---------- helpers ---------- */
function waLink(text) {
  return "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(text);
}

const MSG_HOME = "السلام عليكم، أنا صاحب محل وعايز أعمل إعلان فيديو للمحل.";

/* ---------- WhatsApp links on buttons ---------- */
document.querySelectorAll("[data-wa]").forEach(function (el) {
  el.setAttribute("href", waLink(MSG_HOME));
  el.setAttribute("target", "_blank");
  el.setAttribute("rel", "noopener");
});

/* ---------- template cards ---------- */
document.querySelectorAll("[data-order]").forEach(function (el) {
  const name = el.getAttribute("data-name") || "";
  const msg = "السلام عليكم، أنا صاحب محل.\nعايز النموذج ده: " + name + "\nممكن تفاصيل أكتر؟";
  el.setAttribute("href", waLink(msg));
  el.setAttribute("target", "_blank");
  el.setAttribute("rel", "noopener");
});

/* ---------- video cards ---------- */
document.querySelectorAll(".frame").forEach(function (frame) {
  const video = frame.querySelector("[data-clip]");
  const btn = frame.querySelector("[data-play]");
  if (!video) return;

  function play() {
    video.muted = false;
    video.play().then(function () {
      if (btn) btn.classList.add("is-playing");
    }).catch(function () {
      video.muted = true;
      video.play().then(function () {
        if (btn) btn.classList.add("is-playing");
      }).catch(function () {});
    });
  }

  function pause() {
    video.pause();
    if (btn) btn.classList.remove("is-playing");
  }

  if (btn) {
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      play();
    });
  }

  video.addEventListener("click", function () {
    if (video.paused) { play(); } else { pause(); }
  });

  // play when the card is mostly on screen, pause when it leaves
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          video.preload = "auto";
          video.muted = true;
          video.play().then(function () {
            if (btn) btn.classList.add("is-playing");
          }).catch(function () {});
        } else {
          pause();
        }
      });
    }, { threshold: 0.6 });
    io.observe(frame);
  }
});

/* ---------- request form ---------- */
const form = document.getElementById("order-form");
if (form) {
  const labels = {
    name: "اكتب اسمك",
    shop: "اكتب اسم المحل",
    activity: "اكتب نوع النشاط",
    city: "اكتب المدينة",
    phone: "اكتب رقم الموبايل"
  };

  const params = new URLSearchParams(window.location.search);
  const picked = params.get("t");
  const select = document.getElementById("f-template");
  if (picked && select) {
    const found = Array.from(select.options).some(function (o) { return o.value === picked; });
    if (found) {
      select.value = picked;
      const box = document.getElementById("picked");
      const nm = document.getElementById("picked-name");
      if (box && nm) { nm.textContent = picked; box.hidden = false; }
    }
  }

  function setError(field, message) {
    const input = form.querySelector('[name="' + field + '"]');
    const err = form.querySelector('[data-err="' + field + '"]');
    if (input) input.classList.toggle("is-bad", Boolean(message));
    if (err) err.textContent = message || "";
  }

  function digits(value) {
    return value.replace(/[^\d]/g, "");
  }

  function validate() {
    let ok = true;
    ["name", "shop", "activity", "city", "phone"].forEach(function (field) {
      const input = form.querySelector('[name="' + field + '"]');
      const value = (input.value || "").trim();
      let message = "";
      if (value.length < 2) message = labels[field];
      if (field === "phone" && !message) {
        const d = digits(value);
        if (d.length < 10 || d.length > 15) message = "الرقم مش مظبوط، اكتبه كامل";
      }
      setError(field, message);
      if (message) ok = false;
    });
    return ok;
  }

  ["name", "shop", "activity", "city", "phone"].forEach(function (field) {
    const input = form.querySelector('[name="' + field + '"]');
    if (input) {
      input.addEventListener("input", function () { setError(field, ""); });
    }
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!validate()) {
      const firstBad = form.querySelector(".is-bad");
      if (firstBad) firstBad.focus();
      return;
    }

    const v = function (field) {
      return (form.querySelector('[name="' + field + '"]').value || "").trim();
    };

    const lines = [
      "السلام عليكم، أنا " + v("name") + ".",
      "اسم المحل: " + v("shop"),
      "النشاط: " + v("activity"),
      "المدينة: " + v("city"),
      "رقم الموبايل: " + v("phone")
    ];
    const template = v("template");
    if (template) lines.push("النموذج اللي عجبني: " + template);
    lines.push("عايز أعمل إعلان فيديو للمحل.");

    const link = waLink(lines.join("\n"));

    const sent = document.getElementById("sent");
    const sentLink = document.getElementById("sent-link");
    if (sentLink) sentLink.setAttribute("href", link);
    if (sent) sent.hidden = false;

    window.open(link, "_blank");
  });
}

/* ---------- footer year ---------- */
document.querySelectorAll("[data-year]").forEach(function (el) {
  el.textContent = String(new Date().getFullYear());
});
