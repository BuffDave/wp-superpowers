<?php
/**
 * Hardening Toggles module.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Modules\Security\HardeningToggles;

use WP_Superpowers\Core\AbstractModule;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Miscellaneous security hardening switches.
 *
 * @since 1.0.0
 */
class Module extends AbstractModule {

	/**
	 * {@inheritdoc}
	 */
	public function id(): string {
		return 'hardening-toggles';
	}

	/**
	 * {@inheritdoc}
	 */
	public function name(): string {
		return __( 'Hardening Toggles', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function description(): string {
		return __( 'Hide WP version, disable the file editor, and lock down unauthenticated REST user discovery.', 'wp-superpowers' );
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
		return false;
	}

	/**
	 * {@inheritdoc}
	 */
	public function settings_schema(): array {
		return array(
			'hide_version'        => array(
				'type'    => 'boolean',
				'label'   => __( 'Hide WordPress version', 'wp-superpowers' ),
				'default' => true,
			),
			'disable_file_edit'   => array(
				'type'    => 'boolean',
				'label'   => __( 'Disable theme/plugin file editor', 'wp-superpowers' ),
				'default' => true,
			),
			'disable_rest_users'  => array(
				'type'    => 'boolean',
				'label'   => __( 'Block unauthenticated REST user enumeration', 'wp-superpowers' ),
				'default' => true,
			),
			'disable_author_enum' => array(
				'type'    => 'boolean',
				'label'   => __( 'Block ?author= enumeration redirects', 'wp-superpowers' ),
				'default' => true,
			),
		);
	}

	/**
	 * {@inheritdoc}
	 */
	public function boot(): void {
		$s = $this->get_settings();

		if ( ! empty( $s['hide_version'] ) ) {
			remove_action( 'wp_head', 'wp_generator' );
			add_filter( 'the_generator', '__return_empty_string' );
		}

		if ( ! empty( $s['disable_file_edit'] ) && ! defined( 'DISALLOW_FILE_EDIT' ) ) {
			// phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals -- DISALLOW_FILE_EDIT is a WordPress core-recognized constant name and cannot be prefixed.
			define( 'DISALLOW_FILE_EDIT', true );
		}

		if ( ! empty( $s['disable_rest_users'] ) ) {
			add_filter( 'rest_authentication_errors', array( $this, 'restrict_users_endpoint' ) );
			add_filter( 'rest_endpoints', array( $this, 'filter_users_endpoint' ) );
		}

		if ( ! empty( $s['disable_author_enum'] ) ) {
			add_action( 'init', array( $this, 'block_author_enum' ) );
		}
	}

	/**
	 * Require auth for users REST collection.
	 *
	 * @param mixed $result Prior result.
	 * @return mixed
	 * @since 1.0.0
	 */
	public function restrict_users_endpoint( $result ) {
		if ( true === $result || is_wp_error( $result ) ) {
			return $result;
		}
		if ( ! is_user_logged_in() && isset( $_SERVER['REQUEST_URI'] ) ) {
			$uri = sanitize_text_field( wp_unslash( $_SERVER['REQUEST_URI'] ) );
			if ( preg_match( '#/wp-json/wp/v2/users#', $uri ) ) {
				return new \WP_Error(
					'rest_forbidden',
					__( 'You are not allowed to list users.', 'wp-superpowers' ),
					array( 'status' => 401 )
				);
			}
		}
		return $result;
	}

	/**
	 * Remove users endpoint for anonymous requests.
	 *
	 * @param array<string, mixed> $endpoints Endpoints.
	 * @return array<string, mixed>
	 * @since 1.0.0
	 */
	public function filter_users_endpoint( array $endpoints ): array {
		if ( ! is_user_logged_in() ) {
			unset( $endpoints['/wp/v2/users'] );
			unset( $endpoints['/wp/v2/users/(?P<id>[\\d]+)'] );
		}
		return $endpoints;
	}

	/**
	 * Block author enumeration via query string.
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public function block_author_enum(): void {
		if ( ! is_admin() && isset( $_GET['author'] ) && ! is_user_logged_in() ) { // phpcs:ignore WordPress.Security.NonceVerification
			wp_safe_redirect( home_url( '/' ), 301 );
			exit;
		}
	}
}
