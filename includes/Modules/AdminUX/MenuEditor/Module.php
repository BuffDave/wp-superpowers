<?php
/**
 * Admin Menu Editor module.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Modules\AdminUX\MenuEditor;

use WP_Superpowers\Core\AbstractModule;
use WP_Superpowers\Core\OptionsStore;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Hide admin menu items per role.
 *
 * @since 1.0.0
 */
class Module extends AbstractModule {

	/**
	 * {@inheritdoc}
	 */
	public function id(): string {
		return 'menu-editor';
	}

	/**
	 * {@inheritdoc}
	 */
	public function name(): string {
		return __( 'Admin Menu Editor', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function description(): string {
		return __( 'Hide admin menu items per user role — perfect for client-facing sites.', 'wp-superpowers' );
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
	public function boot(): void {
		add_action( 'admin_menu', array( $this, 'cache_menu_items' ), 9998 );
		add_action( 'admin_menu', array( $this, 'maybe_hide_menus' ), 9999 );
	}

	/**
	 * Persist current admin menu structure for the React editor.
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public function cache_menu_items(): void {
		global $menu;
		if ( ! is_array( $menu ) ) {
			return;
		}
		$items = array();
		foreach ( $menu as $item ) {
			if ( empty( $item[2] ) ) {
				continue;
			}
			$items[] = array(
				'slug'  => $item[2],
				'title' => wp_strip_all_tags( $item[0] ?? '' ),
			);
		}
		if ( OptionsStore::get_array( OptionsStore::MENU_ITEMS ) !== $items ) {
			OptionsStore::set_array( OptionsStore::MENU_ITEMS, $items );
		}
	}

	/**
	 * Remove menu items based on role config.
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public function maybe_hide_menus(): void {
		$user = wp_get_current_user();
		if ( ! $user || empty( $user->roles ) ) {
			return;
		}

		$config = OptionsStore::get_array( OptionsStore::MENU_EDITOR );
		// Skip for admins unless they intentionally configured the administrator role.
		if ( in_array( 'administrator', (array) $user->roles, true ) && current_user_can( 'manage_options' ) ) {
			if ( empty( $config['administrator'] ) ) {
				return;
			}
		}
		if ( ! is_array( $config ) ) {
			return;
		}

		$hidden = array();
		foreach ( (array) $user->roles as $role ) {
			if ( ! empty( $config[ $role ] ) && is_array( $config[ $role ] ) ) {
				$hidden = array_merge( $hidden, $config[ $role ] );
			}
		}
		$hidden = array_unique( $hidden );

		foreach ( $hidden as $slug ) {
			remove_menu_page( $slug );
		}
	}
}
