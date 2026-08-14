<?php
/**
 * Image Converter module.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Modules\MediaLibrary\ImageConverter;

use WP_Superpowers\Core\AbstractModule;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Converts supported images in the browser.
 *
 * @since 1.1.0
 */
class Module extends AbstractModule {

	/**
	 * {@inheritdoc}
	 */
	public function id(): string {
		return 'image-converter';
	}

	/**
	 * {@inheritdoc}
	 */
	public function name(): string {
		return __( 'Image Converter', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function description(): string {
		return __( 'Convert HEIC, JPG, PNG, WebP, GIF, BMP, TIFF, AVIF, ICO, and SVG images to modern web formats privately in your browser.', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function category(): string {
		return 'media-library';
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
	public function boot(): void {
		// Dashboard tools are registered by ImageOptimizerController.
	}
}
