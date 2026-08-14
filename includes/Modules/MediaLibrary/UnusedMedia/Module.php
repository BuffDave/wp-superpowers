<?php
/**
 * Unused Media module.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Modules\MediaLibrary\UnusedMedia;

use WP_Superpowers\Core\AbstractModule;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Find and delete unused Media Library attachments from the dashboard.
 *
 * @since 1.1.0
 */
class Module extends AbstractModule {

	/**
	 * {@inheritdoc}
	 */
	public function id(): string {
		return 'unused-media';
	}

	/**
	 * {@inheritdoc}
	 */
	public function name(): string {
		return __( 'Unused Media', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function description(): string {
		return __( 'Scan recent Media Library files that do not appear in content and delete unused ones.', 'wp-superpowers' );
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
