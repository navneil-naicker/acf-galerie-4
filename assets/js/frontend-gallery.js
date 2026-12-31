(function () {
  "use strict";

  var active_links = [];
  var active_index = 0;
  var previous_focus = null;
  var lightbox = null;
  var lightbox_image = null;
  var lightbox_caption = null;
  var previous_button = null;
  var next_button = null;
  var previous_overflow = "";

  function create_lightbox() {
    if (lightbox) return;
    lightbox = document.createElement("div");
    lightbox.className = "acf-galerie-4-lightbox";
    lightbox.setAttribute("role", "dialog");
    lightbox.setAttribute("aria-modal", "true");
    lightbox.setAttribute("aria-label", "Image lightbox");
    lightbox.hidden = true;
    lightbox.innerHTML =
      '<button type="button" class="acf-galerie-4-lightbox__close" aria-label="Close lightbox">&times;</button>' +
      '<button type="button" class="acf-galerie-4-lightbox__previous" aria-label="Previous image">&lsaquo;</button>' +
      '<img class="acf-galerie-4-lightbox__image" alt="" src="" />' +
      '<button type="button" class="acf-galerie-4-lightbox__next" aria-label="Next image">&rsaquo;</button>' +
      '<div class="acf-galerie-4-lightbox__caption"></div>';
    document.body.appendChild(lightbox);
    lightbox_image = lightbox.querySelector(".acf-galerie-4-lightbox__image");
    lightbox_caption = lightbox.querySelector(".acf-galerie-4-lightbox__caption");
    previous_button = lightbox.querySelector(".acf-galerie-4-lightbox__previous");
    next_button = lightbox.querySelector(".acf-galerie-4-lightbox__next");
    lightbox.querySelector(".acf-galerie-4-lightbox__close").addEventListener("click", close_lightbox);
    previous_button.addEventListener("click", previous_image);
    next_button.addEventListener("click", next_image);
    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) close_lightbox();
    });
  }

  function show_image(index) {
    active_index = (index + active_links.length) % active_links.length;
    var link = active_links[active_index];
    var image = link.querySelector("img");
    var caption = link.getAttribute("data-acfg4-caption") || "";
    lightbox_image.src = link.href;
    lightbox_image.alt = image ? image.alt : "";
    lightbox_caption.textContent = caption;
    previous_button.hidden = active_links.length < 2;
    next_button.hidden = active_links.length < 2;
  }

  function open_lightbox(link) {
    var gallery = link.closest(".acf-galerie-4-gallery");
    active_links = gallery
      ? Array.prototype.slice.call(gallery.querySelectorAll('[data-acfg4-lightbox="true"]'))
      : [link];
    active_index = active_links.indexOf(link);
    previous_focus = document.activeElement;
    previous_overflow = document.body.style.overflow;
    create_lightbox();
    show_image(active_index);
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    lightbox.querySelector(".acf-galerie-4-lightbox__close").focus();
  }

  function close_lightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = previous_overflow;
    if (previous_focus && previous_focus.focus) previous_focus.focus();
  }

  function previous_image() {
    show_image(active_index - 1);
  }

  function next_image() {
    show_image(active_index + 1);
  }

  function trap_focus(event) {
    if (!lightbox || lightbox.hidden) return;
    if (event.key === "Escape") {
      event.preventDefault();
      close_lightbox();
      return;
    }
    if (event.key === "ArrowLeft") {
      previous_image();
      return;
    }
    if (event.key === "ArrowRight") {
      next_image();
      return;
    }
    if (event.key !== "Tab") return;
    var focusable = Array.prototype.slice.call(
      lightbox.querySelectorAll('button:not([hidden]), [tabindex]:not([tabindex="-1"])')
    );
    if (!focusable.length) return;
    var first = focusable[0];
    var last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  document.addEventListener("click", function (event) {
    var link = event.target.closest('[data-acfg4-lightbox="true"]');
    if (!link) return;
    event.preventDefault();
    open_lightbox(link);
  });
  document.addEventListener("keydown", trap_focus);
})();
