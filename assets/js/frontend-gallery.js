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
  var carousel_count = 0;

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

  function initialize_carousel(gallery) {
      if (!gallery || gallery.dataset.acfg4CarouselInitialized) return;
      gallery.dataset.acfg4CarouselInitialized = "true";
      var items = Array.prototype.slice.call(gallery.children);
      if (!items.length) return;
      var wrapper = document.createElement("div");
      wrapper.className = "acf-galerie-4-carousel";
      wrapper.tabIndex = 0;
      wrapper.setAttribute("role", "region");
      wrapper.setAttribute("aria-label", "Media carousel");
      gallery.parentNode.insertBefore(wrapper, gallery);
      wrapper.appendChild(gallery);
      var controls = document.createElement("div");
      controls.className = "acf-galerie-4-carousel__controls";
      controls.innerHTML =
        '<button type="button" class="acf-galerie-4-carousel__previous" aria-label="Previous media">&lsaquo;</button>' +
        '<div class="acf-galerie-4-carousel__dots" aria-label="Choose media"></div>' +
        '<button type="button" class="acf-galerie-4-carousel__next" aria-label="Next media">&rsaquo;</button>';
      wrapper.appendChild(controls);
      var previous = controls.querySelector(".acf-galerie-4-carousel__previous");
      var next = controls.querySelector(".acf-galerie-4-carousel__next");
      var dots = controls.querySelector(".acf-galerie-4-carousel__dots");
      var index = 0;
      var touch_x = null;
      var visible_count = 3;
      var previous_pointer_handled = false;
      var next_pointer_handled = false;
      var id = "acf-galerie-4-carousel-" + (++carousel_count);
      gallery.id = id;
      wrapper.setAttribute("aria-controls", id);
      previous.setAttribute("aria-controls", id);
      next.setAttribute("aria-controls", id);

      function get_visible_count() {
        if (window.innerWidth <= 600) return 1;
        if (window.innerWidth <= 900) return 2;
        return 3;
      }

      function build_dots() {
        dots.innerHTML = "";
        var max_index = Math.max(0, items.length - visible_count);
        for (var dot_index = 0; dot_index <= max_index; dot_index += 1) {
          var dot = document.createElement("button");
          dot.type = "button";
          dot.className = "acf-galerie-4-carousel__dot";
          dot.setAttribute("aria-label", "Show media starting at " + (dot_index + 1));
          (function (start_index) {
            dot.addEventListener("click", function () {
              show(start_index);
            });
          })(dot_index);
          dots.appendChild(dot);
        }
      }

      function show(new_index) {
        visible_count = get_visible_count();
        var max_index = Math.max(0, items.length - visible_count);
        index = Math.max(0, Math.min(new_index, max_index));
        var item_offset = items[index] ? items[index].offsetLeft - gallery.offsetLeft : 0;
        gallery.style.transform = "translate3d(-" + item_offset + "px, 0, 0)";
        Array.prototype.forEach.call(dots.children, function (dot, dot_index) {
          dot.classList.toggle("is-active", dot_index === index);
          dot.setAttribute("aria-current", dot_index === index ? "true" : "false");
        });
        items.forEach(function (item, item_index) {
          var visible = item_index >= index && item_index < index + visible_count;
          item.setAttribute("aria-hidden", visible ? "false" : "true");
          item.inert = !visible;
        });
        controls.hidden = items.length < 2;
        previous.disabled = index === 0;
        next.disabled = index >= max_index;
      }

      function get_current_index() {
        var active_dot = dots.querySelector(".is-active");
        return active_dot ? Array.prototype.indexOf.call(dots.children, active_dot) : index;
      }

      previous.addEventListener("pointerdown", function () {
        previous_pointer_handled = true;
        show(get_current_index() - 1);
      });
      previous.addEventListener("mousedown", function () {
        if (previous_pointer_handled) return;
        previous_pointer_handled = true;
        show(get_current_index() - 1);
      });
      previous.addEventListener("touchstart", function () {
        if (previous_pointer_handled) return;
        previous_pointer_handled = true;
        show(get_current_index() - 1);
      }, { passive: true });
      previous.addEventListener("click", function () {
        if (previous_pointer_handled) {
          previous_pointer_handled = false;
          return;
        }
        show(get_current_index() - 1);
      });
      next.addEventListener("pointerdown", function () {
        next_pointer_handled = true;
        show(get_current_index() + 1);
      });
      next.addEventListener("mousedown", function () {
        if (next_pointer_handled) return;
        next_pointer_handled = true;
        show(get_current_index() + 1);
      });
      next.addEventListener("touchstart", function () {
        if (next_pointer_handled) return;
        next_pointer_handled = true;
        show(get_current_index() + 1);
      }, { passive: true });
      next.addEventListener("click", function () {
        if (next_pointer_handled) {
          next_pointer_handled = false;
          return;
        }
        show(get_current_index() + 1);
      });
      wrapper.addEventListener("keydown", function (event) {
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          show(get_current_index() - 1);
        } else if (event.key === "ArrowRight") {
          event.preventDefault();
          show(get_current_index() + 1);
        }
      });
      wrapper.addEventListener("touchstart", function (event) {
        touch_x = event.changedTouches[0].clientX;
      }, { passive: true });
      wrapper.addEventListener("touchend", function (event) {
        if (touch_x === null) return;
        var distance = event.changedTouches[0].clientX - touch_x;
        touch_x = null;
        if (Math.abs(distance) < 40) return;
        var current_index = get_current_index();
        show(distance > 0 ? current_index - 1 : current_index + 1);
      }, { passive: true });
      window.addEventListener("resize", function () {
        var old_visible = visible_count;
        visible_count = get_visible_count();
        if (old_visible !== visible_count) {
          visible_count = get_visible_count();
          build_dots();
        }
        show(index);
      });
      build_dots();
      show(0);
  }

  function initialize_carousels() {
    var galleries = document.querySelectorAll(".acf-galerie-4-gallery--carousel");
    Array.prototype.forEach.call(galleries, initialize_carousel);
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
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize_carousels);
  } else {
    initialize_carousels();
  }
})();
