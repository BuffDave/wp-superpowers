<?php
/**
 * Role Editor module.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Modules\Security\RoleEditor;

use WP_Superpowers\Core\AbstractModule;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Edit roles and capabilities from the dashboard.
 *
 * @since 1.0.0
 */
class Module extends AbstractModule {

	/**
	 * {@inheritdoc}
	 */
	public function id(): string {
		return 'role-editor';
	}

	/**
	 * {@inheritdoc}
	 */
	public function name(): string {
		return __( 'Role & Capability Editor', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function description(): string {
		return __( 'Add, edit, and remove user roles and capabilities without another membership plugin.', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function category(): string {
		return 'security';
	}

	/**
	 * {@inheritdoc}
	 */
	public function boot(): void {
		// Data managed via REST actions.
	}
}
