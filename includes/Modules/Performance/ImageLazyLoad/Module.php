<?php
/**
 * Image Lazy Load module.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Modules\Performance\ImageLazyLoad;

use WP_Superpowers\Core\AbstractModule;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Add loading=lazy and decoding=async to images.
 *
 * @since 1.0.0
 */
class Module extends AbstractModule {

	/**
	 * {@inheritdoc}
	 */
	public function id(): string {
		return 'image-lazyload';
	}

	/**
	 * {@inheritdoc}
	 */
	public function name(): string {
		return __( 'Image Lazy-Load', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function description(): string {
		return __( 'Add loading="lazy" and decoding="async" to images that do not already declare them.', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function category(): string {
		return 'performance';
	}

	/**
	 * {@inheritdoc}
	 */
	public function default_enabled(): bool {
		return false;
	}

	/**
	 * {@inheritdoc}
	 */
	public function settings_schema(): array {
		return array(
			'content'     => array(
				'type'    => 'boolean',
				'label'   => __( 'Apply to post content', 'wp-superpowers' ),
				'default' => true,
			),
			'attachments' => array(
				'type'    => 'boolean',
				'label'   => __( 'Apply to attachment images', 'wp-superpowers' ),
				'default' => true,
			),
		);
	}

	/**
	 * {@inheritdoc}
	 */
	public function boot(): void {
		if ( $this->get_setting( 'content', true ) ) {
			add_filter( 'the_content', array( $this, 'filter_content' ), 99 );
		}
		if ( $this->get_setting( 'attachments', true ) ) {
			add_filter( 'wp_get_attachment_image_attributes', array( $this, 'filter_attrs' ), 10, 1 );
		}
	}

	/**
	 * Add attributes to content images.
	 *
	 * @param string $content Content.
	 * @return string
	 * @since 1.0.0
	 */
	public function filter_content( string $content ): string {
		if ( false === stripos( $content, '<img' ) ) {
			return $content;
		}

		return preg_replace_callback(
			'/<img\b([^>]*?)>/i',
			static function ( $m ) {
				$attrs = $m[1];
				if ( false === stripos( $attrs, 'loading=' ) ) {
					$attrs .= ' loading="lazy"';
				}
				if ( false === stripos( $attrs, 'decoding=' ) ) {
					$attrs .= ' decoding="async"';
				}
				return '<img' . $attrs . '>';
			},
			$content
		);
	}

	/**
	 * Add attributes to attachment images.
	 *
	 * @param array<string, string> $attr Attributes.
	 * @return array<string, string>
	 * @since 1.0.0
	 */
	public function filter_attrs( array $attr ): array {
		$core_lazy = function_exists( 'wp_lazy_loading_enabled' )
			&& wp_lazy_loading_enabled( 'img', 'wp_get_attachment_image' );
		if ( empty( $attr['loading'] ) && ! $core_lazy ) {
			$attr['loading'] = 'lazy';
		}
		if ( empty( $attr['decoding'] ) ) {
			$attr['decoding'] = 'async';
		}
		return $attr;
	}
}
