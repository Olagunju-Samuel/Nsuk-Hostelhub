import path from 'path'
import { buildFigmaConfig } from '@payloadcms/figma'
import { mcpPlugin } from '@payloadcms/plugin-mcp'
import { en as adminLanguage } from '@payloadcms/translations/languages/en'
import { fileURLToPath } from 'url'
import { Admins } from './collections/Admins'
import { Media } from './collections/Media'
import { Folders } from './collections/Folders'
import { Tags } from './collections/Tags'
import { Users } from './collections/Users'
import { Hostels } from './collections/Hostels'
import { Rooms } from './collections/Rooms'
import { BedSpaces } from './collections/BedSpaces'
import { AccommodationApplications } from './collections/AccommodationApplications'
import { ComplaintCategories } from './collections/ComplaintCategories'
import { Complaints } from './collections/Complaints'
import { ComplaintUpdates } from './collections/ComplaintUpdates'
import { Notifications } from './collections/Notifications'
import { BedAllocations } from './collections/BedAllocations'
import { AuditLogs } from './collections/AuditLogs'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildFigmaConfig({
  admin: {
    user: Admins.slug,
    constrainWidth: true,
    dashboard: {
      widgets: [],
      defaultLayout: [
        { widgetSlug: 'activity', width: 'full' },
        { widgetSlug: 'collections', width: 'full' },
      ],
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  i18n: {
    fallbackLanguage: 'en',
    supportedLanguages: { 'en': adminLanguage },
  },
  collections: [
    Admins,
    Users,
    Hostels,
    Rooms,
    BedSpaces,
    BedAllocations,
    AccommodationApplications,
    ComplaintCategories,
    Complaints,
    ComplaintUpdates,
    Notifications,
    AuditLogs,
    Media,
    Folders,
    Tags,
  ],
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  localization: {
    locales: [{ code: 'en', label: 'English' }],
    fallback: true,
    defaultLocale: 'en',
  },
  plugins: [mcpPlugin({})],
  figma: {},
})
