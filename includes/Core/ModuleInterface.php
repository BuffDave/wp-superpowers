<?php
/**
 * Module interface.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Core;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Contract every superpower module must implement.
 *
 * @since 1.0.0
 */
interface ModuleInterface {

	/**
	 * Unique module slug.
	 *
	 * @return string
	 * @since 1.0.0
	 */
	public function id(): string;

	/**
	 * Human-readable name.
	 *
	 * @return string
	 * @since 1.0.0
	 */
	public function name(): string;

	/**
	 * Short description shown in the dashboard.
	 *
	 * @return string
	 * @since 1.0.0
	 */
	public function description(): string;

	/**
	 * Category slug (dev-tools, admin-ux, media-library, performance, security,
	 * content-editor, mail-forms, seo-utility).
	 *
	 * @return string
	 * @since 1.0.0
	 */
	public function category(): string;

	/**
	 * Whether the module is enabled by default on fresh install.
	 *
	 * @return bool
	 * @since 1.0.0
	 */
	public function default_enabled(): bool;

	/**
	 * Schema for module-specific settings (empty array if none).
	 *
	 * @return array<string, mixed>
	 * @since 1.0.0
	 */
	public function settings_schema(): array;

	/**
	 * Register hooks. Called only when the module is enabled.
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public function boot(): void;

	/**
	 * Optional compatibility notices for the dashboard (informational only).
	 *
	 * @return array<int, array{type: string, message: string}>
	 * @since 1.1.0
	 */
	public function compatibility_notices(): array;
}
