<?php
/**
 * Login Limiter module.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Modules\Security\LoginLimiter;

use WP_Superpowers\Core\AbstractModule;

defined( 'ABSPATH' ) || exit;

/**
 * Limit failed login attempts and lock out IPs temporarily.
 *
 * @since 1.0.0
 */
class Module extends AbstractModule {

	const OPTION = 'wp_superpowers_login_attempts';

	/**
	 * {@inheritdoc}
	 */
	public function id(): string {
		return 'login-limiter';
	}

	/**
	 * {@inheritdoc}
	 */
	public function name(): string {
		return __( 'Login Attempt Limiter', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function description(): string {
		return __( 'Lock out IP addresses after too many failed login attempts.', 'wp-superpowers' );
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
	public function default_enabled(): bool {
		return true;
	}

	/**
	 * {@inheritdoc}
	 */
	public function settings_schema(): array {
		return array(
			'max_attempts' => array(
				'type'    => 'integer',
				'label'   => __( 'Max failed attempts', 'wp-superpowers' ),
				'default' => 5,
			),
			'lockout'      => array(
				'type'        => 'integer',
				'label'       => __( 'Lockout duration (minutes)', 'wp-superpowers' ),
				'default'     => 15,
			),
		);
	}

	/**
	 * {@inheritdoc}
	 */
	public function boot(): void {
		add_filter( 'authenticate', array( $this, 'check_lockout' ), 30, 1 );
		add_action( 'wp_login_failed', array( $this, 'record_failure' ) );
		add_action( 'wp_login', array( $this, 'clear_failures' ) );
	}

	/**
	 * Get client IP.
	 *
	 * @return string
	 * @since 1.0.0
	 */
	private function ip(): string {
		$ip = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0'; // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
		return sanitize_text_field( wp_unslash( (string) $ip ) );
	}

	/**
	 * Load attempts map.
	 *
	 * @return array<string, array{count: int, locked_until: int}>
	 * @since 1.0.0
	 */
	private function get_attempts(): array {
		$data = get_option( self::OPTION, array() );
		return is_array( $data ) ? $data : array();
	}

	/**
	 * Block authentication if locked out.
	 *
	 * @param mixed $user User or error.
	 * @return mixed
	 * @since 1.0.0
	 */
	public function check_lockout( $user ) {
		$ip       = $this->ip();
		$attempts = $this->get_attempts();
		if ( empty( $attempts[ $ip ]['locked_until'] ) ) {
			return $user;
		}
		if ( time() < (int) $attempts[ $ip ]['locked_until'] ) {
			$minutes = max( 1, (int) ceil( ( (int) $attempts[ $ip ]['locked_until'] - time() ) / 60 ) );
			return new \WP_Error(
				'wp_superpowers_locked',
				sprintf(
					/* translators: %d: minutes remaining */
					__( 'Too many failed login attempts. Try again in %d minute(s).', 'wp-superpowers' ),
					$minutes
				)
			);
		}
		return $user;
	}

	/**
	 * Record a failed login.
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public function record_failure(): void {
		$ip       = $this->ip();
		$attempts = $this->get_attempts();
		$max      = max( 1, (int) $this->get_setting( 'max_attempts', 5 ) );
		$lockout  = max( 1, (int) $this->get_setting( 'lockout', 15 ) ) * MINUTE_IN_SECONDS;

		if ( empty( $attempts[ $ip ] ) ) {
			$attempts[ $ip ] = array(
				'count'        => 0,
				'locked_until' => 0,
			);
		}

		$attempts[ $ip ]['count']++;
		if ( $attempts[ $ip ]['count'] >= $max ) {
			$attempts[ $ip ]['locked_until'] = time() + $lockout;
			$attempts[ $ip ]['count']        = 0;
		}

		update_option( self::OPTION, $attempts, false );
	}

	/**
	 * Clear failures on successful login.
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public function clear_failures(): void {
		$ip       = $this->ip();
		$attempts = $this->get_attempts();
		if ( isset( $attempts[ $ip ] ) ) {
			unset( $attempts[ $ip ] );
			update_option( self::OPTION, $attempts, false );
		}
	}
}
