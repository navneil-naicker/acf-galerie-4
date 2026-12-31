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

  function get_cover_popup() {
    var $popup = $("#acf-galerie-4-cover-popup");
    if (!$popup.length) {
      $("body").append(
        '<div class="acf-galerie-4-cover-popup-overlay" hidden></div>' +
        '<div id="acf-galerie-4-cover-popup" class="acf-galerie-4-cover-popup" role="dialog" aria-modal="true" aria-labelledby="acf-galerie-4-cover-popup-title" aria-describedby="acf-galerie-4-cover-popup-description" hidden>' +
          '<div class="acf-galerie-4-cover-popup__header">' +
            '<h2 id="acf-galerie-4-cover-popup-title">Edit</h2>' +
            '<p id="acf-galerie-4-cover-popup-description" class="screen-reader-text">Edit this media attachment details.</p>' +
          '</div>' +
          '<div class="acf-galerie-4-cover-popup__body">' +
            '<div class="acf-galerie-4-cover-popup__panel is-active" role="tabpanel">' +
            '<label>Alt Text<input type="text" name="alt" class="widefat"></label>' +
            '<label>Title<input type="text" name="title" class="widefat"></label>' +
            '<label>Caption<textarea name="caption" rows="3" class="widefat"></textarea></label>' +
            '<label>Description<textarea name="description" rows="5" class="widefat"></textarea></label>' +
            '</div>' +
          '</div>' +
          '<div class="acf-galerie-4-cover-popup__footer">' +
            '<button type="button" class="button acf-galerie-4-cover-popup__close">Close</button>' +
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
    $popup.find('[name="alt"]').val($tile.data("alt") || "");
    $popup.find('[name="title"]').val($tile.data("title") || "");
    $popup.find('[name="caption"]').val($tile.data("caption") || "");
    $popup.find('[name="description"]').val($tile.data("description") || "");
    $overlay.prop("hidden", false);
    $popup.prop("hidden", false);
    $popup.data("trigger", $tile.closest(".attachment-thumbnail-container").find(".acf-galerie-4-edit-cover"));
    $popup.find('[name="alt"]').trigger("focus");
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
      if (pdf) {
        preview_url = attachment.sizes && attachment.sizes.thumbnail ? attachment.sizes.thumbnail.url : "";
      }
      if (pdf && preview_url) {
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

      $html += '<div data-id="' + attachment.id + '" data-preview-url="' + (preview_url || "") + '" data-fallback-icon="' + attrEscaped(attachment.icon) + '" data-alt="' + attrEscaped(attachment.alt) + '" data-title="' + titleAttr + '" data-caption="' + attrEscaped(attachment.caption) + '" data-description="' + attrEscaped(attachment.description) + '" class="attachment-thumbnail-container attachment-thumbnail-container-' + attachment.id + ' ' + thumbnail_class + '">';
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

  $(document).on("click", ".acf-galerie-4-cover-popup-overlay", close_cover_popup);
  $(document).on("click", ".acf-galerie-4-cover-popup__close", close_cover_popup);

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
