<?php
/**
 * White Label module.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Modules\AdminUX\WhiteLabel;

use WP_Superpowers\Core\AbstractModule;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * White-label admin footer and howdy text.
 *
 * @since 1.0.0
 */
class Module extends AbstractModule {

	/**
	 * {@inheritdoc}
	 */
	public function id(): string {
		return 'white-label';
	}

	/**
	 * {@inheritdoc}
	 */
	public function name(): string {
		return __( 'White Label', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function description(): string {
		return __( 'Replace WordPress branding in the admin footer and admin bar greeting.', 'wp-superpowers' );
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
			'footer_text'  => array(
				'type'    => 'string',
				'label'   => __( 'Admin footer text', 'wp-superpowers' ),
				'default' => sprintf(
					/* translators: %s: site name */
					__( 'Managed with WP Superpowers for %s', 'wp-superpowers' ),
					get_bloginfo( 'name' )
				),
				'width'   => 'full',
			),
			'howdy_text'   => array(
				'type'        => 'string',
				'label'       => __( 'Admin bar greeting', 'wp-superpowers' ),
				'default'     => __( 'Welcome,', 'wp-superpowers' ),
				'description' => __( 'Replaces “Howdy,” in the admin bar.', 'wp-superpowers' ),
			),
			'hide_wp_logo' => array(
				'type'    => 'boolean',
				'label'   => __( 'Hide WordPress logo in admin bar', 'wp-superpowers' ),
				'default' => true,
			),
		);
	}

	/**
	 * {@inheritdoc}
	 */
	public function boot(): void {
		add_filter( 'admin_footer_text', array( $this, 'footer_text' ) );
		add_filter( 'admin_bar_menu', array( $this, 'customize_admin_bar' ), 25 );
		add_action( 'admin_bar_menu', array( $this, 'remove_wp_logo' ), 999 );
	}

	/**
	 * Custom footer text.
	 *
	 * @return string
	 * @since 1.0.0
	 */
	public function footer_text(): string {
		return wp_kses_post( (string) $this->get_setting( 'footer_text', '' ) );
	}

	/**
	 * Replace Howdy greeting.
	 *
	 * @param \WP_Admin_Bar $wp_admin_bar Admin bar.
	 * @return void
	 * @since 1.0.0
	 */
	public function customize_admin_bar( $wp_admin_bar ): void {
		$node = $wp_admin_bar->get_node( 'my-account' );
		if ( ! $node ) {
			return;
		}
		$howdy       = esc_html( (string) $this->get_setting( 'howdy_text', __( 'Welcome,', 'wp-superpowers' ) ) );
		$node->title = str_replace( 'Howdy,', $howdy, $node->title );
		$wp_admin_bar->add_node( $node );
	}

	/**
	 * Remove WP logo from admin bar.
	 *
	 * @param \WP_Admin_Bar $wp_admin_bar Admin bar.
	 * @return void
	 * @since 1.0.0
	 */
	public function remove_wp_logo( $wp_admin_bar ): void {
		if ( $this->get_setting( 'hide_wp_logo', true ) ) {
			$wp_admin_bar->remove_node( 'wp-logo' );
		}
	}
}
