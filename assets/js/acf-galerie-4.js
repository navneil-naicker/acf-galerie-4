(function ($) {
  var datasets = [];

  function initialize_field($field) {
    const dataset = $field && $field[0].dataset;
    if (!dataset) return false;
    datasets.push(dataset);
    validate_selection($field.find(".acf-galerie-4-attachments"));
  }

  $(document).ready(function () {
    $(".acf-galerie-4-attachments").sortable({
      placeholder: "ui-state-highlight",
    });

    $(document).on("click", ".acf-galerie-4-cover-popup__save-details", function () {
      var $popup = $("#acf-galerie-4-cover-popup");
      var $tile = $popup.data("tile");
      if (!$tile) return;
      var media_id = Number($tile.data("id"));
      var container = $tile.closest(".acf-galerie-4-attachments");
      var details = {
        alt: $popup.find('[name="alt"]').val(),
        title: $popup.find('[name="title"]').val(),
        caption: $popup.find('[name="caption"]').val(),
        description: $popup.find('[name="description"]').val(),
      };
      save_media_details(container, media_id, details, function (data) {
        $tile.attr("data-alt", data.alt);
        $tile.attr("data-title", data.title);
        $tile.attr("data-caption", data.caption);
        $tile.attr("data-description", data.description);
        $tile.find("img").first().attr("alt", data.alt).attr("title", data.title);
        $tile.find(".acf-galerie-4-file-name").text(data.title);
        close_cover_popup();
      });
    });
    $(".acf-galerie-4-attachments").disableSelection();
  });

  function is_pdf(attachment) {
    if (!attachment) return false;
    var mime = String(
      attachment.mime || attachment.mime_type || attachment.type || ""
    ).toLowerCase();
    var subtype = String(attachment.subtype || "").toLowerCase();
    var filename = String(attachment.filename || attachment.url || "").toLowerCase();
    return mime === "application/pdf" ||
      (mime === "application" && subtype === "pdf") ||
      /\.pdf(?:$|\?)/.test(filename);
  }

  function update_pdf_cover(tile, cover_url, preview_url, cover_id, fallback_icon) {
    var $tile = $(tile);
    var $img = $tile.find("img").first();
    var $file_name = $tile.find(".acf-galerie-4-file-name");
    var file_name_text = $file_name.text();
    var media_image_url = $tile.attr("data-media-image-url") || "";
    var source = cover_url || preview_url || media_image_url || fallback_icon;
    if (!source) return;

    $img.attr("src", source);
    $tile.attr("data-cover-id", cover_id || "");
    $tile.removeClass("acf-galerie-4-attachment-icon");
    $tile.addClass("acf-galerie-4-attachment-thumbnail");
    $file_name.remove();

    if (!cover_url && !preview_url) {
      $tile.removeClass("acf-galerie-4-attachment-thumbnail");
      $tile.addClass("acf-galerie-4-attachment-icon");
      if (!file_name_text) file_name_text = $img.attr("alt") || "";
      if (!$tile.find(".acf-galerie-4-file-name").length) {
        $tile.append(
          '<div class="acf-galerie-4-file-name">' +
            $("<div/>").text(file_name_text).html() +
          "</div>"
        );
      }
    }

  }

  function save_pdf_cover(container, pdf_id, cover_id, callback) {
    if (typeof acf_galerie_4_cover === "undefined") return;
    $.ajax({
      url: acf_galerie_4_cover.ajax_url,
      method: "POST",
      data: {
        action: "acfg4_save_pdf_cover",
        nonce: acf_galerie_4_cover.nonce,
        post_id: $(container).data("post-id"),
        field_key: $(container).data("field-key"),
        pdf_id: pdf_id,
        cover_id: cover_id,
      },
      success: function (response) {
        if (response && response.success) {
          callback(response.data);
        } else {
          alert(response && response.data && response.data.message ? response.data.message : "Could not save the PDF cover.");
        }
      },
      error: function () {
        alert("Could not save the PDF cover.");
      },
    });
  }

  function save_media_details(container, media_id, details, callback) {
    if (typeof acf_galerie_4_cover === "undefined") return;
    $.ajax({
      url: acf_galerie_4_cover.ajax_url,
      method: "POST",
      data: {
        action: "acfg4_save_media_details",
        nonce: acf_galerie_4_cover.details_nonce,
        post_id: $(container).data("post-id"),
        field_key: $(container).data("field-key"),
        media_id: media_id,
        alt: details.alt,
        title: details.title,
        caption: details.caption,
        description: details.description,
      },
      success: function (response) {
        if (response && response.success) {
          callback(response.data);
        } else {
          alert(response && response.data && response.data.message ? response.data.message : "Could not save the media details.");
        }
      },
      error: function () {
        alert("Could not save the media details.");
      },
    });
  }

  function replace_media(container, old_media_id, new_media_id, callback) {
    if (typeof acf_galerie_4_cover === "undefined") return;
    $.ajax({
      url: acf_galerie_4_cover.ajax_url,
      method: "POST",
      data: {
        action: "acfg4_replace_media",
        nonce: acf_galerie_4_cover.replace_nonce,
        post_id: $(container).data("post-id"),
        field_key: $(container).data("field-key"),
        old_media_id: old_media_id,
        new_media_id: new_media_id,
      },
      success: function (response) {
        if (response && response.success) {
          callback(response.data);
        } else {
          alert(response && response.data && response.data.message ? response.data.message : "Could not replace the media.");
        }
      },
      error: function (xhr) {
        var message = "Could not replace the media.";
        try {
          var response = JSON.parse(xhr.responseText);
          if (response && response.data && response.data.message) {
            message = response.data.message;
          }
        } catch (e) {}
        alert(message);
      },
    });
  }

  function get_cover_popup() {
    var $popup = $("#acf-galerie-4-cover-popup");
    if (!$popup.length) {
      $("body").append(
        '<div class="acf-galerie-4-cover-popup-overlay" hidden></div>' +
        '<div id="acf-galerie-4-cover-popup" class="acf-galerie-4-cover-popup" role="dialog" aria-modal="true" aria-labelledby="acf-galerie-4-cover-popup-title" aria-describedby="acf-galerie-4-cover-popup-description" hidden>' +
          '<div class="acf-galerie-4-cover-popup__header">' +
            '<h2 id="acf-galerie-4-cover-popup-title">Edit</h2>' +
            '<p id="acf-galerie-4-cover-popup-description" class="screen-reader-text">Edit attachment details, choose or remove a cover image, or replace this media.</p>' +
            '<div class="acf-galerie-4-cover-popup__tabs" role="tablist">' +
              '<button type="button" id="acf-galerie-4-details-tab" class="acf-galerie-4-cover-popup__tab is-active" data-tab="details" role="tab" aria-selected="true" aria-controls="acf-galerie-4-details-panel">Details</button>' +
              '<button type="button" id="acf-galerie-4-media-tab" class="acf-galerie-4-cover-popup__tab" data-tab="media" role="tab" aria-selected="false" aria-controls="acf-galerie-4-media-panel">Media</button>' +
            '</div>' +
          '</div>' +
          '<div class="acf-galerie-4-cover-popup__body">' +
            '<div id="acf-galerie-4-details-panel" class="acf-galerie-4-cover-popup__panel is-active" data-panel="details" role="tabpanel" aria-labelledby="acf-galerie-4-details-tab">' +
            '<label>Alt Text<input type="text" name="alt" class="widefat"></label>' +
            '<label>Title<input type="text" name="title" class="widefat"></label>' +
            '<label>Caption<textarea name="caption" rows="3" class="widefat"></textarea></label>' +
            '<label>Description<textarea name="description" rows="5" class="widefat"></textarea></label>' +
            '</div>' +
            '<div id="acf-galerie-4-media-panel" class="acf-galerie-4-cover-popup__panel" data-panel="media" role="tabpanel" aria-labelledby="acf-galerie-4-media-tab" hidden>' +
              '<div class="acf-galerie-4-cover-popup__media-section">' +
                '<label class="acf-galerie-4-cover-popup__section-label">Cover Image</label>' +
                '<div class="acf-galerie-4-cover-popup__actions">' +
                  '<button type="button" class="button button-primary acf-galerie-4-cover-popup__choose" aria-label="Choose or upload a cover image from the WordPress Media Library">Choose from Media Library</button>' +
                  '<button type="button" class="button acf-galerie-4-cover-popup__remove" disabled aria-describedby="acf-galerie-4-remove-cover-help">Remove cover</button>' +
                  '<span id="acf-galerie-4-remove-cover-help" class="acf-galerie-4-cover-popup__remove-help">A custom cover is not currently set.</span>' +
                '</div>' +
              '</div>' +
              '<div class="acf-galerie-4-cover-popup__media-section acf-galerie-4-cover-popup__media-section--replace">' +
                '<label class="acf-galerie-4-cover-popup__section-label">Replace Media</label>' +
                '<div class="acf-galerie-4-cover-popup__actions">' +
                  '<button type="button" class="button acf-galerie-4-cover-popup__replace" aria-label="Replace this media from the WordPress Media Library">Choose from Media Library</button>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="acf-galerie-4-cover-popup__footer">' +
            '<button type="button" class="button button-primary acf-galerie-4-cover-popup__save-details">Save Changes</button>' +
          '</div>' +
        '</div>'
      );
      $popup = $("#acf-galerie-4-cover-popup");
    }
    return $popup;
  }

  function open_cover_popup($tile) {
    var $popup = get_cover_popup();
    var $overlay = $(".acf-galerie-4-cover-popup-overlay");
    $popup.data("tile", $tile);
    var has_cover = Number($tile.attr("data-cover-id")) > 0;
    $popup.find(".acf-galerie-4-cover-popup__remove").prop("disabled", !has_cover);
    $popup.find("#acf-galerie-4-remove-cover-help").text(
      has_cover ? "Remove the current custom cover." : "A custom cover is not currently set."
    );
    $popup.find('[name="alt"]').val($tile.data("alt") || "");
    $popup.find('[name="title"]').val($tile.data("title") || "");
    $popup.find('[name="caption"]').val($tile.data("caption") || "");
    $popup.find('[name="description"]').val($tile.data("description") || "");
    $popup.removeClass("is-media-tab");
    $popup.find(".acf-galerie-4-cover-popup__tab").removeClass("is-active").attr("aria-selected", "false");
    $popup.find('.acf-galerie-4-cover-popup__tab[data-tab="details"]').addClass("is-active").attr("aria-selected", "true");
    $popup.find(".acf-galerie-4-cover-popup__panel").removeClass("is-active").prop("hidden", true);
    $popup.find('.acf-galerie-4-cover-popup__panel[data-panel="details"]').addClass("is-active").prop("hidden", false);
    $overlay.prop("hidden", false);
    $popup.prop("hidden", false);
    $popup.data("trigger", $tile.closest(".attachment-thumbnail-container").find(".acf-galerie-4-edit-cover"));
    $popup.find('.acf-galerie-4-cover-popup__tab.is-active').trigger("focus");
  }

  function close_cover_popup() {
    var $popup = $("#acf-galerie-4-cover-popup");
    var $trigger = $popup.data("trigger");
    $(".acf-galerie-4-cover-popup-overlay").prop("hidden", true);
    $popup.prop("hidden", true).removeData("tile");
    if ($trigger && $trigger.length) {
      $trigger.trigger("focus");
    }
  }

  function trap_popup_focus(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      close_cover_popup();
      return;
    }
    if (event.key !== "Tab") return;

    var $popup = $("#acf-galerie-4-cover-popup");
    if ($popup.prop("hidden")) return;
    var $focusable = $popup.find(
      'button:not([disabled]):visible, input:not([disabled]):visible, textarea:not([disabled]):visible, select:not([disabled]):visible, [tabindex]:not([tabindex="-1"]):visible'
    );
    if (!$focusable.length) return;
    var $first = $focusable.first();
    var $last = $focusable.last();
    if (event.shiftKey && document.activeElement === $first[0]) {
      event.preventDefault();
      $last.trigger("focus");
    } else if (!event.shiftKey && document.activeElement === $last[0]) {
      event.preventDefault();
      $first.trigger("focus");
    }
  }

  $(document).on("keydown", trap_popup_focus);

  $(document).on("click", ".acf-galerie-4-cover-popup__tab", function () {
    var $tab = $(this);
    var tab = $tab.data("tab");
    var $popup = $("#acf-galerie-4-cover-popup");
    $popup.find(".acf-galerie-4-cover-popup__tab").removeClass("is-active").attr("aria-selected", "false");
    $tab.addClass("is-active").attr("aria-selected", "true");
    $popup.find(".acf-galerie-4-cover-popup__panel").removeClass("is-active").prop("hidden", true);
    $popup.find('.acf-galerie-4-cover-popup__panel[data-panel="' + tab + '"]').addClass("is-active").prop("hidden", false);
    $popup.toggleClass("is-media-tab", tab === "media");
  });

  $(document).on("keydown", ".acf-galerie-4-cover-popup__tab", function (event) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    var $tabs = $(".acf-galerie-4-cover-popup__tab");
    var index = $tabs.index(this);
    var next_index = event.key === "ArrowRight" ? (index + 1) % $tabs.length : (index - 1 + $tabs.length) % $tabs.length;
    $tabs.eq(next_index).trigger("click").trigger("focus");
  });

  function wp_media_library(container, dataset) {
    var mimeTypes = container.data("mime-types") || "";
    var buttonLabel = container.data("button-label") || "Add Media";
    var maxSelection = parseInt(container.data("max-selection")) || 0;
    var selectionFeedbackEnabled =
      String(container.data("enable-selection-feedback")) === "1";
    var libraryOptions = {};

    if (mimeTypes.trim() !== "") {
      var types = mimeTypes.split(",").map(function(ext) {
        return ext.trim().toLowerCase();
      }).filter(function(ext) {
        return ext !== "";
      });
      if (types.length > 0) {
        libraryOptions.type = types;
      }

    }

    if (typeof wp.media !== "undefined") {
      const frame = wp.media({
        title: buttonLabel,
        button: { text: buttonLabel },
        multiple: "add",
        library: libraryOptions
      });

      frame.on("select", function () {
        var attachments = frame.state().get("selection").toJSON();
        if (!attachments) return;

        if (selectionFeedbackEnabled && maxSelection > 0) {
          var existingIds = $(container)
            .children()
            .map(function () {
              return Number($(this).data("id"));
            })
            .get();
          var selectedExisting = attachments.filter(function (attachment) {
            return existingIds.includes(Number(attachment.id));
          });
          var newAttachments = attachments.filter(function (attachment) {
            return !existingIds.includes(Number(attachment.id));
          });
          var remainingSlots = Math.max(maxSelection - selectedExisting.length, 0);

          if (newAttachments.length > remainingSlots) {
            var maxLabel = maxSelection + " item" + (maxSelection === 1 ? "" : "s");
            var capacityMessage =
              remainingSlots > 0
                ? "You can add up to " +
                  remainingSlots +
                  " additional item" +
                  (remainingSlots === 1 ? "" : "s") +
                  "."
                : "Remove an item before adding another.";
            alert(
              "This gallery allows a maximum of " +
                maxLabel +
                ", including items already selected. " +
                capacityMessage
            );
            newAttachments = newAttachments.slice(0, remainingSlots);
          }

          var acceptedIds = selectedExisting
            .concat(newAttachments)
            .map(function (attachment) {
              return Number(attachment.id);
            });
          attachments = attachments.filter(function (attachment) {
            return acceptedIds.includes(Number(attachment.id));
          });
        } else if (maxSelection > 0 && attachments.length > maxSelection) {
          attachments = attachments.slice(0, maxSelection);
          alert("Maximum selection of " + maxSelection + " item" + (maxSelection !== 1 ? "s" : "") + " allowed. Only the first " + maxSelection + " item" + (maxSelection !== 1 ? "s were" : " was") + " added.");
        }

        render_attachments(attachments, container, dataset);
        validate_selection(container);
      });

      //https://stackoverflow.com/a/13963342/3667332
      frame.on("open", function () {
        var selection = frame.state().get("selection");
        var ids = [];

        if (selectionFeedbackEnabled) {
          var $title = frame.$el.find(".media-frame-title");
          var $count = $title.find(".acf-galerie-4-media-selection-count");

          if (!$count.length) {
            $count = $('<span class="acf-galerie-4-media-selection-count" aria-live="polite" aria-atomic="true"></span>');
            $title.append($count);
          }

          var updateMediaSelectionCount = function () {
            var count = selection.length;
            $count.toggleClass(
              "acf-galerie-4-media-selection-count--over-limit",
              maxSelection > 0 && count > maxSelection
            );
            $count.text(
              maxSelection > 0
                ? count + " of " + maxSelection + " selected"
                : count + " selected"
            );
          };

          selection.on(
            "add remove reset",
            updateMediaSelectionCount
          );
          updateMediaSelectionCount();
        }

        $(container)
          .children()
          .each(function () {
            var dataId = $(this).data("id");
            ids.push(Number(dataId));
          });

        if (ids.length > 0) {
          ids.forEach(function (id) {
            attachment = wp.media.attachment(id);
            selection.add(attachment ? [attachment] : []);
          });
        }
      });

      frame.open();
    } else {
      throw "wp.media is not available";
    }
  }

  $(document).on("click", ".acf-galerie-4-add-media", function (e) {
    const container = $(this)
      .closest(".acf-galerie-4-container")
      .find(".acf-galerie-4-attachments");

    const field_name = $(this)
      .closest(".acf-galerie-4-container")
      .find('input[type="hidden"]')[0].name;

    const key = container
      .attr("class")
      .match(/acf-galerie-4-attachments-(\w+)/)[1];

    const dataset = datasets.find((x) => x.key === key);
    dataset["field_name"] = field_name;

    wp_media_library(container, dataset);
  });

  function render_attachments(attachments, container, dataset) {
    var $html = "";

    attachments.forEach(function (attachment) {
      var icon = attachment.icon;
      var thumbnail_class = "acf-galerie-4-attachment-icon";
      var title = attachment.title || attachment.filename || "";
      var titleEscaped = $("<div/>").text(title).html();
      var titleAttr = titleEscaped.replace(/"/g, "&quot;");
      var attrEscaped = function(value) {
        return $("<div/>").text(String(value || "")).html().replace(/"/g, "&quot;");
      };

      var pdf = is_pdf(attachment);
      var preview_url = "";
      var cover_url = "";
      var media_image_url = "";
      var cover_mapping = $(container).data("cover-urls") || {};
      cover_url = cover_mapping[attachment.id] || "";
      if (pdf) {
        preview_url = attachment.sizes && attachment.sizes.thumbnail ? attachment.sizes.thumbnail.url : "";
      }
      if (attachment && attachment.type === "image") {
        media_image_url =
          (attachment.sizes && attachment.sizes.medium && attachment.sizes.medium.url) ||
          (attachment.sizes && attachment.sizes.full && attachment.sizes.full.url) ||
          attachment.url ||
          "";
      }

      if (cover_url) {
        icon = cover_url;
        thumbnail_class = "acf-galerie-4-attachment-thumbnail";
      } else if (pdf && preview_url) {
        icon = preview_url;
        thumbnail_class = "acf-galerie-4-attachment-thumbnail";
      } else if (attachment && attachment.sizes && attachment.sizes.medium && attachment.sizes.medium.url) {
        icon = attachment.sizes.medium.url;
        thumbnail_class = "acf-galerie-4-attachment-thumbnail";
      } else if (attachment && attachment.sizes && attachment.sizes.full && attachment.sizes.full.url) {
        icon = attachment.sizes.full.url;
        thumbnail_class = "acf-galerie-4-attachment-thumbnail";
      } else if (attachment.url && attachment.type === "image") {
        icon = attachment.url;
        thumbnail_class = "acf-galerie-4-attachment-thumbnail";
      }

      $html += '<div data-id="' + attachment.id + '" data-cover-id="' + (cover_url ? "1" : "") + '" data-preview-url="' + (preview_url || "") + '" data-fallback-icon="' + attrEscaped(attachment.icon) + '" data-media-image-url="' + attrEscaped(media_image_url) + '" data-alt="' + attrEscaped(attachment.alt) + '" data-title="' + titleAttr + '" data-caption="' + attrEscaped(attachment.caption) + '" data-description="' + attrEscaped(attachment.description) + '" class="attachment-thumbnail-container attachment-thumbnail-container-' + attachment.id + ' ' + thumbnail_class + '">';
      $html += '  <input type="hidden" name="' + dataset.field_name + '[]" value="' + attachment.id + '" />';
      $html += '  <div class="acf-galerie-4-media-actions">';
      $html += '    <button type="button" class="acf-galerie-4-remove-attachment" title="Remove this media">';
      $html += '      <span class="dashicons dashicons-trash"></span>';
      $html += '    </button>';
      $html += '    <button type="button" class="acf-galerie-4-edit-cover" title="Edit this media">';
      $html += '      <span class="dashicons dashicons-edit"></span>';
      $html += '    </button>';
      $html += '  </div>';
      $html += '  <img src="' + icon + '" alt="' + titleAttr + '" title="' + titleAttr + '" />';
      
      if (thumbnail_class === "acf-galerie-4-attachment-icon") {
        $html += '  <div class="acf-galerie-4-file-name">' + titleAttr + '</div>';
      }
      
      $html += '</div>';
    });

    $(container).html($html);
  }

  function validate_selection(container) {
    if (!container || !container.length) return;

    var $container = $(container).closest(".acf-galerie-4-container");
    var $notice = $container.find(".acf-galerie-4-validation-notice");
    var count = $(container).children().length;
    var min = parseInt($(container).data("min-selection")) || 0;
    var max = parseInt($(container).data("max-selection")) || 0;
    var message = "";

    if (String($(container).data("enable-selection-feedback")) === "1") {
      $container
        .find(".acf-galerie-4-selection-count")
        .text(
          max > 0
            ? count + " of " + max + " selected"
            : count + " selected"
        );
    }

    if (min > 0 && count < min) {
      message = "This gallery requires a minimum of " + min + " item" + (min !== 1 ? "s" : "") + ". Currently selected: " + count + ".";
    } else if (max > 0 && count > max) {
      message = "This gallery allows a maximum of " + max + " item" + (max !== 1 ? "s" : "") + ". Currently selected: " + count + ".";
    }

    if (message) {
      $notice.text(message).show();
    } else {
      $notice.text("").hide();
    }
  }

  $(document).on(
    "click touchend",
    ".acf-field-galerie-4 .acf-galerie-4-remove-attachment",
    function () {
      var id = $(this).closest(".attachment-thumbnail-container").data("id");

      if (
        id &&
        confirm(
          "You are about to remove this media from the gallery, are you sure?"
        )
      ) {
        var $container = $(`.attachment-thumbnail-container-${id}`).closest(".acf-galerie-4-attachments");
        $(`.attachment-thumbnail-container-${id}`).remove();
        validate_selection($container);
      }
    }
  );

  $(document).on("click", ".acf-field-galerie-4 .acf-galerie-4-edit-cover", function () {
    var $tile = $(this).closest(".attachment-thumbnail-container");
    if (Number($tile.data("id"))) open_cover_popup($tile);
  });

  $(document).on("click", ".acf-galerie-4-cover-popup__choose", function () {
    var $popup = $("#acf-galerie-4-cover-popup");
    var $tile = $popup.data("tile");
    if (!$tile || typeof wp.media === "undefined") return;
    var pdf_id = Number($tile.data("id"));
    var container = $tile.closest(".acf-galerie-4-attachments");
    var frame = wp.media({
      title: "Choose media cover",
      button: { text: "Use this cover" },
      multiple: false,
      library: { type: "image" },
    });
    frame.on("select", function () {
      var cover = frame.state().get("selection").first();
      if (!cover) return;
      save_pdf_cover(container, pdf_id, cover.id, function (data) {
        var cover_urls = $(container).data("cover-urls") || {};
        cover_urls[pdf_id] = data.cover_url;
        $(container).data("cover-urls", cover_urls);
        update_pdf_cover($tile, data.cover_url, data.preview_url, data.cover_id, $tile.data("fallback-icon"));
        $popup.find(".acf-galerie-4-cover-popup__remove").prop("disabled", false);
        $popup.find("#acf-galerie-4-remove-cover-help").text("Remove the current custom cover.");
        close_cover_popup();
      });
    });
    frame.open();
  });

  $(document).on("click", ".acf-galerie-4-cover-popup__remove", function () {
    var $popup = $("#acf-galerie-4-cover-popup");
    var $tile = $popup.data("tile");
    if (!$tile) return;
    var pdf_id = Number($tile.data("id"));
    var container = $tile.closest(".acf-galerie-4-attachments");
    save_pdf_cover(container, pdf_id, 0, function (data) {
      var cover_urls = $(container).data("cover-urls") || {};
      delete cover_urls[pdf_id];
      $(container).data("cover-urls", cover_urls);
      update_pdf_cover($tile, "", data.preview_url, 0, $tile.data("fallback-icon"));
      $popup.find(".acf-galerie-4-cover-popup__remove").prop("disabled", true);
      $popup.find("#acf-galerie-4-remove-cover-help").text("A custom cover is not currently set.");
      close_cover_popup();
    });
  });

    $(document).on("click", ".acf-galerie-4-cover-popup__replace", function () {
      var $popup = $("#acf-galerie-4-cover-popup");
      var $tile = $popup.data("tile");
      if (!$tile || typeof wp.media === "undefined") return;
      var old_media_id = Number($tile.data("id"));
      var container = $tile.closest(".acf-galerie-4-attachments");
      var frame = wp.media({
        title: "Replace Media",
        button: { text: "Replace Media" },
        multiple: false,
      });
      frame.on("select", function () {
        var replacement = frame.state().get("selection").first();
        if (!replacement) return;
        var replacement_json = replacement.toJSON();
        replace_media(container, old_media_id, replacement.id, function (data) {
          var old_id = old_media_id;
          var new_id = data.media_id;
          var cover_urls = $(container).data("cover-urls") || {};
          delete cover_urls[old_id];
          if (data.cover_url) cover_urls[new_id] = data.cover_url;
          $(container).data("cover-urls", cover_urls);
          $tile.attr("data-id", new_id);
          $tile.attr("data-mime", data.mime);
          $tile.attr("data-cover-id", data.cover_id || "");
          $tile.attr("data-preview-url", data.preview_url || "");
          $tile.attr("data-media-image-url", data.media_image_url || "");
          $tile.attr("data-alt", data.alt || "");
          $tile.attr("data-title", data.title || "");
          $tile.attr("data-caption", data.caption || "");
          $tile.attr("data-description", data.description || "");
          $tile.removeClass("attachment-thumbnail-container-" + old_id).addClass("attachment-thumbnail-container-" + new_id);
          $tile.find('input[type="hidden"]').val(new_id);
          var source = data.cover_url || data.preview_url || data.media_image_url || replacement_json.icon || "";
          $tile.find("img").first().attr("src", source).attr("alt", data.alt || data.title).attr("title", data.title);
          $tile.removeClass("acf-galerie-4-attachment-icon acf-galerie-4-attachment-thumbnail");
          $tile.addClass(source && source !== replacement_json.icon ? "acf-galerie-4-attachment-thumbnail" : "acf-galerie-4-attachment-icon");
          $tile.find(".acf-galerie-4-file-name").remove();
          if (source === replacement_json.icon || !source) {
            $tile.append('<div class="acf-galerie-4-file-name">' + $("<div/>").text(data.title).html() + "</div>");
          }
          close_cover_popup();
        });
      });
      frame.open();
    });

  $(document).on("click", ".acf-galerie-4-cover-popup-overlay", close_cover_popup);

  $(document).on(
    "touchstart",
    ".acf-field-galerie-4 .attachment-thumbnail-container img",
    function (event) {
      event.stopPropagation();

      let $actions = $(this)
        .closest(".attachment-thumbnail-container")
        .find(".acf-galerie-4-media-actions");

      if ($actions.css("opacity") === "1") {
        $actions.css("opacity", "0");
        $actions.css("display", "none");
      } else {
        $(".acf-galerie-4-media-actions").css("opacity", "0");
        $actions.css("opacity", "1");
        $actions.css("display", "flex");
      }
    }
  );

  if (typeof acf.add_action !== "undefined") {
    /**
     * Run initialize_field when existing fields of this type load,
     * or when new fields are appended via repeaters or similar.
     */
    acf.add_action("ready_field/type=galerie-4", initialize_field);
    acf.add_action("append_field/type=galerie-4", initialize_field);
  }
})(jQuery);
