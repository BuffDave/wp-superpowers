<?php
/**
 * Uninstall cleanup for WP Superpowers.
 *
 * @package WP_Superpowers
 */

defined( 'WP_UNINSTALL_PLUGIN' ) || exit;

delete_option( 'wp_superpowers_modules' );
delete_option( 'wp_superpowers_module_settings' );
delete_option( 'wp_superpowers_redirects' );
delete_option( 'wp_superpowers_404_log' );
delete_option( 'wp_superpowers_snippets' );
delete_option( 'wp_superpowers_cpts' );
delete_option( 'wp_superpowers_menu_editor' );
delete_option( 'wp_superpowers_menu_items' );
delete_option( 'wp_superpowers_login_attempts' );
delete_option( 'wp_superpowers_field_groups' );
delete_option( 'wp_superpowers_contact_forms' );
delete_option( 'wp_superpowers_contact_submissions' );

flush_rewrite_rules();
