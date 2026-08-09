<?php
/**
 * Quick CPT module.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Modules\ContentEditor\QuickCPT;

use WP_Superpowers\Core\AbstractModule;
use WP_Superpowers\Core\OptionsStore;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Register custom post types from the dashboard UI.
 *
 * @since 1.0.0
 */
class Module extends AbstractModule {

	/**
	 * {@inheritdoc}
	 */
	public function id(): string {
		return 'quick-cpt';
	}

	/**
	 * {@inheritdoc}
	 */
	public function name(): string {
		return __( 'Quick Custom Post Types', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function description(): string {
		return __( 'Register custom post types and attach taxonomies without writing code.', 'wp-superpowers' );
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
		add_action( 'init', array( $this, 'register_types' ), 5 );
	}

	/**
	 * Register saved CPTs.
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public function register_types(): void {
		$cpts = OptionsStore::get_array( OptionsStore::CUSTOM_POST_TYPES );

		foreach ( $cpts as $cpt ) {
			$slug = sanitize_key( $cpt['slug'] ?? '' );
			if ( ! $slug || post_type_exists( $slug ) ) {
				continue;
			}

			$label    = sanitize_text_field( $cpt['label'] ?? $slug );
			$singular = sanitize_text_field( $cpt['singular'] ?? $label );

			register_post_type(
				$slug,
				array(
					'labels'       => array(
						'name'          => $label,
						'singular_name' => $singular,
						'add_new_item'  => sprintf(
							/* translators: %s: singular label */
							__( 'Add New %s', 'wp-superpowers' ),
							$singular
						),
						'edit_item'     => sprintf(
							/* translators: %s: singular label */
							__( 'Edit %s', 'wp-superpowers' ),
							$singular
						),
					),
					'public'       => ! isset( $cpt['public'] ) || (bool) $cpt['public'],
					'has_archive'  => ! empty( $cpt['has_archive'] ),
					'show_in_rest' => ! isset( $cpt['show_in_rest'] ) || (bool) $cpt['show_in_rest'],
					'menu_icon'    => sanitize_text_field( $cpt['menu_icon'] ?? 'dashicons-admin-post' ),
					'supports'     => is_array( $cpt['supports'] ?? null ) ? $cpt['supports'] : array( 'title', 'editor' ),
					'taxonomies'   => is_array( $cpt['taxonomies'] ?? null ) ? $cpt['taxonomies'] : array(),
				)
			);
		}
	}
}
