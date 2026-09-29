<?php
/**
 * Heartbeat Control module.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Modules\Performance\HeartbeatControl;

use WP_Superpowers\Core\AbstractModule;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Throttle or disable the WordPress Heartbeat API.
 *
 * @since 1.0.0
 */
class Module extends AbstractModule {

	/**
	 * {@inheritdoc}
	 */
	public function id(): string {
		return 'heartbeat-control';
	}

	/**
	 * {@inheritdoc}
	 */
	public function name(): string {
		return __( 'Heartbeat Control', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function description(): string {
		return __( 'Throttle or disable the Heartbeat API to reduce admin-ajax load.', 'wp-superpowers' );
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
		$mode_options = array(
			'allow'    => __( 'Allow', 'wp-superpowers' ),
			'throttle' => __( 'Throttle', 'wp-superpowers' ),
			'disable'  => __( 'Disable', 'wp-superpowers' ),
		);

		return array(
			'frontend' => array(
				'type'    => 'string',
				'label'   => __( 'Frontend', 'wp-superpowers' ),
				'default' => 'disable',
				'options' => $mode_options,
			),
			'admin'    => array(
				'type'    => 'string',
				'label'   => __( 'Admin (except post editor)', 'wp-superpowers' ),
				'default' => 'throttle',
				'options' => $mode_options,
			),
			'editor'   => array(
				'type'    => 'string',
				'label'   => __( 'Post editor', 'wp-superpowers' ),
				'default' => 'allow',
				'options' => $mode_options,
			),
			'interval' => array(
				'type'        => 'integer',
				'label'       => __( 'Throttle interval (seconds)', 'wp-superpowers' ),
				'default'     => 60,
				'description' => __( 'Used when any context is set to throttle.', 'wp-superpowers' ),
				'show_if'     => array(
					'any' => array(
						array(
							'field' => 'frontend',
							'value' => 'throttle',
						),
						array(
							'field' => 'admin',
							'value' => 'throttle',
						),
						array(
							'field' => 'editor',
							'value' => 'throttle',
						),
					),
				),
			),
		);
	}

	/**
	 * {@inheritdoc}
	 */
	public function boot(): void {
		add_action( 'init', array( $this, 'maybe_disable' ), 1 );
		add_filter( 'heartbeat_settings', array( $this, 'settings' ) );
	}

	/**
	 * Disable heartbeat scripts where configured.
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public function maybe_disable(): void {
		$mode = $this->current_mode();
		if ( 'disable' === $mode ) {
			wp_deregister_script( 'heartbeat' );
		}
	}

	/**
	 * Adjust heartbeat interval.
	 *
	 * @param array<string, mixed> $settings Heartbeat settings.
	 * @return array<string, mixed>
	 * @since 1.0.0
	 */
	public function settings( array $settings ): array {
		if ( 'throttle' === $this->current_mode() ) {
			$settings['interval'] = max( 15, (int) $this->get_setting( 'interval', 60 ) );
		}
		return $settings;
	}

	/**
	 * Resolve mode for current context.
	 *
	 * @return string
	 * @since 1.0.0
	 */
	private function current_mode(): string {
		$s = $this->get_settings();
		if ( ! is_admin() ) {
			return (string) ( $s['frontend'] ?? 'disable' );
		}
		global $pagenow;
		if ( in_array( $pagenow, array( 'post.php', 'post-new.php' ), true ) ) {
			return (string) ( $s['editor'] ?? 'allow' );
		}
		return (string) ( $s['admin'] ?? 'throttle' );
	}
}
