<?php
/**
 * Backup Export module.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Modules\SeoUtility\BackupExport;

use WP_Superpowers\Core\AbstractModule;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Export/import content + Superpowers settings as JSON.
 *
 * @since 1.0.0
 */
class Module extends AbstractModule {

	/**
	 * {@inheritdoc}
	 */
	public function id(): string {
		return 'backup-export';
	}

	/**
	 * {@inheritdoc}
	 */
	public function name(): string {
		return __( 'Content & Settings Export', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function description(): string {
		return __( 'Export posts/pages and Superpowers settings as JSON, and import them back. Not a full site backup — use a dedicated backup plugin for files and offsite storage.', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function category(): string {
		return 'seo-utility';
	}

	/**
	 * {@inheritdoc}
	 */
	public function boot(): void {
		// Export/import via REST actions.
	}
}
