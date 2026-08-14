<?php
/**
 * Custom Login URL module.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Modules\Security\CustomLoginUrl;

use WP_Superpowers\Core\AbstractModule;
use WP_Superpowers\Core\PluginCompatibility;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Hide wp-login.php behind a custom slug.
 *
 * @since 1.0.0
 */
class Module extends AbstractModule {

	/**
	 * {@inheritdoc}
	 */
	public function id(): string {
		return 'custom-login-url';
	}

	/**
	 * {@inheritdoc}
	 */
	public function name(): string {
		return __( 'Custom Login URL', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function description(): string {
		return __( 'Rename and hide wp-login.php behind a private slug to reduce brute-force noise.', 'wp-superpowers' );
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
	public function settings_schema(): array {
		return array(
			'login_slug' => array(
				'type'        => 'string',
				'label'       => __( 'Login slug', 'wp-superpowers' ),
				'default'     => 'access',
				'description' => __( 'Your login URL will be /your-slug/ (avoid common words).', 'wp-superpowers' ),
			),
		);
	}

	/**
	 * {@inheritdoc}
	 */
	public function compatibility_notices(): array {
		return PluginCompatibility::warning_if_any(
			array(
				'wps-hide-login/wps-hide-login.php',
				'better-wp-security/better-wp-security.php',
			),
			__( 'Another plugin may also rewrite the login URL. Only one hide-login solution should be active.', 'wp-superpowers' )
		);
	}

	/**
	 * {@inheritdoc}
	 */
	public function boot(): void {
		add_action( 'init', array( $this, 'add_rewrite' ) );
		add_action( 'login_init', array( $this, 'block_default_login' ), 1 );
		add_filter( 'site_url', array( $this, 'filter_login_url' ), 10, 4 );
		add_filter( 'wp_redirect', array( $this, 'filter_redirect' ), 10, 1 );
		add_action( 'template_redirect', array( $this, 'serve_custom_login' ) );
	}

	/**
	 * Current login slug.
	 *
	 * @return string
	 * @since 1.0.0
	 */
	private function slug(): string {
		$slug = sanitize_title( (string) $this->get_setting( 'login_slug', 'access' ) );
		return $slug ? $slug : 'access';
	}

	/**
	 * Register rewrite rule.
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public function add_rewrite(): void {
		$slug = $this->slug();
		add_rewrite_rule( '^' . preg_quote( $slug, '/' ) . '/?$', 'index.php?wp_superpowers_custom_login=1', 'top' );
		add_rewrite_tag( '%wp_superpowers_custom_login%', '1' );
	}

	/**
	 * Block direct wp-login.php unless coming through custom slug.
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public function block_default_login(): void {
		if ( defined( 'DOING_AJAX' ) && DOING_AJAX ) {
			return;
		}

		// Allow logout and post-auth actions when already authenticated via custom flow.
		$action  = isset( $_REQUEST['action'] ) ? sanitize_key( wp_unslash( $_REQUEST['action'] ) ) : 'login'; // phpcs:ignore WordPress.Security.NonceVerification.Recommended
		$allowed = array( 'logout', 'postpass', 'lostpassword', 'retrievepassword', 'resetpass', 'rp', 'register', 'confirmaction', 'wp_superpowers_2fa' );
		if ( in_array( $action, $allowed, true ) && ! empty( $_GET['wp_superpowers_login'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended
			return;
		}

		if ( ! empty( $_GET['wp_superpowers_login'] ) || ! empty( $_POST['wp_superpowers_login'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended,WordPress.Security.NonceVerification.Missing -- read-only flag check, no state change.
			return;
		}

		// Block raw wp-login.php hits.
		$request_uri = isset( $_SERVER['REQUEST_URI'] ) ? (string) wp_unslash( $_SERVER['REQUEST_URI'] ) : ''; // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
		if ( false !== strpos( $request_uri, 'wp-login.php' ) ) {
			wp_safe_redirect( home_url( '/' ), 302 );
			exit;
		}
	}

	/**
	 * Rewrite login URLs to custom slug.
	 *
	 * @param string      $url     URL.
	 * @param string      $path    Path.
	 * @param string|null $scheme  Scheme.
	 * @param int|null    $blog_id Blog ID.
	 * @return string
	 * @since 1.0.0
	 */
	public function filter_login_url( $url, $path, $scheme, $blog_id ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter
		if ( false === strpos( $url, 'wp-login.php' ) ) {
			return $url;
		}
		$slug  = $this->slug();
		$query = wp_parse_url( $url, PHP_URL_QUERY );
		$new   = home_url( '/' . $slug . '/' );
		if ( $query ) {
			$new = add_query_arg( wp_parse_args( $query ), $new );
		}
		return $new;
	}

	/**
	 * Keep redirects pointing at custom login.
	 *
	 * @param string $location Location.
	 * @return string
	 * @since 1.0.0
	 */
	public function filter_redirect( $location ) {
		if ( false === strpos( $location, 'wp-login.php' ) ) {
			return $location;
		}
		$query = wp_parse_url( $location, PHP_URL_QUERY );
		$new   = home_url( '/' . $this->slug() . '/' );
		if ( $query ) {
			$new = add_query_arg( wp_parse_args( $query ), $new );
		}
		return $new;
	}

	/**
	 * Serve login form on custom slug by loading wp-login.php.
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public function serve_custom_login(): void {
		if ( ! get_query_var( 'wp_superpowers_custom_login' ) ) {
			$request_uri = isset( $_SERVER['REQUEST_URI'] ) ? (string) wp_unslash( $_SERVER['REQUEST_URI'] ) : ''; // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
			$path        = trim( (string) wp_parse_url( $request_uri, PHP_URL_PATH ), '/' );
			$home_path   = trim( (string) wp_parse_url( home_url( '/' ), PHP_URL_PATH ), '/' );
			if ( $home_path && 0 === strpos( $path, $home_path ) ) {
				$path = trim( substr( $path, strlen( $home_path ) ), '/' );
			}
			if ( $path !== $this->slug() ) {
				return;
			}
		}

		$_GET['wp_superpowers_login']     = '1';
		$_REQUEST['wp_superpowers_login'] = '1';
		$_POST['wp_superpowers_login']    = isset( $_POST['wp_superpowers_login'] ) ? $_POST['wp_superpowers_login'] : '1'; // phpcs:ignore WordPress.Security.NonceVerification.Missing,WordPress.Security.ValidatedSanitizedInput

		require ABSPATH . 'wp-login.php';
		exit;
	}
}
