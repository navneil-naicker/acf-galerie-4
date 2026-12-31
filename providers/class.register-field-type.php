<?php
/**
 * Defines the custom field type class.
 */

if (!defined('ABSPATH')) {
	exit;
}

class acfg4_register_field_type extends \acf_field
{
	/**
	 * Controls field type visibilty in REST requests.
	 *
	 * @var bool
	 */
	public $show_in_rest = true;

	/**
	 * Environment values relating to the theme or plugin.
	 *
	 * @var array $env Plugin or theme context such as 'url' and 'version'.
	 */
	private $env;

	/**
	 * Initializes the custom field type with its properties and defaults.
	 *
	 * This constructor sets up the essential information and configurations
	 * for the custom ACF field type `galerie-4`. It defines:
	 * - Name and label for identification and display in the UI.
	 * - Category under which the field type is listed in the picker.
	 * - Description for the field type, displayed in field settings.
	 * - Links to documentation and tutorial resources for user guidance.
	 * - Default settings specific to this field type.
	 * - Environment settings, including the plugin version.
	 *
	 * Inherits functionality from the parent field type class.
	 */
	public function __construct()
	{
		/**
		 * Field type reference used in PHP and JS code.
		 *
		 * No spaces. Underscores allowed.
		 */
		$this->name = ACFG4_PLUGIN_TYPE;

		/**
		 * Field type label.
		 *
		 * For public-facing UI. May contain spaces.
		 */
		$this->label = __('Galerie 4', 'acf-galerie-4');

		/**
		 * The category the field appears within in the field type picker.
		 */
		$this->category = 'content';

		/**
		 * Field type Description.
		 *
		 * For field descriptions. May contain spaces.
		 */
		$this->description = __('Enhance your WordPress website with ACF Galerie 4, a powerful and customizable gallery plugin.', 'acf-galerie-4');

		/**
		 * Field type Doc URL.
		 *
		 * For linking to a documentation page. Displayed in the field picker modal.
		 */
		$this->doc_url = 'https://www.navz.me/';

		/**
		 * Field type Tutorial URL.
		 *
		 * For linking to a tutorial resource. Displayed in the field picker modal.
		 */
		$this->tutorial_url = 'https://www.navz.me/';

		/**
		 * Defaults for your custom user-facing settings for this field type.
		 */
		$this->defaults = array();

		$this->env = array(
			'version' => ACFG4_VERSION,
		);

		parent::__construct();

		add_filter('plugin_action_links_acf-galerie-4/acf-galerie-4.php', array($this, 'add_action_link'));
		add_action('wp_ajax_acfg4_save_pdf_cover', array($this, 'save_pdf_cover'));
		add_action('wp_ajax_acfg4_save_media_details', array($this, 'save_media_details'));
		add_action('wp_ajax_acfg4_replace_media', array($this, 'replace_media'));
	}

	/**
	 * Add a custom action link next to "Deactivate" on the plugins page.
	 *
	 * @param array $links An array of existing action links.
	 * @return array Modified array of action links.
	 */
	function add_action_link($links)
	{
		// Append the link to the end of the array
		$links[] = '<a href="#" id="acfg4-migrate">Migrate</a>';

		if (!file_exists(WP_PLUGIN_DIR . '/acf-galerie-4-pro/acf-galerie-4-pro.php')) {
			$links[] = '<a href="https://galerie4.com/" target="_blank" style="color:#b32d2e;font-weight:bold;" title="Get ACF Galerie 4 Pro version">Go Pro</a>';
		}

		return $links;
	}

	/**
	 * Settings to display when users configure a field of this type.
	 *
	 * These settings appear on the ACF “Edit Field Group” admin page when
	 * setting up the field.
	 *
	 * @param array $field
	 * @return void
	 */
	public function render_field_settings($field)
	{
		// To render field settings on other tabs in ACF 6.0+:
		// https://www.advancedcustomfields.com/resources/adding-custom-settings-fields/#moving-field-setting

		acf_render_field_setting(
			$field,
			array(
			'label' => __('Return Format', 'acf'),
			'instructions' => '',
			'type' => 'radio',
			'name' => 'return_format',
			'layout' => 'horizontal',
			'choices' => array(
				'media_array' => __('Media Array', 'acf'),
				'media_url' => __('Media URL', 'acf'),
				'media_id' => __('Media ID', 'acf'),
			),
		)
		);
		acf_render_field_setting(
			$field,
			array(
			'label' => __('Button Label', 'acf-galerie-4'),
			'instructions' => __('Customize the add media button text.', 'acf-galerie-4'),
			'type' => 'text',
			'name' => 'button_label',
			'placeholder' => __('Add Media', 'acf-galerie-4'),
		)
		);
		acf_render_field_setting(
			$field,
			array(
				'label' => __('Live Selection Count and Improved Maximum Limit', 'acf-galerie-4'),
				'instructions' => __('Show a live item count and count existing gallery items toward the maximum selection limit.', 'acf-galerie-4'),
				'type' => 'true_false',
				'name' => 'enable_selection_feedback',
				'ui' => 1,
				'default_value' => 0,
			)
		);
	}

	public function render_field_validation_settings($field)
	{
		acf_render_field_setting(
			$field,
			array(
			'label' => __('Allowed File Types', 'acf'),
			'hint' => __('Enter file extensions separated by commas. Leave empty to allow all.', 'acf'),
			'type' => 'text',
			'name' => 'mime_types',
		)
		);

		acf_render_field_setting(
			$field,
			array(
			'label' => __('Minimum Selection', 'acf'),
			'instructions' => __('Minimum number of items that must be selected in the gallery.', 'acf'),
			'type' => 'number',
			'name' => 'min_selection',
			'min' => 0,
		)
		);

		acf_render_field_setting(
			$field,
			array(
			'label' => __('Maximum Selection', 'acf'),
			'instructions' => __('Maximum number of items allowed in the gallery. Leave empty for no limit.', 'acf'),
			'type' => 'number',
			'name' => 'max_selection',
			'min' => 0,
		)
		);
	}

	/**
	 * HTML content to show when a publisher edits the field on the edit screen.
	 *
	 * @param array $field The field settings and values.
	 * @return void
	 */
	public function render_field($field)
	{
		$attachments = array();
		if (!empty($field) && !empty($field['value']) && is_array($field['value'])) {
			$attachment_ids = array_map('intval', $field['value']);
			$attachments = $this->transform($attachment_ids);
		}

		$button_label = !empty($field['button_label']) ? $field['button_label'] : __('Add Media', 'acf-galerie-4');
		$enable_selection_feedback = !empty($field['enable_selection_feedback']);
		$post_id = (int) get_the_ID();
		$cover_mapping = array();
		if ($post_id) {
			$cover_mapping = json_decode((string) get_post_meta($post_id, '_acfg4_gallery_covers_' . sanitize_key($field['key']), true), true);
			if (!is_array($cover_mapping)) {
				$cover_mapping = array();
			}
		}
		$cover_mapping_json = wp_json_encode(array_map('intval', $cover_mapping));
		$cover_urls = array();
		foreach ($cover_mapping as $pdf_id => $cover_id) {
			$cover_url = wp_attachment_is_image((int) $cover_id)
				? (wp_get_attachment_image_url((int) $cover_id, 'medium') ?: wp_get_attachment_image_url((int) $cover_id, 'full'))
				: '';
			if ($cover_url) {
				$cover_urls[(int) $pdf_id] = $cover_url;
			}
		}
		$cover_urls_json = wp_json_encode($cover_urls);
?>
		<div>
			<div class="<?php echo esc_attr($this->add_class('container')); ?>">
				<input type="hidden" name="<?php echo esc_attr($field['name']); ?>" value="" />
				<?php
		$resolved_mime_types = '';
		if (!empty($field['mime_types'])) {
			$extensions = array_map('trim', explode(',', strtolower($field['mime_types'])));
			$extensions = array_filter($extensions);
			$wp_mime_types = wp_get_mime_types();
			$resolved = array();
			foreach ($extensions as $ext) {
				foreach ($wp_mime_types as $exts => $mime) {
					if (preg_match('/(^|\|)' . preg_quote($ext, '/') . '($|\|)/', $exts)) {
						$resolved[] = $mime;
						break;
					}
				}
			}
			$resolved_mime_types = implode(',', array_unique($resolved));
		}
?>
				<div
					class="<?php echo esc_attr($this->add_class('attachments')); ?>
						   <?php echo esc_attr($this->add_class('attachments')); ?>-<?php echo esc_attr($field['key']); ?>"
					data-name="<?php echo esc_attr($field['name']); ?>"
					data-mime-types="<?php echo esc_attr($resolved_mime_types); ?>"
					data-min-selection="<?php echo esc_attr($field['min_selection'] ?? ''); ?>"
					data-max-selection="<?php echo esc_attr($field['max_selection'] ?? ''); ?>"
					data-enable-selection-feedback="<?php echo esc_attr($enable_selection_feedback ? '1' : '0'); ?>"
					data-button-label="<?php echo esc_attr($button_label); ?>"
					data-post-id="<?php echo esc_attr($post_id); ?>"
					data-field-key="<?php echo esc_attr($field['key']); ?>"
					data-cover-mapping="<?php echo esc_attr($cover_mapping_json ?: '{}'); ?>"
					data-cover-urls="<?php echo esc_attr($cover_urls_json ?: '{}'); ?>">
					<?php if ($attachments): ?>
						<?php
			foreach ($attachments as $item):
				$attachment_id = $item['attachment']->ID;
				$attachment_title = $item['attachment']->post_title;
				$attachment_caption = $item['attachment']->post_excerpt;
				$attachment_description = $item['attachment']->post_content;
				$attachment_alt = get_post_meta($attachment_id, '_wp_attachment_image_alt', true);
				$thumbnail_class = $this->add_class('attachment-thumbnail');
				$thumbnail = $item['metadata']['thumbnail']['file_url'] ?? "";
				$attachment_mime = $item['attachment']->post_mime_type;
				$cover_id = (int) ($cover_mapping[$attachment_id] ?? 0);
				$cover_url = $cover_id && wp_attachment_is_image($cover_id)
					? (wp_get_attachment_image_url($cover_id, 'medium') ?: wp_get_attachment_image_url($cover_id, 'full'))
					: '';
				if ($cover_url) {
					$thumbnail = $cover_url;
				}
				if (empty($thumbnail)):
					$thumbnail = includes_url('images/media/text.png');
					$thumbnail_class = $this->add_class('attachment-icon');
				endif;
?>
							<div data-id="<?php echo esc_attr($attachment_id); ?>" data-mime="<?php echo esc_attr($attachment_mime); ?>" data-cover-id="<?php echo esc_attr($cover_id); ?>" data-preview-url="<?php echo esc_url($item['metadata']['thumbnail']['file_url'] ?? ''); ?>" data-fallback-icon="<?php echo esc_url(includes_url('images/media/text.png')); ?>" data-media-image-url="<?php echo esc_url(wp_attachment_is_image($attachment_id) ? (wp_get_attachment_image_url($attachment_id, 'medium') ?: wp_get_attachment_image_url($attachment_id, 'full')) : ''); ?>" data-alt="<?php echo esc_attr($attachment_alt); ?>" data-title="<?php echo esc_attr($attachment_title); ?>" data-caption="<?php echo esc_attr($attachment_caption); ?>" data-description="<?php echo esc_attr($attachment_description); ?>" class="<?php echo esc_attr('attachment-thumbnail-container'); ?> <?php echo esc_attr("attachment-thumbnail-container-{$attachment_id}"); ?> <?php echo esc_attr($thumbnail_class); ?>">
								<input type="hidden" name="<?php echo esc_attr($field['name']); ?>[]" value="<?php echo esc_attr($attachment_id); ?>" />
								<div class="<?php echo esc_attr($this->add_class('media-actions')); ?>">
									<button
										type="button"
										class="<?php echo esc_attr($this->add_class('remove-attachment')); ?>"
										title="Remove this media">
										<span class="dashicons dashicons-trash"></span>
									</button>
									<button type="button" class="<?php echo esc_attr($this->add_class('edit-cover')); ?>" title="<?php echo esc_attr__('Edit this media', 'acf-galerie-4'); ?>">
										<span class="dashicons dashicons-edit"></span>
									</button>
								</div>
								<img 
									src="<?php echo esc_url($thumbnail); ?>"
									alt="<?php echo esc_attr($attachment_alt ?: $attachment_title); ?>"
									title="<?php echo esc_attr($attachment_title); ?>"
								/>
								<?php if ($thumbnail_class == $this->add_class('attachment-icon')): ?>
									<div class="<?php echo esc_attr($this->add_class('file-name')); ?>"><?php echo esc_attr($attachment_title); ?></div>
								<?php
				endif; ?>
							</div>
						<?php
			endforeach; ?>
					<?php
		endif; ?>
				</div>
				<?php if ($enable_selection_feedback): ?>
					<div class="<?php echo esc_attr($this->add_class('selection-count')); ?>" aria-live="polite" role="status"></div>
				<?php endif; ?>
				<div class="<?php echo esc_attr($this->add_class('validation-notice')); ?>" style="display:none;"></div>
				<div>
					<button type="button" class="button button-primary <?php echo esc_attr($this->add_class('add-media')); ?>">
						<span class="dashicons dashicons-plus-alt2"></span>
						<?php echo esc_html($button_label); ?>
					</button>
				</div>
			</div>
		</div>
	<?php
	}

	/**
	 * Validates and processes the submitted field value before saving it.
	 *
	 * This function performs the following tasks:
	 * - Verifies the nonce for security to ensure the request is valid.
	 * - Checks the presence of the required POST data for the field.
	 * - Sanitizes and processes the input value into an array of integers.
	 *
	 * If the nonce validation fails or required data is missing, the function 
	 * terminates execution to prevent further processing.
	 *
	 * @param mixed $value    The raw value submitted for the field.
	 * @param int   $post_id  The ID of the post where the field is being updated.
	 * @param array $field    The field configuration array, containing metadata about the field.
	 * 
	 * @return array An array of sanitized integer values representing the field's data.
	 */
	/**
	 * Validates the field value before saving.
	 *
	 * Checks the gallery item count against Minimum Selection and Maximum Selection settings.
	 *
	 * @param bool|string $valid   Whether the value is valid (true) or the error message.
	 * @param mixed       $value   The field value.
	 * @param array       $field   The field configuration.
	 * @param string      $input   The input element's name attribute.
	 *
	 * @return bool|string True if valid, or an error message string.
	 */
	function validate_value($valid, $value, $field, $input)
	{
		if (!$valid) {
			return $valid;
		}

		$count = (is_array($value)) ? count(array_filter($value)) : 0;

		$min = !empty($field['min_selection']) ? (int)$field['min_selection'] : 0;
		$max = !empty($field['max_selection']) ? (int)$field['max_selection'] : 0;

		if ($min > 0 && $count < $min) {
			return sprintf(
				__('This gallery requires a minimum of %d %s.', 'acf-galerie-4'),
				$min,
				_n('item', 'items', $min, 'acf-galerie-4')
			);
		}

		if ($max > 0 && $count > $max) {
			return sprintf(
				__('This gallery allows a maximum of %d %s.', 'acf-galerie-4'),
				$max,
				_n('item', 'items', $max, 'acf-galerie-4')
			);
		}

		return $valid;
	}

	function update_value($value, $post_id, $field)
	{
		if (empty($value) || !is_array($value))
			return array();

		return array_map('intval', $value);
	}

	/**
	 * Formats the field value into a structured attachment data array.
	 *
	 * Converts raw attachment IDs into integer values, validates them, and 
	 * transforms the data into a detailed structure with attachment metadata.
	 *
	 * - If the input `$value` is empty, an empty array is returned.
	 * - Valid attachment IDs are passed to the `transform` method for processing.
	 *
	 * @param mixed $value    The raw field value, typically an array of attachment IDs.
	 * @param int   $post_id  The ID of the post where the field is being used.
	 * @param array $field    The field configuration array.
	 * 
	 * @return array Structured attachment data generated by the `transform` method.
	 */
	function format_value($value, $post_id, $field)
	{
		// Return empty array if value is empty or not an array.
		if (empty($value) || !is_array($value))
			return array();

		// Sanitize attachment IDs.
		$attachment_ids = array_map('intval', $value);

		// Return early if there are no attachment IDs.
		if (empty($attachment_ids))
			return array();

		// Return IDs if that's what the field is set to.
		if (($field['return_format'] ?? '') == 'media_id') {
			return $attachment_ids;
		}

		// Return URLs if that's what the field is set to.
		if (($field['return_format'] ?? '') == 'media_url') {
			$metadata = $this->transform($attachment_ids);
			$attachment_urls = array();
			foreach ($metadata as $key => $item) {
				$metadata_urls = array();
				foreach ($item['metadata'] as $k => $v) {
					$metadata_urls[$k] = $v['file_url'] ?? "";
				}
				$attachment_urls[] = $metadata_urls;
			}
			return $attachment_urls;
		}

		// Default: return full media array.
		return $this->transform($attachment_ids);
	}

	/**
	 * Transforms attachment IDs into structured attachment and metadata information.
	 *
	 * Fetches attachment data for the provided IDs and formats the output 
	 * to include detailed metadata such as file information, dimensions, 
	 * MIME types, and URLs for different image sizes.
	 *
	 * - Non-image attachments include basic file metadata such as MIME type and file size.
	 * - Image attachments include metadata for the full image as well as additional sizes.
	 *
	 * Sensitive fields like `post_password` and `guid` are removed from the attachment object.
	 *
	 * @param array $attachment_ids List of attachment IDs to retrieve and transform.
	 *
	 * @return array A structured array containing attachment data and metadata. 
	 *               Each element includes:
	 *               - 'attachment': The sanitized attachment object.
	 *               - 'metadata': An array of metadata details (e.g., file size, URLs).
	 */
	public function transform($attachment_ids)
	{
		$attachment_data = array();
		$attachments = $this->get_attachments($attachment_ids);

		if (!empty($attachments)) {
			foreach ($attachments as $attachment) {
				$metadata = array();

				if (!preg_match('/image\/\w+/', $attachment->post_mime_type)) {
					$file_url = wp_get_attachment_url($attachment->ID);
					$file_path = get_attached_file($attachment->ID);
					$file_size = ($file_path && file_exists($file_path)) ? filesize($file_path) : 0;
					$metadata['file'] = array(
						"file" => basename($file_url),
						"mime_type" => $attachment->post_mime_type,
						"file_size" => $file_size,
						'file_url' => $file_url ?? ""
					);
					if ('application/pdf' === $attachment->post_mime_type) {
						$attachment_metadata = wp_get_attachment_metadata($attachment->ID);
						$preview_file = $attachment_metadata['sizes']['thumbnail']['file'] ?? '';
						if (is_string($preview_file) && '' !== $preview_file && $file_url) {
							$metadata['thumbnail'] = array(
								'file' => $preview_file,
								'file_url' => trailingslashit(dirname($file_url)) . $preview_file,
							);
						}
					}
				}
				else {
					$md = wp_get_attachment_metadata($attachment->ID);

					$metadata['full'] = array(
						"file" => $md['file'] ?? "",
						"width" => $md['width'] ?? "",
						"height" => $md['height'] ?? "",
						"mime_type" => $attachment->post_mime_type,
						"file_size" => $md['filesize'],
						'file_url' => wp_get_attachment_image_src($attachment->ID, 'full')[0]
					);

					if (!empty($md['sizes'])) {
						foreach ($md['sizes'] as $key => $value) {
							$file_url = wp_get_attachment_image_src($attachment->ID, $key);
							$key = str_replace('-', '_', $key);
							$key = str_replace('filesize', 'file_size', $key);
							$value['file_url'] = !empty($file_url && $file_url[0]) ? $file_url[0] : "";
							$metadata[$key] = $value;
						}
					}
				}

				$attachment_data[] = array(
					'attachment' => $attachment,
					'metadata' => $metadata
				);
			}
		}

		return $attachment_data;
	}

	public function save_pdf_cover()
	{
		check_ajax_referer('acfg4_save_pdf_cover', 'nonce');

		$post_id = (int) ($_POST['post_id'] ?? 0);
		$field_key = sanitize_key(wp_unslash($_POST['field_key'] ?? ''));
		$pdf_id = (int) ($_POST['pdf_id'] ?? 0);
		$cover_id = (int) ($_POST['cover_id'] ?? 0);

		if (!$post_id || !$field_key || !$pdf_id || !current_user_can('edit_post', $post_id)) {
			wp_send_json_error(array('message' => __('Invalid PDF cover request.', 'acf-galerie-4')), 400);
		}

		$field = get_field_object($field_key, $post_id, false, true);
		$field_value = is_array($field) ? (array) ($field['value'] ?? array()) : array();
		if (!in_array($pdf_id, array_map('intval', $field_value), true) || 'attachment' !== get_post_type($pdf_id)) {
			wp_send_json_error(array('message' => __('The media is not in this gallery.', 'acf-galerie-4')), 400);
		}

		if ($cover_id && !wp_attachment_is_image($cover_id)) {
			wp_send_json_error(array('message' => __('The cover must be an image.', 'acf-galerie-4')), 400);
		}

		$meta_key = '_acfg4_gallery_covers_' . $field_key;
		$mapping = json_decode((string) get_post_meta($post_id, $meta_key, true), true);
		if (!is_array($mapping)) {
			$mapping = array();
		}

		if ($cover_id) {
			$mapping[$pdf_id] = $cover_id;
		} else {
			unset($mapping[$pdf_id]);
		}

		if ($mapping) {
			update_post_meta($post_id, $meta_key, wp_json_encode($mapping));
		} else {
			delete_post_meta($post_id, $meta_key);
		}

		$preview_url = '';
		$metadata = wp_get_attachment_metadata($pdf_id);
		$preview_file = is_array($metadata) ? ($metadata['sizes']['thumbnail']['file'] ?? '') : '';
		$pdf_url = wp_get_attachment_url($pdf_id);
		if (is_string($preview_file) && '' !== $preview_file && $pdf_url) {
			$preview_url = trailingslashit(dirname($pdf_url)) . $preview_file;
		}

		wp_send_json_success(array(
			'cover_id' => $cover_id,
			'cover_url' => $cover_id ? (wp_get_attachment_image_url($cover_id, 'medium') ?: wp_get_attachment_image_url($cover_id, 'full')) : '',
			'preview_url' => $preview_url,
		));
	}

	public function save_media_details()
	{
		check_ajax_referer('acfg4_save_media_details', 'nonce');

		$post_id = (int) ($_POST['post_id'] ?? 0);
		$field_key = sanitize_key(wp_unslash($_POST['field_key'] ?? ''));
		$media_id = (int) ($_POST['media_id'] ?? 0);
		$alt = sanitize_text_field(wp_unslash($_POST['alt'] ?? ''));
		$title = sanitize_text_field(wp_unslash($_POST['title'] ?? ''));
		$caption = wp_kses_post(wp_unslash($_POST['caption'] ?? ''));
		$description = wp_kses_post(wp_unslash($_POST['description'] ?? ''));

		if (!$post_id || !$field_key || !$media_id || !current_user_can('edit_post', $post_id) || !current_user_can('edit_post', $media_id)) {
			wp_send_json_error(array('message' => __('Invalid media details request.', 'acf-galerie-4')), 400);
		}

		$field = get_field_object($field_key, $post_id, false, true);
		$field_value = is_array($field) ? (array) ($field['value'] ?? array()) : array();
		if (!in_array($media_id, array_map('intval', $field_value), true) || 'attachment' !== get_post_type($media_id)) {
			wp_send_json_error(array('message' => __('The media is not in this gallery.', 'acf-galerie-4')), 400);
		}

		$updated = wp_update_post(array(
			'ID' => $media_id,
			'post_title' => $title,
			'post_excerpt' => $caption,
			'post_content' => $description,
		), true);
		if (is_wp_error($updated)) {
			wp_send_json_error(array('message' => $updated->get_error_message()), 400);
		}

		if ($alt) {
			update_post_meta($media_id, '_wp_attachment_image_alt', $alt);
		} else {
			delete_post_meta($media_id, '_wp_attachment_image_alt');
		}

		wp_send_json_success(array(
			'alt' => $alt,
			'title' => $title,
			'caption' => $caption,
			'description' => $description,
		));
	}

	public function replace_media()
	{
		check_ajax_referer('acfg4_replace_media', 'nonce');

		$post_id = (int) ($_POST['post_id'] ?? 0);
		$field_key = sanitize_key(wp_unslash($_POST['field_key'] ?? ''));
		$old_media_id = (int) ($_POST['old_media_id'] ?? 0);
		$new_media_id = (int) ($_POST['new_media_id'] ?? 0);

		if (!$post_id || !$field_key || !$old_media_id || !$new_media_id || !current_user_can('edit_post', $post_id)) {
			wp_send_json_error(array('message' => __('Invalid replace media request.', 'acf-galerie-4')), 400);
		}

		$field = get_field_object($field_key, $post_id, false, true);
		$field_value = is_array($field) ? (array) ($field['value'] ?? array()) : array();
		$field_ids = array_map('intval', $field_value);
		$old_index = array_search($old_media_id, $field_ids, true);
		if (false === $old_index || 'attachment' !== get_post_type($new_media_id)) {
			wp_send_json_error(array('message' => __('The media cannot be replaced.', 'acf-galerie-4')), 400);
		}
		if ($new_media_id !== $old_media_id && in_array($new_media_id, $field_ids, true)) {
			wp_send_json_error(array('message' => __('The replacement media is already in this gallery.', 'acf-galerie-4')), 400);
		}

		if ($new_media_id !== $old_media_id) {
			$field_ids[$old_index] = $new_media_id;
			$updated = update_field($field_key, $field_ids, $post_id);
			if (false === $updated) {
				$field_name = is_array($field) ? (string) ($field['name'] ?? '') : '';
				if (!$field_name) {
					wp_send_json_error(array('message' => __('Could not update the gallery field.', 'acf-galerie-4')), 400);
				}
				update_post_meta($post_id, $field_name, $field_ids);
				update_post_meta($post_id, '_' . $field_name, $field_key);
			}

			$meta_key = '_acfg4_gallery_covers_' . $field_key;
			$mapping = json_decode((string) get_post_meta($post_id, $meta_key, true), true);
			if (!is_array($mapping)) {
				$mapping = array();
			}
			$mapping_changed = false;
			if (isset($mapping[$old_media_id])) {
				unset($mapping[$old_media_id]);
				$mapping_changed = true;
			}
			if (isset($mapping[$new_media_id])) {
				unset($mapping[$new_media_id]);
				$mapping_changed = true;
			}
			if ($mapping_changed) {
				update_post_meta($post_id, $meta_key, wp_json_encode($mapping));
			}
		}

		$cover_id = 0;
		$mapping = json_decode((string) get_post_meta($post_id, '_acfg4_gallery_covers_' . $field_key, true), true);
		if (is_array($mapping)) {
			$cover_id = (int) ($mapping[$new_media_id] ?? 0);
		}
		$cover_url = $cover_id && wp_attachment_is_image($cover_id)
			? (wp_get_attachment_image_url($cover_id, 'medium') ?: wp_get_attachment_image_url($cover_id, 'full'))
			: '';

		$preview_url = '';
		$metadata = wp_get_attachment_metadata($new_media_id);
		$preview_file = is_array($metadata) ? ($metadata['sizes']['thumbnail']['file'] ?? '') : '';
		$media_url = wp_get_attachment_url($new_media_id);
		if (is_string($preview_file) && '' !== $preview_file && $media_url) {
			$preview_url = trailingslashit(dirname($media_url)) . $preview_file;
		}

		$attachment = get_post($new_media_id);
		wp_send_json_success(array(
			'media_id' => $new_media_id,
			'mime' => $attachment ? $attachment->post_mime_type : '',
			'title' => $attachment ? $attachment->post_title : '',
			'caption' => $attachment ? $attachment->post_excerpt : '',
			'description' => $attachment ? $attachment->post_content : '',
			'alt' => get_post_meta($new_media_id, '_wp_attachment_image_alt', true),
			'cover_id' => $cover_id,
			'cover_url' => $cover_url,
			'preview_url' => $preview_url,
			'media_url' => $media_url ?: '',
			'media_image_url' => wp_attachment_is_image($new_media_id) ? (wp_get_attachment_image_url($new_media_id, 'medium') ?: wp_get_attachment_image_url($new_media_id, 'full')) : '',
		));
	}

	/**
	 * Generates a sanitized CSS class name for an ACF field.
	 *
	 * Prepends a prefix to the provided class name and ensures it is properly escaped.
	 *
	 * @param string $class The class name to be prefixed and sanitized.
	 * 
	 * @return string The sanitized and prefixed CSS class name.
	 */
	function add_class($class)
	{
		return esc_attr("acf-galerie-4-{$class}");
	}

	/**
	 * Prepares an array of HTML attributes for an ACF field.
	 *
	 * Generates attributes including an ID, a nonce for security, 
	 * and a CSS class for the ACF field.
	 *
	 * @param array $field The field configuration array containing field details.
	 * 
	 * @return array Associative array of sanitized HTML attributes for the field.
	 */
	function add_attrs($field)
	{
		return array(
			'id' => esc_attr($field['id']),
			'data-nonce' => wp_create_nonce($field['key']),
			'class' => esc_attr("acf-galerie-4 {$field['class']}"),
		);
	}

	/**
	 * Enqueues CSS and JavaScript needed by HTML in the render_field() method.
	 *
	 * Callback for admin_enqueue_script.
	 *
	 * @return void
	 */
	public function input_admin_enqueue_scripts()
	{
		$url = trailingslashit(plugin_dir_url(ACFG4_PLUGIN));
		$version = $this->env['version'];

		wp_register_script(
			$this->add_class('js'),
			"{$url}assets/js/acf-galerie-4.js",
			array('acf-input'),
			$version,
			array(
				'strategy'  => 'async',
				'in_footer' => true,
			)
		);

		wp_register_style(
			$this->add_class('css'),
			"{$url}assets/css/acf-galerie-4.css",
			array('acf-input'),
			$version
		);

		wp_enqueue_script($this->add_class('js'));
		wp_enqueue_style($this->add_class('css'));
		wp_localize_script(
			$this->add_class('js'),
			'acf_galerie_4_cover',
			array(
				'ajax_url' => admin_url('admin-ajax.php'),
				'nonce'    => wp_create_nonce('acfg4_save_pdf_cover'),
				'details_nonce' => wp_create_nonce('acfg4_save_media_details'),
				'replace_nonce' => wp_create_nonce('acfg4_replace_media'),
			)
		);

		// register & include JS
		wp_enqueue_script('jquery-ui-sortable');

		if (is_admin() && in_array(basename($_SERVER["SCRIPT_NAME"]), array('profile.php', 'term.php', 'edit-tags.php', 'user-edit.php', 'user-new.php'))) {
			wp_enqueue_media();
		}
	}

	/**
	 * Retrieves attachment posts based on the provided attachment IDs.
	 *
	 * Fetches attachment posts matching the given IDs in their original order, 
	 * with a post type of 'attachment' and a status of 'inherit'.
	 *
	 * @param array $attachment_ids List of attachment post IDs to retrieve.
	 *
	 * @return array List of attachment posts that match the criteria.
	 */
	public function get_attachments($attachment_ids)
	{
		return get_posts(
			array(
			'post_type' => 'attachment',
			'post__in' => $attachment_ids,
			'post_status' => 'inherit',
			'orderby' => 'post__in',
			'order' => 'ASC',
			'numberposts' => -1
		)
		);
	}


}