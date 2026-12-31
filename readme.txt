=== ACF Galerie 4 ===
Contributors: navzme
Donate link: https://buymeacoffee.com/navzme
Tags: acf, gallery, images, videos, media
Requires at least: 5.8
Tested up to: 7.0
Stable tag: 1.5.0
Requires PHP: 7.4
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Enhance your WordPress website with ACF Galerie 4, a powerful and customizable gallery plugin.

== Description ==
ACF Galerie 4 is a versatile WordPress plugin designed to simplify the creation and management of media galleries on your website. With its intuitive interface and robust features, you can effortlessly showcase your media in a visually appealing and engaging way.

[youtube https://www.youtube.com/watch?v=te2HOJOF1e4]

=== Features ===
1. **Effortless Gallery Creation**: Build stunning galleries with ease using Advanced Custom Fields (ACF).
2. **Versatile Content**: Showcase documents, images, videos, and more in your galleries.
3. **Seamless Integration**: Leverage the power of WordPress' Restful API for flexible data handling.
4. **User-Friendly Forms**: Allow visitors to submit content directly through front-end forms powered by [acf_form()](https://www.advancedcustomfields.com/resources/acf_form/).
5. **Elementor and Bricks Builder Compatibility (Available in ACF Galerie 4 Pro)**: Enjoy a seamless integration with Elementor and Bricks Builder for even more customization options.
6. **GraphQL Support**: Unlock powerful and flexible queries for your custom galleries with [WPGraphQL](https://wordpress.org/plugins/wp-graphql/) and [WPGraphQL for ACF](https://wordpress.org/plugins/wpgraphql-acf/) integration.
7. **Optional Selection Feedback**: Enable a live gallery item count and have maximum limits include media already selected.
8. **Frontend Gallery Shortcode**: Render a responsive gallery of images and linked files with `[acf_galerie_4 field="gallery_field"]`.

== Selection Feedback ==
The live selection count and improved maximum-limit behavior are optional per field and disabled by default. Enable **Live Selection Count and Improved Maximum Limit** in the Galerie 4 field settings to show the selected item count in the field and media picker, and include existing items when limiting new selections.

== Shortcode ==
Use `[acf_galerie_4 field="gallery_field"]` in a post or page to display an ACF Galerie 4 field from the current post. Add `post_id="123"` to select another post, `size="large"` to choose the WordPress image size, `theme="masonry"` to choose a gallery design, `lightbox="false"` to disable the image lightbox, or `lightbox_caption="title"` to show the attachment Title in the lightbox. Available `lightbox_caption` values are `alt`, `title`, `caption` (default), `description`, and `none`. An empty Caption shows no lightbox caption. Available themes are `grid` (default), `masonry`, `editorial`, `dark`, `compact`, `polaroid`, `rounded`, `spotlight`, and `carousel`. Images open in a lightbox by default and link to their full-size file as a fallback. Non-image media is displayed as a file link or inline video player.

For a custom theme, use a unique lowercase slug such as `theme="mytheme"` and add CSS for `.acf-galerie-4-gallery--mytheme` in your theme stylesheet or WordPress Additional CSS. The plugin loads only the selected built-in theme CSS; custom theme CSS is supplied by your theme. WordPress video attachments play inline with controls. PDFs with WordPress-generated page previews show the preview image and link to the PDF; PDFs without previews remain file links. Other non-image/non-video media remain file links.

== Custom Themes ==
You can create a custom gallery visual theme without editing the plugin files.

Use a unique lowercase shortcode theme slug:

`[acf_galerie_4 field="gallery1" theme="mytheme"]`

Add CSS for that slug using the `.acf-galerie-4-gallery--mytheme` selector. The CSS can be added in WordPress Appearance > Customize > Additional CSS, a child theme stylesheet, a theme stylesheet, or a custom plugin.

Example:

```
.acf-galerie-4-gallery--mytheme {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
}

.acf-galerie-4-gallery--mytheme
.acf-galerie-4-gallery__item--image img {
  width: 100%;
  aspect-ratio: 1 / 1;
  object-fit: cover;
  border-radius: 12px;
}

.acf-galerie-4-gallery--mytheme
.acf-galerie-4-gallery__item--file > a {
  min-height: 160px;
  border-radius: 12px;
  background: #f6f7f7;
}
```

The plugin loads its shared base stylesheet from `assets/css/theme.css`. Built-in themes are stored separately in `assets/css/themes/`, and only the selected built-in theme CSS is loaded.

Custom themes do not have a plugin CSS file. The website owner or developer must provide the custom CSS. Use a unique slug such as `mytheme`, `portfolio-grid`, or `client-dark`.

For a reusable child theme CSS file, enqueue it from the child theme `functions.php`:

```
add_action( 'wp_enqueue_scripts', function () {
	wp_enqueue_style(
		'acfg4-mytheme',
		get_stylesheet_directory_uri() . '/assets/css/acfg4-mytheme.css',
		array( 'acfg4-frontend-gallery' ),
		'1.0.0'
	);
} );
```

For a custom plugin, enqueue the CSS with `acfg4-frontend-gallery` as a dependency so the shared base CSS loads first.

Use the custom theme selector in the custom CSS file:

```
.acf-galerie-4-gallery--mytheme {
  /* Custom layout and appearance */
}
```

=== Links ===
* [Website](https://galerie4.com/?utm_source=wordpress.org&utm_medium=free)
* [Support](https://galerie4.com/support)
* [ACF Galerie 4 Pro](https://galerie4.com/?utm_source=wordpress.org&utm_medium=free&utm_campaign=upgrade)

= PRO =
The ACF Galerie 4 plugin is also available in a professional version, offering more features, enhanced functionality, and greater flexibility. ACF Galerie 4 Pro includes:

* Support for Elemetor
* Support for Bricks Builder
* Lifetime updates
* Priority Support

[Upgrade to ACF Galerie 4 Pro 🚀](https://galerie4.com/?utm_source=wordpress.org&utm_medium=free&utm_campaign=upgrade)

== Installation ==
1. Visit Plugins > Add New
2. Search for “ACF Galerie 4”
3. Install and Activate ACF Galerie 4 from your Plugins page

== Changelog ==
= 1.5.0 =
* [Added] Shortcode theme selection with `grid`, `masonry`, `editorial`, `dark`, `compact`, `polaroid`, `rounded`, `spotlight`, and `carousel` themes.
* [Added] Carousel theme with previous/next controls, dots, keyboard arrows, touch swipe, and responsive sizing.
* [Added] Optional image lightbox with `lightbox="false"` shortcode support and direct full-size image fallback.
* [Added] Custom theme CSS support using a unique `theme="mytheme"` shortcode slug and `.acf-galerie-4-gallery--mytheme` CSS.
* [Added] WordPress-generated PDF first-page previews with a file-card fallback when no preview exists.
* [Added] Media editor popup with Alt Text, Title, Caption, and Description fields.
* [Added] Hover action container for Edit this media and Remove this media controls.
* [Improved] Media editor popup layout, responsive behavior, and Save Changes footer.
* [Fixed] Existing WordPress PDF thumbnail metadata is now used in the admin gallery.

= 1.4.6 =
* [Fixed] Removed the limit on container height

= 1.4.5 =
* [Fixed] Warning: Undefined array key “return_format

= 1.4.4 =
* [Added] Limit container height so that images don't take up the entire screen and squashing the edtitor and other metabox.
* [Added] Return format options and media library settings to the custom field type

= 1.4.3 =
* [Fixed] Added proper capability and nonce checks to migration process

= 1.4.2 =
* [Fixed] array_keys() expects array, null issue in PHP 8.x

= 1.4.1 =
* [Added] Support for ACF Group and Repeater fields.
* [Added] Mobile device support.

= 1.4.0 =
* [Added] Wrapped the main function inside a class to prevent conflicts with other WordPress functions.
* [Added] Added upgrade links to ACF Galerie 4 Pro for better user experience and visibility.

= 1.3.2 =
* [Added] Migrate from ACF Photo Gallery Field or ACF Gallery Pro to ACF Galerie 4.

= 1.3.1 =
* [Fixed] WordPress media library not opening in user edit screen

= 1.3.0 =
* [Added] support for GraphQL
* [Fixed] issue with get_fields()

= 1.2.0 =
* [Added] support for taxonomy
* [Added] support for user profile
* [Added] sort media with drag-and-drop functionality

= 1.1.0 =
* [Added] 7 languages

= 1.0.0 =
* Initial release