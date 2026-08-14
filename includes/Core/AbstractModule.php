<?php
/**
 * Abstract module base.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Core;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Shared helpers for modules.
 *
 * @since 1.0.0
 */
abstract class AbstractModule implements ModuleInterface {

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
		return array();
	}

	/**
	 * {@inheritdoc}
	 */
	public function compatibility_notices(): array {
		return array();
	}

	/**
	 * Get a single setting value for this module.
	 *
	 * @param string $key           Setting key.
	 * @param mixed  $default_value Default value.
	 * @return mixed
	 * @since 1.0.0
	 */
	protected function get_setting( string $key, $default_value = null ) {
		$settings = Settings::get_module_settings( $this->id() );
		return array_key_exists( $key, $settings ) ? $settings[ $key ] : $default_value;
	}

	/**
	 * Get all settings for this module, merged with schema defaults.
	 *
	 * @return array<string, mixed>
	 * @since 1.0.0
	 */
	protected function get_settings(): array {
		$schema   = $this->settings_schema();
		$defaults = array();
		foreach ( $schema as $key => $field ) {
			$defaults[ $key ] = $field['default'] ?? null;
		}
		return array_merge( $defaults, Settings::get_module_settings( $this->id() ) );
	}
}
