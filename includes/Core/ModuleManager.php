<?php
/**
 * Module manager — registry and bootstrapping.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Core;

use WP_Superpowers\Modules\AdminUX\CleanDashboard\Module as CleanDashboard;
use WP_Superpowers\Modules\AdminUX\LoginBranding\Module as LoginBranding;
use WP_Superpowers\Modules\AdminUX\MenuEditor\Module as MenuEditor;
use WP_Superpowers\Modules\AdminUX\WhiteLabel\Module as WhiteLabel;
use WP_Superpowers\Modules\ContentEditor\CustomFieldsBuilder\Module as CustomFieldsBuilder;
use WP_Superpowers\Modules\ContentEditor\DuplicatePost\Module as DuplicatePost;
use WP_Superpowers\Modules\ContentEditor\MetaInspector\Module as MetaInspector;
use WP_Superpowers\Modules\ContentEditor\QuickCPT\Module as QuickCPT;
use WP_Superpowers\Modules\DevTools\CodeSnippets\Module as CodeSnippets;
use WP_Superpowers\Modules\DevTools\DebugBar\Module as DebugBar;
use WP_Superpowers\Modules\DevTools\ErrorLogViewer\Module as ErrorLogViewer;
use WP_Superpowers\Modules\DevTools\RestApiInspector\Module as RestApiInspector;
use WP_Superpowers\Modules\MailForms\ContactFormBuilder\Module as ContactFormBuilder;
use WP_Superpowers\Modules\MailForms\SmtpMailer\Module as SmtpMailer;
use WP_Superpowers\Modules\MediaLibrary\ImageCompressor\Module as ImageCompressor;
use WP_Superpowers\Modules\MediaLibrary\ImageConverter\Module as ImageConverter;
use WP_Superpowers\Modules\MediaLibrary\MediaReplace\Module as MediaReplace;
use WP_Superpowers\Modules\MediaLibrary\MissingAltText\Module as MissingAltText;
use WP_Superpowers\Modules\MediaLibrary\Organizer\Module as MediaLibraryOrganizer;
use WP_Superpowers\Modules\MediaLibrary\UnusedMedia\Module as UnusedMedia;
use WP_Superpowers\Modules\Performance\DatabaseCleanup\Module as DatabaseCleanup;
use WP_Superpowers\Modules\Performance\DisableEmbedsEmojis\Module as DisableEmbedsEmojis;
use WP_Superpowers\Modules\Performance\HeartbeatControl\Module as HeartbeatControl;
use WP_Superpowers\Modules\Performance\ImageLazyLoad\Module as ImageLazyLoad;
use WP_Superpowers\Modules\Security\CustomLoginUrl\Module as CustomLoginUrl;
use WP_Superpowers\Modules\Security\DisableXmlRpc\Module as DisableXmlRpc;
use WP_Superpowers\Modules\Security\HardeningToggles\Module as HardeningToggles;
use WP_Superpowers\Modules\Security\LoginLimiter\Module as LoginLimiter;
use WP_Superpowers\Modules\Security\RoleEditor\Module as RoleEditor;
use WP_Superpowers\Modules\Security\TwoFactorAuth\Module as TwoFactorAuth;
use WP_Superpowers\Modules\SeoUtility\BackupExport\Module as BackupExport;
use WP_Superpowers\Modules\SeoUtility\MaintenanceMode\Module as MaintenanceMode;
use WP_Superpowers\Modules\SeoUtility\NotFoundMonitor\Module as NotFoundMonitor;
use WP_Superpowers\Modules\SeoUtility\RedirectManager\Module as RedirectManager;
use WP_Superpowers\Modules\SeoUtility\XmlSitemap\Module as XmlSitemap;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Registers and boots enabled modules.
 *
 * @since 1.0.0
 */
class ModuleManager {

	/**
	 * Instantiated modules keyed by id.
	 *
	 * @var array<string, ModuleInterface>
	 */
	private $modules = array();

	/**
	 * Category metadata.
	 *
	 * @return array<string, array{label: string, description: string, icon: string}>
	 * @since 1.0.0
	 */
	public static function categories(): array {
		return array(
			'dev-tools'      => array(
				'label'       => __( 'Dev Tools', 'wp-superpowers' ),
				'description' => __( 'Debugging and developer productivity.', 'wp-superpowers' ),
				'icon'        => 'editor-code',
			),
			'admin-ux'       => array(
				'label'       => __( 'Admin / Client UX', 'wp-superpowers' ),
				'description' => __( 'Cleaner, branded admin experiences for clients.', 'wp-superpowers' ),
				'icon'        => 'admin-customizer',
			),
			'media-library'  => array(
				'label'       => __( 'Media Library', 'wp-superpowers' ),
				'description' => __( 'Organize, clean, and replace media without another plugin.', 'wp-superpowers' ),
				'icon'        => 'admin-media',
			),
			'performance'    => array(
				'label'       => __( 'Performance', 'wp-superpowers' ),
				'description' => __( 'Trim bloat and keep WordPress lean.', 'wp-superpowers' ),
				'icon'        => 'performance',
			),
			'security'       => array(
				'label'       => __( 'Security', 'wp-superpowers' ),
				'description' => __( 'Hardening without another security suite.', 'wp-superpowers' ),
				'icon'        => 'shield',
			),
			'content-editor' => array(
				'label'       => __( 'Content / Editor', 'wp-superpowers' ),
				'description' => __( 'Faster content modeling and inspection.', 'wp-superpowers' ),
				'icon'        => 'welcome-write-blog',
			),
			'mail-forms'     => array(
				'label'       => __( 'Mail & Forms', 'wp-superpowers' ),
				'description' => __( 'Reliable email delivery and simple contact forms.', 'wp-superpowers' ),
				'icon'        => 'email-alt',
			),
			'seo-utility'    => array(
				'label'       => __( 'SEO & Utility', 'wp-superpowers' ),
				'description' => __( 'Redirects, sitemaps, 404s, maintenance, and exports.', 'wp-superpowers' ),
				'icon'        => 'admin-generic',
			),
		);
	}

	/**
	 * Class names of all available modules.
	 *
	 * @return array<int, class-string<ModuleInterface>>
	 * @since 1.0.0
	 */
	private static function module_classes(): array {
		return array(
			DebugBar::class,
			ErrorLogViewer::class,
			RestApiInspector::class,
			CodeSnippets::class,
			MenuEditor::class,
			LoginBranding::class,
			CleanDashboard::class,
			WhiteLabel::class,
			MediaLibraryOrganizer::class,
			MissingAltText::class,
			UnusedMedia::class,
			MediaReplace::class,
			ImageCompressor::class,
			ImageConverter::class,
			HeartbeatControl::class,
			DisableEmbedsEmojis::class,
			DatabaseCleanup::class,
			ImageLazyLoad::class,
			DisableXmlRpc::class,
			LoginLimiter::class,
			HardeningToggles::class,
			CustomLoginUrl::class,
			TwoFactorAuth::class,
			RoleEditor::class,
			QuickCPT::class,
			MetaInspector::class,
			CustomFieldsBuilder::class,
			DuplicatePost::class,
			SmtpMailer::class,
			ContactFormBuilder::class,
			RedirectManager::class,
			NotFoundMonitor::class,
			MaintenanceMode::class,
			XmlSitemap::class,
			BackupExport::class,
		);
	}

	/**
	 * Instantiate and register all modules.
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public function register(): void {
		self::migrate_image_optimizer_state();
		self::migrate_media_organizer_tools_state();

		foreach ( self::module_classes() as $class ) {
			/**
			 * Module instance.
			 *
			 * @var ModuleInterface $module
			 */
			$module                         = new $class();
			$this->modules[ $module->id() ] = $module;
		}
	}

	/**
	 * Split the legacy combined image tool state into the two new modules.
	 *
	 * @return void
	 */
	private static function migrate_image_optimizer_state(): void {
		$state = Settings::get_modules_state();
		if ( ! array_key_exists( 'image-optimizer', $state ) ) {
			return;
		}

		$legacy_enabled = (bool) $state['image-optimizer'];
		if ( ! array_key_exists( 'image-compressor', $state ) ) {
			$state['image-compressor'] = $legacy_enabled;
		}
		if ( ! array_key_exists( 'image-converter', $state ) ) {
			$state['image-converter'] = $legacy_enabled;
		}
		unset( $state['image-optimizer'] );
		Settings::set_modules_state( $state );
	}

	/**
	 * Copy organizer enabled state onto the split media tool modules when missing.
	 *
	 * @return void
	 */
	private static function migrate_media_organizer_tools_state(): void {
		$state = Settings::get_modules_state();
		if ( ! array_key_exists( 'media-library-organizer', $state ) ) {
			return;
		}

		$organizer_enabled = (bool) $state['media-library-organizer'];
		$changed           = false;
		foreach ( array( 'missing-alt-text', 'unused-media', 'media-replace' ) as $module_id ) {
			if ( array_key_exists( $module_id, $state ) ) {
				continue;
			}
			$state[ $module_id ] = $organizer_enabled;
			$changed             = true;
		}

		if ( $changed ) {
			Settings::set_modules_state( $state );
		}
	}

	/**
	 * Boot every enabled module.
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public function boot_enabled(): void {
		foreach ( $this->modules as $module ) {
			if ( ! Settings::is_module_enabled( $module->id(), $module->default_enabled() ) ) {
				continue;
			}
			try {
				$module->boot();
			} catch ( \Throwable $e ) {
				// Keep the rest of the plugin alive if one module throws.
				if ( defined( 'WP_DEBUG' ) && WP_DEBUG && defined( 'WP_DEBUG_LOG' ) && WP_DEBUG_LOG ) {
					// phpcs:ignore WordPress.PHP.DevelopmentFunctions.error_log_error_log
					error_log( 'WP Superpowers: failed booting module ' . $module->id() . ': ' . $e->getMessage() );
				}
			}
		}
	}

	/**
	 * Get all modules.
	 *
	 * @return array<string, ModuleInterface>
	 * @since 1.0.0
	 */
	public function all(): array {
		return $this->modules;
	}

	/**
	 * Get a module by id.
	 *
	 * @param string $id Module id.
	 * @return ModuleInterface|null
	 * @since 1.0.0
	 */
	public function get( string $id ): ?ModuleInterface {
		return $this->modules[ $id ] ?? null;
	}

	/**
	 * Serialize modules for the REST API / React dashboard.
	 *
	 * @return array<int, array<string, mixed>>
	 * @since 1.0.0
	 */
	public function to_rest_collection(): array {
		$items = array();
		foreach ( $this->modules as $module ) {
			$items[] = $this->to_rest_item( $module );
		}
		return $items;
	}

	/**
	 * Serialize a single module.
	 *
	 * @param ModuleInterface $module Module instance.
	 * @return array<string, mixed>
	 * @since 1.0.0
	 */
	public function to_rest_item( ModuleInterface $module ): array {
		$schema   = $module->settings_schema();
		$defaults = array();
		foreach ( $schema as $key => $field ) {
			$defaults[ $key ] = $field['default'] ?? null;
		}
		$settings = array_merge( $defaults, Settings::get_module_settings( $module->id() ) );

		return array(
			'id'            => $module->id(),
			'name'          => $module->name(),
			'description'   => $module->description(),
			'category'      => $module->category(),
			'enabled'       => Settings::is_module_enabled( $module->id(), $module->default_enabled() ),
			'settings'      => $settings,
			'schema'        => $schema,
			'compatibility' => $module->compatibility_notices(),
		);
	}

	/**
	 * Apply default enabled flags for modules that have no saved state yet.
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public function seed_defaults(): void {
		$state   = Settings::get_modules_state();
		$changed = false;

		foreach ( $this->modules as $module ) {
			if ( ! array_key_exists( $module->id(), $state ) ) {
				$state[ $module->id() ] = $module->default_enabled();
				$changed                = true;
			}
		}

		if ( $changed ) {
			Settings::set_modules_state( $state );
		}
	}
}
