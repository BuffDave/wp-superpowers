<?php
/**
 * Database Cleanup module.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Modules\Performance\DatabaseCleanup;

use WP_Superpowers\Core\AbstractModule;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * One-click database cleanup via the dashboard action.
 *
 * @since 1.0.0
 */
class Module extends AbstractModule {

	/**
	 * {@inheritdoc}
	 */
	public function id(): string {
		return 'database-cleanup';
	}

	/**
	 * {@inheritdoc}
	 */
	public function name(): string {
		return __( 'Database Cleanup', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function description(): string {
		return __( 'One-click cleanup of revisions, trash, spam comments, and expired transients.', 'wp-superpowers' );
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
	public function boot(): void {
		// Action exposed via ModulesController::run_database_cleanup.
	}
}
