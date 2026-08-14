import BackupPanel from './BackupPanel';
import ContactFormsPanel from './ContactFormsPanel';
import CptPanel from './CptPanel';
import DatabaseCleanupPanel from './DatabaseCleanupPanel';
import ErrorLogPanel from './ErrorLogPanel';
import FieldGroupsPanel from './FieldGroupsPanel';
import ImageCompressorPanel from './ImageCompressorPanel';
import ImageConverterPanel from './ImageConverterPanel';
import MediaOrganizerPanel from './MediaOrganizerPanel';
import MediaReplacePanel from './MediaReplacePanel';
import MenuEditorPanel from './MenuEditorPanel';
import MissingAltTextPanel from './MissingAltTextPanel';
import NotFoundPanel from './NotFoundPanel';
import RedirectsPanel from './RedirectsPanel';
import RestRoutesPanel from './RestRoutesPanel';
import RolesPanel from './RolesPanel';
import SmtpTestPanel from './SmtpTestPanel';
import SnippetsPanel from './SnippetsPanel';
import UnusedMediaPanel from './UnusedMediaPanel';

export const ACTION_PANELS = {
	'database-cleanup': DatabaseCleanupPanel,
	'error-log-viewer': ErrorLogPanel,
	'rest-api-inspector': RestRoutesPanel,
	'redirect-manager': RedirectsPanel,
	'404-monitor': NotFoundPanel,
	'code-snippets': SnippetsPanel,
	'quick-cpt': CptPanel,
	'menu-editor': MenuEditorPanel,
	'image-compressor': ImageCompressorPanel,
	'image-converter': ImageConverterPanel,
	'media-library-organizer': MediaOrganizerPanel,
	'missing-alt-text': MissingAltTextPanel,
	'unused-media': UnusedMediaPanel,
	'media-replace': MediaReplacePanel,
	'custom-fields-builder': FieldGroupsPanel,
	'smtp-mailer': SmtpTestPanel,
	'contact-form-builder': ContactFormsPanel,
	'role-editor': RolesPanel,
	'backup-export': BackupPanel,
};
