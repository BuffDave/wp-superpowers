<?php
/**
 * Missing Alt Text module.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Modules\MediaLibrary\MissingAltText;

use WP_Superpowers\Core\AbstractModule;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Find and fill missing attachment alt text from the dashboard.
 *
 * @since 1.1.0
 */
class Module extends AbstractModule {

	/**
	 * {@inheritdoc}
	 */
	public function id(): string {
		return 'missing-alt-text';
	}

	/**
	 * {@inheritdoc}
	 */
	public function name(): string {
		return __( 'Missing Alt Text', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function description(): string {
		return __( 'Find images missing alt text and fill them in from the Superpowers dashboard.', 'wp-superpowers' );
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
		// Dashboard tools are registered by MediaOrganizerController.
	}
}
