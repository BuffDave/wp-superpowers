<?php
/**
 * Meta Inspector module.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Modules\ContentEditor\MetaInspector;

use WP_Superpowers\Core\AbstractModule;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Show all post meta on the edit screen for developers.
 *
 * @since 1.0.0
 */
class Module extends AbstractModule {

	/**
	 * {@inheritdoc}
	 */
	public function id(): string {
		return 'meta-inspector';
	}

	/**
	 * {@inheritdoc}
	 */
	public function name(): string {
		return __( 'Meta Inspector', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function description(): string {
		return __( 'View every post meta key/value on the edit screen — great for debugging custom fields.', 'wp-superpowers' );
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
		add_action( 'add_meta_boxes', array( $this, 'add_box' ) );
	}

	/**
	 * Register meta box for all public post types.
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public function add_box(): void {
		if ( ! current_user_can( 'manage_options' ) ) {
			return;
		}
		$types = get_post_types( array( 'public' => true ), 'names' );
		foreach ( $types as $type ) {
			add_meta_box(
				'wp-superpowers-meta-inspector',
				__( 'Meta Inspector (WP Superpowers)', 'wp-superpowers' ),
				array( $this, 'render' ),
				$type,
				'normal',
				'low'
			);
		}
	}

	/**
	 * Render meta table.
	 *
	 * @param \WP_Post $post Post.
	 * @return void
	 * @since 1.0.0
	 */
	public function render( $post ): void {
		$meta = get_post_meta( $post->ID );
		if ( empty( $meta ) ) {
			echo '<p>' . esc_html__( 'No post meta found.', 'wp-superpowers' ) . '</p>';
			return;
		}

		echo '<table class="widefat striped"><thead><tr><th>' . esc_html__( 'Key', 'wp-superpowers' ) . '</th><th>' . esc_html__( 'Value', 'wp-superpowers' ) . '</th></tr></thead><tbody>';
		foreach ( $meta as $key => $values ) {
			foreach ( (array) $values as $value ) {
				$display = maybe_unserialize( $value );
				if ( is_array( $display ) || is_object( $display ) ) {
					$display = wp_json_encode( $display, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES );
				}
				echo '<tr><td><code>' . esc_html( $key ) . '</code></td><td><pre style="white-space:pre-wrap;margin:0;max-height:200px;overflow:auto">' . esc_html( (string) $display ) . '</pre></td></tr>';
			}
		}
		echo '</tbody></table>';
	}
}
