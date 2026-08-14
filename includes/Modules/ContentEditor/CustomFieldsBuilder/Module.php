<?php
/**
 * Custom Fields Builder module.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Modules\ContentEditor\CustomFieldsBuilder;

use WP_Superpowers\Core\AbstractModule;
use WP_Superpowers\Core\OptionsStore;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * No-code custom meta field groups.
 *
 * @since 1.0.0
 */
class Module extends AbstractModule {

	const OPTION = OptionsStore::FIELD_GROUPS;

	/**
	 * {@inheritdoc}
	 */
	public function id(): string {
		return 'custom-fields-builder';
	}

	/**
	 * {@inheritdoc}
	 */
	public function name(): string {
		return __( 'Custom Fields Builder', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function description(): string {
		return __( 'Add custom meta fields to posts and pages without writing code. A lightweight ACF alternative.', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function category(): string {
		return 'content-editor';
	}

	/**
	 * {@inheritdoc}
	 */
	public function boot(): void {
		add_action( 'init', array( $this, 'register_rest_meta' ), 20 );
		add_action( 'add_meta_boxes', array( $this, 'register_metaboxes' ) );
		add_action( 'save_post', array( $this, 'save_fields' ), 10, 2 );
	}

	/**
	 * Register post meta for REST / block editor exposure.
	 *
	 * @return void
	 */
	public function register_rest_meta(): void {
		foreach ( self::get_groups() as $group ) {
			$types  = is_array( $group['post_types'] ?? null ) ? $group['post_types'] : array( 'post' );
			$fields = is_array( $group['fields'] ?? null ) ? $group['fields'] : array();
			foreach ( $fields as $field ) {
				$key = sanitize_key( $field['key'] ?? '' );
				if ( ! $key ) {
					continue;
				}
				$meta_key = self::meta_key( $key );
				$type     = sanitize_key( $field['type'] ?? 'text' );
				$schema   = array(
					'type'          => 'number' === $type ? 'number' : 'string',
					'single'        => true,
					'show_in_rest'  => true,
					'auth_callback' => static function ( $allowed, $meta_key_arg, $post_id ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter
						return current_user_can( 'edit_post', $post_id );
					},
				);
				foreach ( $types as $post_type ) {
					register_post_meta( sanitize_key( $post_type ), $meta_key, $schema );
				}
			}
		}
	}

	/**
	 * Get field groups.
	 *
	 * @return array<int, array<string, mixed>>
	 * @since 1.0.0
	 */
	public static function get_groups(): array {
		return OptionsStore::get_array( self::OPTION );
	}

	/**
	 * Build the namespaced post-meta key for a configured field.
	 *
	 * @param string $key Configured field key.
	 * @return string
	 */
	private static function meta_key( string $key ): string {
		return 'wp_superpowers_' . sanitize_key( $key );
	}

	/**
	 * Register metaboxes from saved groups.
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public function register_metaboxes(): void {
		foreach ( self::get_groups() as $group ) {
			$types = is_array( $group['post_types'] ?? null ) ? $group['post_types'] : array( 'post' );
			$title = sanitize_text_field( $group['label'] ?? __( 'Custom Fields', 'wp-superpowers' ) );
			$id    = sanitize_key( $group['id'] ?? 'wp_superpowers_group' );
			foreach ( $types as $type ) {
				add_meta_box(
					'wp_superpowers_cf_' . $id,
					$title,
					array( $this, 'render_metabox' ),
					$type,
					'normal',
					'default',
					array( 'group' => $group )
				);
			}
		}
	}

	/**
	 * Render metabox fields.
	 *
	 * @param \WP_Post $post Post.
	 * @param array    $box  Metabox args.
	 * @return void
	 * @since 1.0.0
	 */
	public function render_metabox( $post, $box ): void {
		$group  = $box['args']['group'] ?? array();
		$fields = is_array( $group['fields'] ?? null ) ? $group['fields'] : array();
		wp_nonce_field( 'wp_superpowers_cf_save_' . ( $group['id'] ?? '' ), 'wp_superpowers_cf_nonce_' . ( $group['id'] ?? '' ) );

		echo '<table class="form-table"><tbody>';
		foreach ( $fields as $field ) {
			$key = sanitize_key( $field['key'] ?? '' );
			if ( ! $key ) {
				continue;
			}
			$label = sanitize_text_field( $field['label'] ?? $key );
			$type  = sanitize_key( $field['type'] ?? 'text' );
			$value = get_post_meta( $post->ID, self::meta_key( $key ), true );
			$name  = 'wp_superpowers_cf[' . esc_attr( $key ) . ']';

			echo '<tr><th><label for="' . esc_attr( $key ) . '">' . esc_html( $label ) . '</label></th><td>';
			switch ( $type ) {
				case 'textarea':
					echo '<textarea class="large-text" rows="4" id="' . esc_attr( $key ) . '" name="' . $name . '">' . esc_textarea( (string) $value ) . '</textarea>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
					break;
				case 'true_false':
					echo '<label><input type="checkbox" id="' . esc_attr( $key ) . '" name="' . $name . '" value="1" ' . checked( $value, '1', false ) . ' /> ' . esc_html__( 'Yes', 'wp-superpowers' ) . '</label>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
					break;
				case 'select':
					$options = array_filter( array_map( 'trim', explode( "\n", (string) ( $field['options'] ?? '' ) ) ) );
					echo '<select id="' . esc_attr( $key ) . '" name="' . $name . '">'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
					echo '<option value="">' . esc_html__( 'Select', 'wp-superpowers' ) . '</option>';
					foreach ( $options as $opt ) {
						echo '<option value="' . esc_attr( $opt ) . '" ' . selected( (string) $value, $opt, false ) . '>' . esc_html( $opt ) . '</option>';
					}
					echo '</select>';
					break;
				case 'number':
					echo '<input type="number" class="regular-text" id="' . esc_attr( $key ) . '" name="' . $name . '" value="' . esc_attr( (string) $value ) . '" />'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
					break;
				case 'url':
					echo '<input type="url" class="regular-text" id="' . esc_attr( $key ) . '" name="' . $name . '" value="' . esc_attr( (string) $value ) . '" />'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
					break;
				case 'image':
					echo '<input type="url" class="regular-text" id="' . esc_attr( $key ) . '" name="' . $name . '" value="' . esc_attr( (string) $value ) . '" placeholder="' . esc_attr__( 'Image URL', 'wp-superpowers' ) . '" />'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
					break;
				default:
					echo '<input type="text" class="regular-text" id="' . esc_attr( $key ) . '" name="' . $name . '" value="' . esc_attr( (string) $value ) . '" />'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
			}
			echo '</td></tr>';
		}
		echo '</tbody></table>';
	}

	/**
	 * Save custom fields.
	 *
	 * @param int      $post_id Post ID.
	 * @param \WP_Post $post    Post.
	 * @return void
	 * @since 1.0.0
	 */
	public function save_fields( $post_id, $post ): void {
		if ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) {
			return;
		}
		if ( ! current_user_can( 'edit_post', $post_id ) ) {
			return;
		}
		if ( ! isset( $_POST['wp_superpowers_cf'] ) || ! is_array( $_POST['wp_superpowers_cf'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Missing
			return;
		}

		$allowed_keys = array();
		foreach ( self::get_groups() as $group ) {
			$nonce_key = 'wp_superpowers_cf_nonce_' . ( $group['id'] ?? '' );
			if ( empty( $_POST[ $nonce_key ] ) || ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST[ $nonce_key ] ) ), 'wp_superpowers_cf_save_' . ( $group['id'] ?? '' ) ) ) {
				continue;
			}
			$types = is_array( $group['post_types'] ?? null ) ? $group['post_types'] : array();
			if ( ! in_array( $post->post_type, $types, true ) ) {
				continue;
			}
			foreach ( (array) ( $group['fields'] ?? array() ) as $field ) {
				$key = sanitize_key( $field['key'] ?? '' );
				if ( $key ) {
					$allowed_keys[ $key ] = sanitize_key( $field['type'] ?? 'text' );
				}
			}
		}

		$raw = wp_unslash( $_POST['wp_superpowers_cf'] ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput,WordPress.Security.NonceVerification.Missing
		foreach ( $allowed_keys as $key => $type ) {
			$value = $raw[ $key ] ?? '';
			if ( 'true_false' === $type ) {
				$value = ! empty( $value ) ? '1' : '0';
			} elseif ( 'number' === $type ) {
				$value = is_numeric( $value ) ? $value : '';
			} elseif ( 'url' === $type || 'image' === $type ) {
				$value = esc_url_raw( (string) $value );
			} elseif ( 'textarea' === $type ) {
				$value = sanitize_textarea_field( (string) $value );
			} else {
				$value = sanitize_text_field( (string) $value );
			}
			update_post_meta( $post_id, self::meta_key( $key ), $value );
		}
	}
}
