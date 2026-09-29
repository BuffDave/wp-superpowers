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
		return __( 'One-click cleanup of revisions, trash, spam comments, expired transients, and orphaned post meta.', 'wp-superpowers' );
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
	public function settings_schema(): array {
		return array(
			'revisions'       => array(
				'type'    => 'boolean',
				'label'   => __( 'Delete post revisions', 'wp-superpowers' ),
				'default' => true,
			),
			'trashed'         => array(
				'type'    => 'boolean',
				'label'   => __( 'Delete trashed posts', 'wp-superpowers' ),
				'default' => true,
			),
			'spam'            => array(
				'type'    => 'boolean',
				'label'   => __( 'Delete spam comments', 'wp-superpowers' ),
				'default' => true,
			),
			'orphaned_meta'   => array(
				'type'    => 'boolean',
				'label'   => __( 'Delete orphaned post meta', 'wp-superpowers' ),
				'default' => true,
			),
			'transient_scope' => array(
				'type'        => 'string',
				'label'       => __( 'Transient cleanup', 'wp-superpowers' ),
				'default'     => 'expired',
				'options'     => array(
					'expired' => __( 'Expired only', 'wp-superpowers' ),
					'all'     => __( 'All transients', 'wp-superpowers' ),
				),
				'description' => __( 'Expired uses WordPress core cleanup. All removes every transient.', 'wp-superpowers' ),
			),
		);
	}

	/**
	 * {@inheritdoc}
	 */
	public function boot(): void {
		// Action exposed via DevToolsController::run_database_cleanup.
	}
}
