<?php
/**
 * Image Compressor module.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Modules\MediaLibrary\ImageCompressor;

use WP_Superpowers\Core\AbstractModule;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Compresses supported images in the browser.
 *
 * @since 1.1.0
 */
class Module extends AbstractModule {

	/**
	 * {@inheritdoc}
	 */
	public function id(): string {
		return 'image-compressor';
	}

	/**
	 * {@inheritdoc}
	 */
	public function name(): string {
		return __( 'Image Compressor', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function description(): string {
		return __( 'Compress JPEG, PNG, WebP, GIF, and SVG images privately in your browser without changing their format.', 'wp-superpowers' );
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
