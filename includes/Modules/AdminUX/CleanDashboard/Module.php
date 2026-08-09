<?php
/**
 * Clean Dashboard module.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Modules\AdminUX\CleanDashboard;

use WP_Superpowers\Core\AbstractModule;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Simplify the WordPress dashboard for non-admin roles.
 *
 * @since 1.0.0
 */
class Module extends AbstractModule {

	/**
	 * {@inheritdoc}
	 */
	public function id(): string {
		return 'clean-dashboard';
	}

	/**
	 * {@inheritdoc}
	 */
	public function name(): string {
		return __( 'Clean Dashboard', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function description(): string {
		return __( 'Remove cluttered dashboard widgets for a calmer client experience.', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function category(): string {
		return 'admin-ux';
	}

	/**
	 * {@inheritdoc}
	 */
	public function settings_schema(): array {
		return array(
			'remove_welcome'    => array(
				'type'    => 'boolean',
				'label'   => __( 'Remove Welcome panel', 'wp-superpowers' ),
				'default' => true,
			),
			'remove_activity'   => array(
				'type'    => 'boolean',
				'label'   => __( 'Remove Activity widget', 'wp-superpowers' ),
				'default' => true,
			),
			'remove_quickpress' => array(
				'type'    => 'boolean',
				'label'   => __( 'Remove Quick Draft', 'wp-superpowers' ),
				'default' => true,
			),
			'remove_news'       => array(
				'type'    => 'boolean',
				'label'   => __( 'Remove WordPress Events & News', 'wp-superpowers' ),
				'default' => true,
			),
			'remove_sitehealth' => array(
				'type'    => 'boolean',
				'label'   => __( 'Remove Site Health widget', 'wp-superpowers' ),
				'default' => false,
			),
			'clients_only'      => array(
				'type'        => 'boolean',
				'label'       => __( 'Apply only to non-administrators', 'wp-superpowers' ),
				'default'     => true,
				'description' => __( 'Keep the full dashboard for administrators.', 'wp-superpowers' ),
			),
		);
	}

	/**
	 * {@inheritdoc}
	 */
	public function boot(): void {
		add_action( 'wp_dashboard_setup', array( $this, 'cleanup' ), 40 );
		add_action( 'admin_init', array( $this, 'maybe_remove_welcome' ) );
	}

	/**
	 * Whether cleanup should run for the current user.
	 *
	 * @return bool
	 * @since 1.0.0
	 */
	private function should_apply(): bool {
		$clients_only = (bool) $this->get_setting( 'clients_only', true );
		if ( $clients_only && current_user_can( 'manage_options' ) ) {
			return false;
		}
		return true;
	}

	/**
	 * Remove dashboard widgets.
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public function cleanup(): void {
		if ( ! $this->should_apply() ) {
			return;
		}

		$s = $this->get_settings();
		if ( ! empty( $s['remove_activity'] ) ) {
			remove_meta_box( 'dashboard_activity', 'dashboard', 'normal' );
		}
		if ( ! empty( $s['remove_quickpress'] ) ) {
			remove_meta_box( 'dashboard_quick_press', 'dashboard', 'side' );
		}
		if ( ! empty( $s['remove_news'] ) ) {
			remove_meta_box( 'dashboard_primary', 'dashboard', 'side' );
		}
		if ( ! empty( $s['remove_sitehealth'] ) ) {
			remove_meta_box( 'dashboard_site_health', 'dashboard', 'normal' );
		}
		remove_meta_box( 'dashboard_right_now', 'dashboard', 'normal' );
		remove_meta_box( 'dashboard_incoming_links', 'dashboard', 'normal' );
		remove_meta_box( 'dashboard_plugins', 'dashboard', 'normal' );
		remove_meta_box( 'dashboard_recent_drafts', 'dashboard', 'side' );
		remove_meta_box( 'dashboard_recent_comments', 'dashboard', 'normal' );
	}

	/**
	 * Remove welcome panel.
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public function maybe_remove_welcome(): void {
		if ( ! $this->should_apply() ) {
			return;
		}
		if ( $this->get_setting( 'remove_welcome', true ) ) {
			remove_action( 'welcome_panel', 'wp_welcome_panel' );
		}
	}
}
