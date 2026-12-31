<?php
/**
 * Registers frontend output for ACF Galerie 4 fields.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class acfg4_frontend_gallery {
	private $footer_themes = array();

	public function __construct() {
		add_shortcode( 'acf_galerie_4', array( $this, 'render_shortcode' ) );
		add_action( 'wp_enqueue_scripts', array( $this, 'enqueue_styles' ) );
		add_action( 'wp_enqueue_scripts', array( $this, 'enqueue_script' ) );
		add_action( 'wp_footer', array( $this, 'print_footer_theme_styles' ) );
	}

	public function enqueue_styles() {
		wp_enqueue_style(
			'acfg4-frontend-gallery',
			ACFG4_PLUGIN_URL . 'assets/css/theme.css',
			array(),
			ACFG4_VERSION
		);

		$post = get_post();
		if ( ! $post || ! is_string( $post->post_content ) ) {
			return;
		}

		preg_match_all( '/\[acf_galerie_4\b([^\]]*)\]/i', $post->post_content, $matches );
		foreach ( $matches[1] as $attribute_string ) {
			$attributes = shortcode_parse_atts( $attribute_string );
			$theme      = sanitize_key( is_array( $attributes ) && isset( $attributes['theme'] ) ? $attributes['theme'] : 'grid' );
			$this->enqueue_theme_style( $theme ?: 'grid' );
		}
	}

	public function enqueue_script() {
		$script_path = ACFG4_PLUGIN_DIR . '/assets/js/frontend-gallery.js';
		$script_version = file_exists( $script_path ) ? filemtime( $script_path ) : ACFG4_VERSION;
		wp_enqueue_script(
			'acfg4-frontend-gallery',
			ACFG4_PLUGIN_URL . 'assets/js/frontend-gallery.js',
			array(),
			$script_version,
			true
		);
	}

	private function enqueue_theme_style( $theme ) {
		if ( ! in_array( $theme, $this->get_builtin_themes(), true ) ) {
			return;
		}

		wp_enqueue_style(
			'acfg4-frontend-gallery-' . $theme,
			ACFG4_PLUGIN_URL . 'assets/css/themes/' . $theme . '.css',
			array( 'acfg4-frontend-gallery' ),
			ACFG4_VERSION
		);
	}

	private function get_builtin_themes() {
		return array( 'grid', 'masonry', 'editorial', 'dark', 'compact', 'polaroid', 'rounded', 'spotlight', 'carousel' );
	}

	private function get_pdf_preview_url( $attachment_id, $size ) {
		$metadata = wp_get_attachment_metadata( $attachment_id );
		if ( ! is_array( $metadata ) || ! is_array( $metadata['sizes'] ?? null ) ) {
			return '';
		}

		$preferred_sizes = array( $size, 'large', 'medium', 'thumbnail', 'full' );
		foreach ( array_unique( $preferred_sizes ) as $preferred_size ) {
			$file = $metadata['sizes'][ $preferred_size ]['file'] ?? '';
			if ( ! is_string( $file ) || '' === $file ) {
				continue;
			}

			$pdf_url = wp_get_attachment_url( $attachment_id );
			if ( ! $pdf_url ) {
				return '';
			}

			return trailingslashit( dirname( $pdf_url ) ) . $file;
		}

		return '';
	}

	public function print_footer_theme_styles() {
		foreach ( array_unique( $this->footer_themes ) as $theme ) {
			if ( ! in_array( $theme, $this->get_builtin_themes(), true ) || wp_style_is( 'acfg4-frontend-gallery-' . $theme, 'enqueued' ) ) {
				continue;
			}

			printf(
				'<link rel="stylesheet" id="acfg4-frontend-gallery-%1$s-footer" href="%2$s" media="all">',
				esc_attr( $theme ),
				esc_url( ACFG4_PLUGIN_URL . 'assets/css/themes/' . $theme . '.css?ver=' . rawurlencode( ACFG4_VERSION ) )
			);
		}
	}

	/**
	 * Renders an ACF Galerie 4 field as a responsive gallery.
	 *
	 * @param array|string $attributes Shortcode attributes.
	 * @return string
	 */
	public function render_shortcode( $attributes ) {
		if ( ! function_exists( 'get_field_object' ) ) {
			return '';
		}

		$attributes = shortcode_atts(
			array(
				'field'   => '',
				'post_id' => get_the_ID(),
				'size'    => 'medium_large',
				'theme'   => 'grid',
				'lightbox' => 'true',
				'lightbox_caption' => 'caption',
			),
			$attributes,
			'acf_galerie_4'
		);

		$field_name = sanitize_text_field( $attributes['field'] );
		$post_id    = absint( $attributes['post_id'] );
		$size       = sanitize_key( $attributes['size'] );
		$theme      = sanitize_key( $attributes['theme'] );
		$lightbox   = sanitize_key( $attributes['lightbox'] );
		$lightbox_caption = sanitize_key( $attributes['lightbox_caption'] );
		if ( '' === $theme ) {
			$theme = 'grid';
		}
		$lightbox_enabled = ! in_array( $lightbox, array( '0', 'false', 'no', 'off' ), true );
		$lightbox_captions = array( 'alt', 'title', 'caption', 'description', 'none' );
		if ( ! in_array( $lightbox_caption, $lightbox_captions, true ) ) {
			$lightbox_caption = 'caption';
		}
		$this->footer_themes[] = $theme;

		if ( '' === $field_name || ! $post_id ) {
			return '';
		}

		$field = get_field_object( $field_name, $post_id, false, true );
		if ( ! is_array( $field ) || ACFG4_PLUGIN_TYPE !== ( $field['type'] ?? '' ) ) {
			return '';
		}

		$attachment_ids = $field['value'] ?? array();
		if ( ! is_array( $attachment_ids ) || empty( $attachment_ids ) ) {
			return '';
		}

		$items = '';
		foreach ( $attachment_ids as $attachment_id ) {
			$attachment_id = absint( $attachment_id );
			if ( ! $attachment_id || 'attachment' !== get_post_type( $attachment_id ) ) {
				continue;
			}

			$url = wp_get_attachment_url( $attachment_id );
			if ( ! $url ) {
				continue;
			}

			if ( wp_attachment_is_image( $attachment_id ) ) {
				$image = wp_get_attachment_image(
					$attachment_id,
					$size ?: 'medium_large',
					false,
					array( 'class' => 'acf-galerie-4-gallery__image' )
				);

				if ( ! $image ) {
					continue;
				}

				$attachment_title = get_the_title( $attachment_id );
				$attachment_caption = get_post_field( 'post_excerpt', $attachment_id );
				$attachment_description = get_post_field( 'post_content', $attachment_id );
				$attachment_alt = get_post_meta( $attachment_id, '_wp_attachment_image_alt', true );
				$caption_value = 'alt' === $lightbox_caption ? $attachment_alt : '';
				if ( 'title' === $lightbox_caption ) {
					$caption_value = $attachment_title;
				} elseif ( 'caption' === $lightbox_caption ) {
					$caption_value = $attachment_caption;
				} elseif ( 'description' === $lightbox_caption ) {
					$caption_value = $attachment_description;
				} elseif ( 'none' === $lightbox_caption ) {
					$caption_value = '';
				}
				if ( 'caption' !== $lightbox_caption && 'none' !== $lightbox_caption && '' === $caption_value ) {
					$caption_value = $attachment_alt ?: $attachment_title;
				}

				$items .= sprintf(
					'<li class="acf-galerie-4-gallery__item acf-galerie-4-gallery__item--image"><a href="%1$s"%3$s data-acfg4-caption="%4$s">%2$s</a></li>',
					esc_url( $url ),
					$image,
					$lightbox_enabled ? ' data-acfg4-lightbox="true"' : '',
					esc_attr( $caption_value )
				);
				continue;
			}

			if ( wp_attachment_is( 'video', $attachment_id ) ) {
				$video_attributes = array(
					'src'      => $url,
					'preload'  => 'metadata',
					'controls' => 'controls',
				);
				$video = wp_video_shortcode(
					$video_attributes
				);

				if ( ! $video ) {
					continue;
				}

				$items .= sprintf(
					'<li class="acf-galerie-4-gallery__item acf-galerie-4-gallery__item--video">%s</li>',
					$video
				);
				continue;
			}

			$title     = get_the_title( $attachment_id );
			if ( 'application/pdf' === get_post_mime_type( $attachment_id ) ) {
				$preview_url = $this->get_pdf_preview_url( $attachment_id, $size );
				if ( $preview_url ) {
					$alt = $title ? sprintf( __( 'Preview of %s', 'acf-galerie-4' ), $title ) : __( 'PDF preview', 'acf-galerie-4' );
					$items .= sprintf(
						'<li class="acf-galerie-4-gallery__item acf-galerie-4-gallery__item--pdf acf-galerie-4-gallery__item--pdf-preview"><a href="%1$s"><img src="%2$s" alt="%3$s" loading="lazy" decoding="async"></a></li>',
						esc_url( $url ),
						esc_url( $preview_url ),
						esc_attr( $alt )
					);
					continue;
				}

			}

			$file_path = wp_parse_url( $url, PHP_URL_PATH );
			$file_type = strtoupper( pathinfo( is_string( $file_path ) ? $file_path : '', PATHINFO_EXTENSION ) );
			$items    .= sprintf(
				'<li class="acf-galerie-4-gallery__item acf-galerie-4-gallery__item--file"><a href="%1$s"><span class="acf-galerie-4-gallery__file-type">%2$s</span><span class="acf-galerie-4-gallery__file-title">%3$s</span></a></li>',
				esc_url( $url ),
				esc_html( $file_type ?: __( 'File', 'acf-galerie-4' ) ),
				esc_html( $title ?: basename( $url ) )
			);
		}

		if ( '' === $items ) {
			return '';
		}

		return '<ul class="acf-galerie-4-gallery acf-galerie-4-gallery--' . esc_attr( $theme ) . '" data-acfg4-lightbox-enabled="' . ( $lightbox_enabled ? 'true' : 'false' ) . '">' . $items . '</ul>';
	}
}
