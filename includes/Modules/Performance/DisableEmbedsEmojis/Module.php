<?php
/**
 * Disable Embeds & Emojis module.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Modules\Performance\DisableEmbedsEmojis;

use WP_Superpowers\Core\AbstractModule;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Strip emoji and oEmbed scripts/styles from the front end.
 *
 * @since 1.0.0
 */
class Module extends AbstractModule {

	/**
	 * {@inheritdoc}
	 */
	public function id(): string {
		return 'disable-embeds-emojis';
	}

	/**
	 * {@inheritdoc}
	 */
	public function name(): string {
		return __( 'Disable Embeds & Emojis', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function description(): string {
		return __( 'Remove emoji scripts/styles and WordPress embeds to lighten every page.', 'wp-superpowers' );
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
		return array(
			'disable_emojis' => array(
				'type'    => 'boolean',
				'label'   => __( 'Disable emojis', 'wp-superpowers' ),
				'default' => true,
			),
			'disable_embeds' => array(
				'type'    => 'boolean',
				'label'   => __( 'Disable embeds', 'wp-superpowers' ),
				'default' => true,
			),
		);
	}

	/**
	 * {@inheritdoc}
	 */
	public function boot(): void {
		if ( $this->get_setting( 'disable_emojis', true ) ) {
			$this->disable_emojis();
		}
		if ( $this->get_setting( 'disable_embeds', true ) ) {
			$this->disable_embeds();
		}
	}

	/**
	 * Disable emoji assets.
	 *
	 * @return void
	 * @since 1.0.0
	 */
	private function disable_emojis(): void {
		remove_action( 'wp_head', 'print_emoji_detection_script', 7 );
		remove_action( 'admin_print_scripts', 'print_emoji_detection_script' );
		remove_action( 'wp_print_styles', 'print_emoji_styles' );
		remove_action( 'admin_print_styles', 'print_emoji_styles' );
		remove_filter( 'the_content_feed', 'wp_staticize_emoji' );
		remove_filter( 'comment_text_rss', 'wp_staticize_emoji' );
		remove_filter( 'wp_mail', 'wp_staticize_emoji_for_email' );
		add_filter( 'tiny_mce_plugins', array( $this, 'disable_emojis_tinymce' ) );
		add_filter( 'wp_resource_hints', array( $this, 'disable_emojis_dns_prefetch' ), 10, 2 );
	}

	/**
	 * Remove TinyMCE emoji plugin.
	 *
	 * @param array<int, string> $plugins Plugins.
	 * @return array<int, string>
	 * @since 1.0.0
	 */
	public function disable_emojis_tinymce( $plugins ): array {
		return is_array( $plugins ) ? array_diff( $plugins, array( 'wpemoji' ) ) : array();
	}

	/**
	 * Remove emoji CDN DNS prefetch.
	 *
	 * @param array<int, string> $urls          URLs.
	 * @param string             $relation_type Relation.
	 * @return array<int, string>
	 * @since 1.0.0
	 */
	public function disable_emojis_dns_prefetch( $urls, $relation_type ): array {
		if ( 'dns-prefetch' === $relation_type ) {
			$urls = array_filter(
				$urls,
				static function ( $url ) {
					return false === strpos( $url, 'https://s.w.org/images/core/emoji/' );
				}
			);
		}
		return $urls;
	}

	/**
	 * Disable oEmbed / embeds.
	 *
	 * @return void
	 * @since 1.0.0
	 */
	private function disable_embeds(): void {
		remove_action( 'rest_api_init', 'wp_oembed_register_route' );
		remove_filter( 'oembed_dataparse', 'wp_filter_oembed_result', 10 );
		remove_action( 'wp_head', 'wp_oembed_add_discovery_links' );
		remove_action( 'wp_head', 'wp_oembed_add_host_js' );
		add_filter( 'embed_oembed_discover', '__return_false' );
		add_filter( 'tiny_mce_plugins', array( $this, 'disable_embeds_tinymce' ) );
		add_filter( 'rewrite_rules_array', array( $this, 'disable_embeds_rewrites' ) );
		remove_filter( 'pre_oembed_result', 'wp_filter_pre_oembed_result', 10 );
	}

	/**
	 * Remove TinyMCE embed plugin.
	 *
	 * @param array<int, string> $plugins Plugins.
	 * @return array<int, string>
	 * @since 1.0.0
	 */
	public function disable_embeds_tinymce( $plugins ): array {
		return is_array( $plugins ) ? array_diff( $plugins, array( 'wpembed' ) ) : array();
	}

	/**
	 * Remove embed rewrite rules.
	 *
	 * @param array<string, string> $rules Rules.
	 * @return array<string, string>
	 * @since 1.0.0
	 */
	public function disable_embeds_rewrites( $rules ): array {
		foreach ( $rules as $rule => $rewrite ) {
			if ( false !== strpos( $rewrite, 'embed=true' ) ) {
				unset( $rules[ $rule ] );
			}
		}
		return $rules;
	}
}
