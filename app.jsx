const { useState, useEffect, useMemo, useRef, useCallback } = React;

const LucideIcons = new Proxy(
  {},
  {
    get: (_, prop) => window.__createLucideIcon(String(prop)),
  }
);

const {
  Search,
  Eye,
  EyeOff,
  ShieldAlert,
  ChevronDown,
  ChevronRight,
  Plus,
  X,
  Check,
  Trash2,
  Archive,
  RotateCcw,
  Download,
  Upload,
  AlertTriangle,
  User,
  AtSign,
  Mail,
  Phone,
  Globe,
  MapPin,
  Building2,
  Layers,
  GitFork,
  Clock,
  FileText,
  Terminal,
  Copy,
  Edit3,
  FolderOpen,
  CheckCircle2,
  Circle,
  SlidersHorizontal,
  Lock,
  Sparkles,
  Link2,
  ZoomIn,
  ZoomOut,
  Maximize2,
  LayoutGrid,
  Info,
  ArrowRight,
  Unlink,
  ArrowUpDown,
  Calendar,
  Tag,
  Hash,
  ExternalLink,
  Image,
  HardDrive,
  MessageSquare,
  UserPlus,
  RefreshCw,
  Database,
  Bookmark,
  Server,
  Fingerprint,
} = LucideIcons;

// ============================================================================
// CONSTANTS & SCHEMA DEFINITIONS
// ============================================================================

const STORAGE_KEY = 'osint_socmint_workspace_v1';

const ENTITY_TYPES = [
  'Person',
  'Handle/Alias',
  'Email',
  'Phone',
  'Domain/IP',
  'Location',
  'Organization',
];

const PLATFORMS = [
  'FB',
  'IG',
  'X',
  'TikTok',
  'Reddit',
  'LinkedIn',
  'Telegram',
  'Discord',
  'GitHub',
  'Other',
];

const CONFIDENCE_LEVELS = ['Confirmed', 'Probable', 'Unverified'];

const CASE_STATUSES = ['Active', 'Monitoring', 'Paused', 'Closed'];

const PIVOT_CHECKLIST_ITEMS = [
  { id: 'username_enum', label: 'Username Enumeration' },
  { id: 'reverse_image', label: 'Reverse Image' },
  { id: 'wayback_archive', label: 'Wayback/Archive' },
  { id: 'google_dork', label: 'Google Dork' },
  { id: 'breach_lookup', label: 'Breach Lookup' },
  { id: 'tag_follower_xref', label: 'Tag/Follower Cross-Ref' },
];

const ATTRIBUTE_PRESETS = [
  'Decoy City',
  'Bio Keywords',
  'Writing Quirks',
  'Timezone Signal',
  'Language / Locale',
  'Linked Device',
  'Account Created',
];

const ENTITY_TYPE_COLORS = {
  Person: {
    hex: '#10b981',
    border: 'border-emerald-500/60',
    bg: 'bg-emerald-500/15',
    text: 'text-emerald-300',
    dot: 'bg-emerald-400',
  },
  'Handle/Alias': {
    hex: '#06b6d4',
    border: 'border-cyan-500/60',
    bg: 'bg-cyan-500/15',
    text: 'text-cyan-300',
    dot: 'bg-cyan-400',
  },
  Email: {
    hex: '#8b5cf6',
    border: 'border-violet-500/60',
    bg: 'bg-violet-500/15',
    text: 'text-violet-300',
    dot: 'bg-violet-400',
  },
  Phone: {
    hex: '#f59e0b',
    border: 'border-amber-500/60',
    bg: 'bg-amber-500/15',
    text: 'text-amber-300',
    dot: 'bg-amber-400',
  },
  'Domain/IP': {
    hex: '#f43f5e',
    border: 'border-rose-500/60',
    bg: 'bg-rose-500/15',
    text: 'text-rose-300',
    dot: 'bg-rose-400',
  },
  Location: {
    hex: '#84cc16',
    border: 'border-lime-500/60',
    bg: 'bg-lime-500/15',
    text: 'text-lime-300',
    dot: 'bg-lime-400',
  },
  Organization: {
    hex: '#3b82f6',
    border: 'border-blue-500/60',
    bg: 'bg-blue-500/15',
    text: 'text-blue-300',
    dot: 'bg-blue-400',
  },
};

const LINK_LABEL_PRESETS = [
  'same avatar',
  'tagged post',
  'PGP commit sig',
  'shared follower cluster',
  'timezone overlap',
  'bio keyword match',
  'shared SSL / IP',
  'recovery hint',
];

const DEMO_LINKS = [
  {
    id: 'lnk-001',
    sourceId: 'ent-001',
    targetId: 'ent-003',
    label: 'PGP commit sig',
    confidence: 'Confirmed',
    notes: 'Public PGP key uploaded to GitHub matches @v3ctor_glass alias and Proton address.',
  },
  {
    id: 'lnk-002',
    sourceId: 'ent-001',
    targetId: 'ent-002',
    label: 'shared groups & CET window',
    confidence: 'Probable',
    notes: 'Both accounts share two niche 35mm photography groups and consistent UTC+1 activity.',
  },
  {
    id: 'lnk-003',
    sourceId: 'ent-003',
    targetId: 'ent-004',
    label: 'dotfiles README ref',
    confidence: 'Unverified',
    notes: 'Defanged domain appeared in archived dotfiles snippet associated with commit email.',
  },
];

const DEMO_NODE_POSITIONS = {
  'ent-001': { x: 0, y: -115 },
  'ent-002': { x: -135, y: 85 },
  'ent-003': { x: 135, y: 20 },
  'ent-004': { x: 110, y: 185 },
};

const TIMELINE_EVENT_TYPES = [
  'Account Created',
  'Post/Comment',
  'Tag Spotted',
  'Bio/Handle Change',
  'Location Clue',
  'Breach Date',
];

const TIMELINE_PRECISION_LEVELS = ['Exact', 'Approximate'];

const EVIDENCE_TAGS = [
  'Avatar',
  'Tagged Post',
  'Comment',
  'Metadata',
  'Screenshot',
  'Document',
];

const DEMO_TIMELINE_EVENTS = [
  {
    id: 'evt-001',
    code: 'EVT-001',
    type: 'Account Created',
    title: 'PGP key & Proton alias registered',
    timestamp: '2024-11-04T14:22',
    precision: 'Exact',
    entityIds: ['ent-003', 'ent-001'],
    notes:
      'Public keyserver creation timestamp matches GitHub commit metadata window (15:22 CET).',
  },
  {
    id: 'evt-002',
    code: 'EVT-002',
    type: 'Bio/Handle Change',
    title: '@v3ctor_glass switched bio to Austin, TX decoy',
    timestamp: '2025-02-18T09:15',
    precision: 'Approximate',
    entityIds: ['ent-001'],
    notes:
      'Profile location edited to Austin, TX while posting cadence remained tightly bound to 08:30–16:45 CET.',
  },
  {
    id: 'evt-003',
    code: 'EVT-003',
    type: 'Tag Spotted',
    title: '35mm group tag overlap & dotfiles relay reference',
    timestamp: '2025-04-09T11:40',
    precision: 'Exact',
    entityIds: ['ent-001', 'ent-002', 'ent-004'],
    notes:
      'Archived Gist referencing mirror-relay[.]net surfaced in the same 35mm photography thread where M. Lindholm was tagged.',
  },
];

const DEMO_EVIDENCE_ITEMS = [
  {
    id: 'evd-001',
    code: 'EVD-001',
    title: 'GitHub Commit PGP Signature & Dotfiles README',
    sourceUrl: 'https://github.com/vectorglass/dotfiles/commits/main',
    waybackUrl:
      'https://web.archive.org/web/20250219083000/https://github.com/vectorglass/dotfiles',
    archiveTodayUrl: 'https://archive.today/demo-mirror-001',
    capturedAt: '2025-02-19T08:34',
    tags: ['Metadata', 'Document'],
    imageUrl: '',
    hashInput:
      'https://github.com/vectorglass/dotfiles/commits/main | PGP 0x9F4A2C1E | v.glass.archive@proton.me',
    sha256:
      '6e9d4c2b1a8f7e3d5c0b9a2e4f6d8c1b3a5e7f9d2c4b6a8e0f1d3c5b7a9e2f4c',
    notes:
      'Commit author header resolves to v.glass.archive@proton.me; README footnote cites defanged staging host mirror-relay[.]net.',
  },
  {
    id: 'evd-002',
    code: 'EVD-002',
    title: '@v3ctor_glass Horizon Banner & Tagged Group Reply',
    sourceUrl: 'https://x.com/v3ctor_glass/status/1892104498123400192',
    waybackUrl:
      'https://web.archive.org/web/20250409120500/https://x.com/v3ctor_glass',
    archiveTodayUrl: '',
    capturedAt: '2025-04-09T12:12',
    tags: ['Tagged Post', 'Screenshot', 'Avatar'],
    imageUrl: '',
    hashInput:
      'https://x.com/v3ctor_glass/status/1892104498123400192 | Banner skyline check & 35mm group reply',
    sha256:
      '2a7c4e9f1b3d6a8c0e2f4b6d8a1c3e5f7b9d0a2c4e6f8b1d3a5c7e9f0b2d4a6c',
    notes:
      'EXIF metadata stripped by platform; coastal horizon silhouette matches Northern European transit skyline rather than Austin, TX.',
  },
];

const TABS = [
  { id: 'vault', label: 'Vault', icon: Layers },
  { id: 'graph', label: 'Graph', icon: GitFork },
  { id: 'timeline', label: 'Timeline', icon: Clock },
  { id: 'evidence', label: 'Evidence', icon: FileText },
  { id: 'dorks', label: 'Dorks', icon: Terminal },
];

const SELECTOR_TYPES = ['Username', 'Email', 'Name', 'Phone', 'Domain', 'Keyword'];

const GOOGLE_SITE_TARGETS = [
  { label: 'Facebook', domain: 'facebook.com' },
  { label: 'Instagram', domain: 'instagram.com' },
  { label: 'TikTok', domain: 'tiktok.com' },
  { label: 'X / Twitter', domain: 'x.com' },
  { label: 'Reddit', domain: 'reddit.com' },
  { label: 'LinkedIn', domain: 'linkedin.com' },
];

const DORK_OPERATOR_CHIPS = [
  { label: 'site:', snippet: 'site:', hint: 'Restrict to domain' },
  { label: 'intitle:', snippet: 'intitle:""', hint: 'Match page title' },
  { label: 'inurl:', snippet: 'inurl:', hint: 'Match URL path' },
  { label: 'intext:', snippet: 'intext:""', hint: 'Match body text' },
  { label: '-exclude', snippet: '-', hint: 'Exclude term or site' },
];

// ============================================================================
// FICTIONAL DEMO CASE DATA (DELETABLE)
// ============================================================================

const createDemoWorkspace = () => {
  const now = new Date().toISOString();
  return {
    version: 1,
    activeCaseId: 'case-mirror-001',
    cases: [
      {
        id: 'case-mirror-001',
        code: 'CASE-001',
        name: 'Operation Mirror — Alias Attribution',
        status: 'Active',
        archived: false,
        objective:
          'Correlate cross-platform sockpuppet activity linked to @v3ctor_glass and verify attribution overlaps across GitHub commit metadata, Proton aliases, and regional timezone patterns.',
        scratchpad:
          '- 01:14 UTC: Observed consistent 08:30–16:45 CET posting window.\n- Cross-check "35mm" bio keyword across Flickr/Archive snapshots.\n- Confirm whether mirror-relay[.]net SSL cert overlaps with prior staging IP.',
        createdAt: now,
        updatedAt: now,
        entities: [
          {
            id: 'ent-001',
            code: 'ENT-001',
            type: 'Handle/Alias',
            primaryIdentifier: '@v3ctor_glass',
            platform: 'X',
            confidence: 'Confirmed',
            aliases: ['vectorglass', 'v_glass_88', 'vg_archive'],
            attributes: [
              { id: 'attr-1', key: 'Decoy City', value: 'Austin, TX (disputed)' },
              { id: 'attr-2', key: 'Bio Keywords', value: 'signal, urbanism, 35mm' },
              { id: 'attr-3', key: 'Writing Quirks', value: 'Uses em-dash without spaces; drops Oxford comma' },
            ],
            pivots: {
              username_enum: true,
              reverse_image: true,
              wayback_archive: true,
              google_dork: true,
              breach_lookup: false,
              tag_follower_xref: true,
            },
            notes: 'Primary seed handle. Banner photo EXIF stripped, but architectural horizon matches Northern Europe.',
            createdAt: now,
            updatedAt: now,
          },
          {
            id: 'ent-002',
            code: 'ENT-002',
            type: 'Person',
            primaryIdentifier: 'Marcus Lindholm',
            platform: 'LinkedIn',
            confidence: 'Probable',
            aliases: ['M. Lindholm', 'm_lind'],
            attributes: [
              { id: 'attr-4', key: 'Declared Role', value: 'Independent Systems Consultant' },
              { id: 'attr-5', key: 'Timezone Signal', value: 'UTC+1 (CET)' },
              { id: 'attr-6', key: 'Writing Quirks', value: 'Uses British spelling ("colour", "analyse")' },
            ],
            pivots: {
              username_enum: true,
              reverse_image: true,
              wayback_archive: false,
              google_dork: true,
              breach_lookup: false,
              tag_follower_xref: false,
            },
            notes: 'Candidate attribution subject. Shares two niche photography group memberships with @v3ctor_glass.',
            createdAt: now,
            updatedAt: now,
          },
          {
            id: 'ent-003',
            code: 'ENT-003',
            type: 'Email',
            primaryIdentifier: 'v.glass.archive@proton.me',
            platform: 'Other',
            confidence: 'Probable',
            aliases: ['vglass88@tutanota.com'],
            attributes: [
              { id: 'attr-7', key: 'PGP Key Created', value: '2024-11-04 14:22 UTC' },
              { id: 'attr-8', key: 'Recovery Hint', value: 'm***@nordicmail.se' },
            ],
            pivots: {
              username_enum: false,
              reverse_image: false,
              wayback_archive: false,
              google_dork: true,
              breach_lookup: true,
              tag_follower_xref: false,
            },
            notes: 'Extracted from public PGP keyserver linked to GitHub commit signature.',
            createdAt: now,
            updatedAt: now,
          },
          {
            id: 'ent-004',
            code: 'ENT-004',
            type: 'Domain/IP',
            primaryIdentifier: 'mirror-relay[.]net',
            platform: 'GitHub',
            confidence: 'Unverified',
            aliases: ['185.220.101.42', 'cdn.mirror-relay[.]net'],
            attributes: [
              { id: 'attr-9', key: 'Registrar', value: 'Njalla (Privacy Proxy)' },
              { id: 'attr-10', key: 'SSL Issuer', value: "Let's Encrypt R3" },
              { id: 'attr-11', key: 'Bio Keywords', value: 'Referenced in dotfiles README' },
            ],
            pivots: {
              username_enum: false,
              reverse_image: false,
              wayback_archive: true,
              google_dork: false,
              breach_lookup: false,
              tag_follower_xref: false,
            },
            notes: 'Defanged domain observed in archived Gist snippet. Needs passive DNS correlation.',
            createdAt: now,
            updatedAt: now,
          },
        ],
        links: DEMO_LINKS.map((l) => ({ ...l, createdAt: now, updatedAt: now })),
        nodePositions: { ...DEMO_NODE_POSITIONS },
        timelineEvents: DEMO_TIMELINE_EVENTS.map((ev) => ({
          ...ev,
          createdAt: now,
          updatedAt: now,
        })),
        evidenceItems: DEMO_EVIDENCE_ITEMS.map((item) => ({
          ...item,
          createdAt: now,
          updatedAt: now,
        })),
      },
    ],
  };
};

// ============================================================================
// UTILITY HELPERS
// ============================================================================

const generateId = (prefix) =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

const generateNextCode = (items, prefix) => {
  const maxNum = items.reduce((max, item) => {
    const match = (item.code || '').match(/(\d+)$/);
    const num = match ? parseInt(match[1], 10) : 0;
    return Math.max(max, num);
  }, 0);
  return `${prefix}-${String(maxNum + 1).padStart(3, '0')}`;
};

const getEntityTypeIcon = (type) => {
  switch (type) {
    case 'Person':
      return User;
    case 'Handle/Alias':
      return AtSign;
    case 'Email':
      return Mail;
    case 'Phone':
      return Phone;
    case 'Domain/IP':
      return Globe;
    case 'Location':
      return MapPin;
    case 'Organization':
      return Building2;
    default:
      return Layers;
  }
};

const getConfidenceStyle = (confidence) => {
  switch (confidence) {
    case 'Confirmed':
      return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
    case 'Probable':
      return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
    case 'Unverified':
    default:
      return 'bg-zinc-800/80 text-zinc-400 border-zinc-700/80';
  }
};

const getEntityTypeColor = (type) =>
  ENTITY_TYPE_COLORS[type] || ENTITY_TYPE_COLORS['Handle/Alias'];

const getEdgeVisualStyle = (confidence) => {
  switch (confidence) {
    case 'Confirmed':
      return {
        stroke: '#34d399',
        dashArray: undefined,
        lineCap: 'round',
        badgeClass: 'bg-emerald-950/90 border-emerald-500/45 text-emerald-200',
      };
    case 'Probable':
      return {
        stroke: '#fbbf24',
        dashArray: '8 5',
        lineCap: 'round',
        badgeClass: 'bg-amber-950/90 border-amber-500/45 text-amber-200',
      };
    case 'Unverified':
    default:
      return {
        stroke: '#a1a1aa',
        dashArray: '2 6',
        lineCap: 'round',
        badgeClass: 'bg-zinc-900/95 border-zinc-600/80 text-zinc-300',
      };
  }
};

const getCaseStatusStyle = (status) => {
  switch (status) {
    case 'Active':
      return { dot: 'bg-emerald-400', badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' };
    case 'Monitoring':
      return { dot: 'bg-sky-400', badge: 'bg-sky-500/15 text-sky-300 border-sky-500/30' };
    case 'Paused':
      return { dot: 'bg-amber-400', badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30' };
    case 'Closed':
    default:
      return { dot: 'bg-zinc-500', badge: 'bg-zinc-800 text-zinc-400 border-zinc-700' };
  }
};

const getPivotProgress = (pivots = {}) => {
  const total = PIVOT_CHECKLIST_ITEMS.length;
  const completed = PIVOT_CHECKLIST_ITEMS.filter((item) => Boolean(pivots[item.id])).length;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
  return { completed, total, percent };
};

const getTimelineEventMeta = (type) => {
  switch (type) {
    case 'Account Created':
      return {
        icon: UserPlus,
        dot: 'bg-emerald-400',
        badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
      };
    case 'Post/Comment':
      return {
        icon: MessageSquare,
        dot: 'bg-sky-400',
        badge: 'bg-sky-500/15 text-sky-300 border-sky-500/35',
      };
    case 'Tag Spotted':
      return {
        icon: Tag,
        dot: 'bg-cyan-400',
        badge: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/35',
      };
    case 'Bio/Handle Change':
      return {
        icon: RefreshCw,
        dot: 'bg-amber-400',
        badge: 'bg-amber-500/15 text-amber-300 border-amber-500/35',
      };
    case 'Location Clue':
      return {
        icon: MapPin,
        dot: 'bg-lime-400',
        badge: 'bg-lime-500/15 text-lime-300 border-lime-500/35',
      };
    case 'Breach Date':
      return {
        icon: Database,
        dot: 'bg-rose-400',
        badge: 'bg-rose-500/15 text-rose-300 border-rose-500/35',
      };
    default:
      return {
        icon: Clock,
        dot: 'bg-zinc-400',
        badge: 'bg-zinc-800 text-zinc-300 border-zinc-700',
      };
  }
};

const toDateTimeLocalInput = (val) => {
  if (!val) return new Date().toISOString().slice(0, 16);
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(val)) return val.slice(0, 16);
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return new Date().toISOString().slice(0, 16);
  return d.toISOString().slice(0, 16);
};

const formatTacticalTimestamp = (val) => {
  if (!val) return 'Undated';
  const clean = String(val);
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(clean)) {
    const [datePart, timePart] = clean.slice(0, 16).split('T');
    return `${datePart} • ${timePart}`;
  }
  const d = new Date(clean);
  if (Number.isNaN(d.getTime())) return clean;
  return `${d.toISOString().slice(0, 10)} • ${d.toISOString().slice(11, 16)}`;
};

const isSafeExternalUrl = (url) => {
  const trimmed = String(url || '').trim();
  return /^https?:\/\/.+/i.test(trimmed);
};

/**
 * Pure-JS FIPS 180-4 SHA-256 fallback used only if window.crypto.subtle
 * is unavailable (for example, inside non-HTTPS sandboxed previews).
 */
const sha256PureJs = (message) => {
  const rightRotate = (value, amount) => (value >>> amount) | (value << (32 - amount));
  const maxWord = Math.pow(2, 32);
  let result = '';
  const words = [];
  const utf8 = unescape(encodeURIComponent(message));
  const asciiBitLength = utf8.length * 8;

  const hash = [
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ];
  const k = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ];

  const padded = utf8 + '\x80';
  let paddedStr = padded;
  while ((paddedStr.length % 64) - 56) paddedStr += '\x00';
  for (let i = 0; i < paddedStr.length; i++) {
    const j = paddedStr.charCodeAt(i);
    words[i >> 2] |= j << (((3 - i) % 4) * 8);
  }
  words[words.length] = (asciiBitLength / maxWord) | 0;
  words[words.length] = asciiBitLength;

  for (let j = 0; j < words.length; ) {
    const w = words.slice(j, (j += 16));
    const oldHash = hash.slice(0);
    for (let i = 0; i < 64; i++) {
      const w15 = w[i - 15];
      const w2 = w[i - 2];
      const a = hash[0];
      const e = hash[4];
      const temp1 =
        hash[7] +
        (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
        ((e & hash[5]) ^ (~e & hash[6])) +
        k[i] +
        (w[i] =
          i < 16
            ? w[i]
            : (w[i - 16] +
                (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                w[i - 7] +
                (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
              0);
      const temp2 =
        (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
        ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
      hash.unshift((temp1 + temp2) | 0);
      hash[4] = (hash[4] + temp1) | 0;
      hash.pop();
    }
    for (let i = 0; i < 8; i++) {
      hash[i] = (hash[i] + oldHash[i]) | 0;
    }
  }
  for (let i = 0; i < 8; i++) {
    for (let j = 3; j + 1; j--) {
      const b = (hash[i] >> (j * 8)) & 255;
      result += (b < 16 ? '0' : '') + b.toString(16);
    }
  }
  return result;
};

/**
 * Generates a client-side SHA-256 hex digest using the Web Crypto API,
 * gracefully falling back to pure-JS SHA-256 if crypto.subtle is blocked.
 */
const computeSha256Hex = async (text) => {
  const input = String(text || '');
  if (
    typeof window !== 'undefined' &&
    window.crypto &&
    window.crypto.subtle &&
    typeof TextEncoder !== 'undefined'
  ) {
    try {
      const bytes = new TextEncoder().encode(input);
      const digest = await window.crypto.subtle.digest('SHA-256', bytes);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    } catch {
      // Fall back to pure-JS SHA-256
    }
  }
  return sha256PureJs(input);
};

/**
 * Pure-JS RFC 1321 MD5 implementation for client-side email/Gravatar hashing.
 * Runs 100% locally with zero network calls.
 */
const computeMd5Hex = (inputStr) => {
  const utf8 = unescape(encodeURIComponent(String(inputStr || '')));
  const msgLen = utf8.length;
  const wordCount = (((msgLen + 8) >>> 6) + 1) * 16;
  const words = new Uint32Array(wordCount);

  for (let i = 0; i < msgLen; i++) {
    words[i >>> 2] |= utf8.charCodeAt(i) << ((i % 4) * 8);
  }
  words[msgLen >>> 2] |= 0x80 << ((msgLen % 4) * 8);
  const bitLen = msgLen * 8;
  words[wordCount - 2] = bitLen >>> 0;
  words[wordCount - 1] = Math.floor(bitLen / 0x100000000) >>> 0;

  const s = [
    7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
    5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
    4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
    6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21,
  ];
  const K = new Uint32Array(64);
  for (let i = 0; i < 64; i++) {
    K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 0x100000000) >>> 0;
  }

  let a0 = 0x67452301;
  let b0 = 0xefcdab89;
  let c0 = 0x98badcfe;
  let d0 = 0x10325476;

  for (let offset = 0; offset < wordCount; offset += 16) {
    let A = a0;
    let B = b0;
    let C = c0;
    let D = d0;

    for (let i = 0; i < 64; i++) {
      let F = 0;
      let g = 0;
      if (i < 16) {
        F = (B & C) | (~B & D);
        g = i;
      } else if (i < 32) {
        F = (D & B) | (~D & C);
        g = (5 * i + 1) % 16;
      } else if (i < 48) {
        F = B ^ C ^ D;
        g = (3 * i + 5) % 16;
      } else {
        F = C ^ (B | ~D);
        g = (7 * i) % 16;
      }
      const sum = (A + F + K[i] + words[offset + g]) >>> 0;
      const rotated = ((sum << s[i]) | (sum >>> (32 - s[i]))) >>> 0;
      A = D;
      D = C;
      C = B;
      B = (B + rotated) >>> 0;
    }

    a0 = (a0 + A) >>> 0;
    b0 = (b0 + B) >>> 0;
    c0 = (c0 + C) >>> 0;
    d0 = (d0 + D) >>> 0;
  }

  const toLittleEndianHex = (num) => {
    let out = '';
    for (let i = 0; i < 4; i++) {
      out += ((num >>> (i * 8)) & 0xff).toString(16).padStart(2, '0');
    }
    return out;
  };

  return (
    toLittleEndianHex(a0) +
    toLittleEndianHex(b0) +
    toLittleEndianHex(c0) +
    toLittleEndianHex(d0)
  );
};

/**
 * Removes common OSINT defanging brackets (e.g., mirror-relay[.]net -> mirror-relay.net)
 * so external search pivots work cleanly.
 */
const refangIndicator = (val) =>
  String(val || '')
    .trim()
    .replace(/\[\.\]/g, '.')
    .replace(/\(\.\)/g, '.')
    .replace(/hxxps?:\/\//i, (m) => m.toLowerCase().replace('hxxp', 'http'));

/**
 * Compiles the active case's summary, scratchpad, entities, links,
 * timeline events, and evidence locker into a structured Markdown report.
 */
const buildCaseReportMarkdown = (caseObj) => {
  if (!caseObj) return '';
  const entities = caseObj.entities || [];
  const links = caseObj.links || [];
  const events = [...(caseObj.timelineEvents || [])].sort((a, b) => {
    const ta = new Date(a.timestamp || 0).getTime() || 0;
    const tb = new Date(b.timestamp || 0).getTime() || 0;
    return ta - tb;
  });
  const evidence = caseObj.evidenceItems || [];
  const entityMap = new Map(entities.map((e) => [e.id, e]));
  const esc = (s) => String(s || '').replace(/\|/g, '\\|').replace(/\n/g, ' ');
  const exportedAt = new Date().toISOString();

  const lines = [
    `# OSINT Case Report: ${caseObj.name}`,
    '',
    `- **Case Code:** \`${caseObj.code}\``,
    `- **Status:** ${caseObj.status}${caseObj.archived ? ' (Archived)' : ''}`,
    `- **Created:** ${caseObj.createdAt || 'N/A'}`,
    `- **Last Updated:** ${caseObj.updatedAt || 'N/A'}`,
    `- **Report Exported:** ${exportedAt}`,
    `- **Counts:** ${entities.length} Entities | ${links.length} Links | ${events.length} Timeline Events | ${evidence.length} Evidence Artifacts`,
    '',
    '---',
    '',
    '## 1. Investigation Objective',
    '',
    caseObj.objective?.trim() ? caseObj.objective.trim() : '_No objective notes recorded._',
    '',
    '## 2. Quick Scratchpad',
    '',
    caseObj.scratchpad?.trim()
      ? '```text\n' + caseObj.scratchpad.trim() + '\n```'
      : '_No scratchpad notes recorded._',
    '',
    `## 3. Entity Vault (${entities.length})`,
    '',
  ];

  if (entities.length === 0) {
    lines.push('_No entities cataloged._', '');
  } else {
    lines.push('| Code | Primary Identifier | Type | Platform | Confidence | Pivot Progress |');
    lines.push('| :--- | :--- | :--- | :--- | :--- | :--- |');
    entities.forEach((ent) => {
      const { completed, total, percent } = getPivotProgress(ent.pivots);
      lines.push(
        `| \`${esc(ent.code)}\` | \`${esc(ent.primaryIdentifier)}\` | ${esc(ent.type)} | ${esc(ent.platform)} | ${esc(ent.confidence)} | ${completed}/${total} (${percent}%) |`
      );
    });
    lines.push('');

    entities.forEach((ent) => {
      lines.push(`### ${ent.code} — ${ent.primaryIdentifier}`);
      lines.push(
        `- **Type:** ${ent.type} | **Platform:** ${ent.platform} | **Confidence:** ${ent.confidence}`
      );
      if (ent.aliases?.length) {
        lines.push(`- **Known Aliases:** ${ent.aliases.map((a) => `\`${a}\``).join(', ')}`);
      }
      if (ent.attributes?.length) {
        lines.push('- **Custom Attributes:**');
        ent.attributes.forEach((a) => {
          lines.push(`  - **${a.key || 'Attribute'}:** ${a.value || '—'}`);
        });
      }
      lines.push('- **Pivot Checklist:**');
      PIVOT_CHECKLIST_ITEMS.forEach((p) => {
        const checked = Boolean(ent.pivots?.[p.id]);
        lines.push(`  - [${checked ? 'x' : ' '}] ${p.label}`);
      });
      if (ent.notes?.trim()) {
        lines.push(`- **Analyst Notes:** ${ent.notes.trim()}`);
      }
      lines.push('');
    });
  }

  lines.push(`## 4. Link Graph Relationships (${links.length})`, '');
  if (links.length === 0) {
    lines.push('_No entity links mapped._', '');
  } else {
    lines.push('| Source | Relationship | Target | Confidence | Notes |');
    lines.push('| :--- | :--- | :--- | :--- | :--- |');
    links.forEach((lnk) => {
      const src = entityMap.get(lnk.sourceId);
      const tgt = entityMap.get(lnk.targetId);
      const srcLabel = src ? `${src.code} (${src.primaryIdentifier})` : lnk.sourceId;
      const tgtLabel = tgt ? `${tgt.code} (${tgt.primaryIdentifier})` : lnk.targetId;
      lines.push(
        `| ${esc(srcLabel)} | **${esc(lnk.label)}** | ${esc(tgtLabel)} | ${esc(lnk.confidence)} | ${esc(lnk.notes || '—')} |`
      );
    });
    lines.push('');
  }

  lines.push(`## 5. Chronological Timeline (${events.length})`, '');
  if (events.length === 0) {
    lines.push('_No timeline events logged._', '');
  } else {
    events.forEach((ev) => {
      const linked = (ev.entityIds || [])
        .map((id) => entityMap.get(id))
        .filter(Boolean)
        .map((e) => `\`${e.code}\` ${e.primaryIdentifier}`)
        .join(', ');
      lines.push(
        `- **${formatTacticalTimestamp(ev.timestamp)}** _(${ev.precision})_ — **[${ev.type}] ${ev.title}** (\`${ev.code}\`)`
      );
      if (linked) lines.push(`  - **Linked Entities:** ${linked}`);
      if (ev.notes?.trim()) lines.push(`  - **Notes:** ${ev.notes.trim()}`);
    });
    lines.push('');
  }

  lines.push(`## 6. Evidence & Archive Locker (${evidence.length})`, '');
  if (evidence.length === 0) {
    lines.push('_No evidence artifacts stored._', '');
  } else {
    evidence.forEach((item) => {
      lines.push(`### ${item.code} — ${item.title}`);
      lines.push(`- **Captured:** ${formatTacticalTimestamp(item.capturedAt)}`);
      if (item.tags?.length) {
        lines.push(`- **Tags:** ${item.tags.map((t) => `\`${t}\``).join(', ')}`);
      }
      if (item.sourceUrl) lines.push(`- **Source URL:** ${item.sourceUrl}`);
      if (item.waybackUrl) lines.push(`- **Wayback Mirror:** ${item.waybackUrl}`);
      if (item.archiveTodayUrl) lines.push(`- **archive.today Mirror:** ${item.archiveTodayUrl}`);
      if (item.sha256) lines.push(`- **SHA-256:** \`${item.sha256}\``);
      if (item.notes?.trim()) lines.push(`- **Notes:** ${item.notes.trim()}`);
      lines.push('');
    });
  }

  lines.push('---', '_Generated locally by Tactical OSINT Workspace (Zero Backend)._');
  return lines.join('\n');
};

/**
 * Computes live browser localStorage usage against a conservative 5 MB iOS Safari quota.
 */
const computeStorageMeter = (workspaceObj) => {
  const QUOTA_BYTES = 5 * 1024 * 1024;
  try {
    const serialized = JSON.stringify(workspaceObj);
    const workspaceBytes = new Blob([serialized]).size;
    let totalBytes = workspaceBytes;
    if (typeof localStorage !== 'undefined') {
      let otherBytes = 0;
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key || key === STORAGE_KEY) continue;
        const val = localStorage.getItem(key) || '';
        otherBytes += (key.length + val.length) * 2;
      }
      totalBytes = workspaceBytes + otherBytes;
    }
    const percent = Math.min(100, (totalBytes / QUOTA_BYTES) * 100);
    return {
      workspaceKb: (workspaceBytes / 1024).toFixed(1),
      totalKb: (totalBytes / 1024).toFixed(1),
      quotaMb: 5,
      percent: Number(percent.toFixed(1)),
    };
  } catch {
    return { workspaceKb: '0.0', totalKb: '0.0', quotaMb: 5, percent: 0 };
  }
};

const loadWorkspaceFromStorage = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDemoWorkspace();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.cases)) {
      return createDemoWorkspace();
    }
    // Gracefully migrate Phase 1 & 2 cases to include links, positions, timeline, and evidence
    const now = new Date().toISOString();
    const normalizedCases = parsed.cases.map((c) => {
      const isDemoCase = c.id === 'case-mirror-001';
      const existingIds = new Set((c.entities || []).map((e) => e.id));

      const seededLinks =
        isDemoCase && c.links === undefined
          ? DEMO_LINKS.filter(
              (l) => existingIds.has(l.sourceId) && existingIds.has(l.targetId)
            ).map((l) => ({ ...l, createdAt: now, updatedAt: now }))
          : Array.isArray(c.links)
          ? c.links
          : [];

      const seededPositions =
        isDemoCase && !c.nodePositions
          ? { ...DEMO_NODE_POSITIONS }
          : c.nodePositions && typeof c.nodePositions === 'object'
          ? c.nodePositions
          : {};

      const seededTimeline =
        isDemoCase && c.timelineEvents === undefined
          ? DEMO_TIMELINE_EVENTS.map((ev) => ({
              ...ev,
              entityIds: ev.entityIds.filter((id) => existingIds.has(id)),
              createdAt: now,
              updatedAt: now,
            }))
          : Array.isArray(c.timelineEvents)
          ? c.timelineEvents
          : [];

      const seededEvidence =
        isDemoCase && c.evidenceItems === undefined
          ? DEMO_EVIDENCE_ITEMS.map((item) => ({
              ...item,
              createdAt: now,
              updatedAt: now,
            }))
          : Array.isArray(c.evidenceItems)
          ? c.evidenceItems
          : [];

      return {
        ...c,
        entities: Array.isArray(c.entities) ? c.entities : [],
        links: seededLinks,
        nodePositions: seededPositions,
        timelineEvents: seededTimeline,
        evidenceItems: seededEvidence,
      };
    });
    return { ...parsed, cases: normalizedCases };
  } catch (err) {
    console.error('Failed to read workspace from localStorage:', err);
    return createDemoWorkspace();
  }
};

/**
 * Computes deterministic default positions for entities that do not yet
 * have saved coordinates, placing them evenly on a tactical ring.
 */
const resolveNodePositions = (entities = [], savedPositions = {}) => {
  const safeSaved = savedPositions && typeof savedPositions === 'object' ? savedPositions : {};
  const result = {};
  const missing = [];
  entities.forEach((ent) => {
    const pos = safeSaved[ent.id];
    if (pos && Number.isFinite(pos.x) && Number.isFinite(pos.y)) {
      result[ent.id] = { x: pos.x, y: pos.y };
    } else {
      missing.push(ent);
    }
  });

  if (missing.length > 0) {
    const radius = Math.max(130, missing.length * 42);
    missing.forEach((ent, idx) => {
      const angle = (idx / missing.length) * Math.PI * 2 - Math.PI / 2;
      result[ent.id] = {
        x: Math.round(Math.cos(angle) * radius),
        y: Math.round(Math.sin(angle) * radius),
      };
    });
  }
  return result;
};

/**
 * Force-directed + radial auto-arrange layout tuned so mobile entity cards
 * remain well-separated without overlapping.
 */
const computeAutoArrangeLayout = (entities, links) => {
  const count = entities.length;
  if (count === 0) return {};
  if (count === 1) return { [entities[0].id]: { x: 0, y: 0 } };

  const nodes = entities.map((ent, i) => {
    const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
    const r = Math.max(150, count * 46);
    return {
      id: ent.id,
      x: Math.cos(angle) * r,
      y: Math.sin(angle) * r,
      vx: 0,
      vy: 0,
    };
  });

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const idealDist = 225;
  const minDist = 185;

  for (let iter = 0; iter < 90; iter++) {
    // Repulsion between all node pairs
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i];
        const b = nodes[j];
        let dx = b.x - a.x;
        let dy = b.y - a.y;
        let dist = Math.hypot(dx, dy) || 1;
        if (dist < minDist) {
          const push = ((minDist - dist) / dist) * 0.45;
          a.vx -= dx * push;
          a.vy -= dy * push;
          b.vx += dx * push;
          b.vy += dy * push;
        }
        const repulse = 18000 / (dist * dist + 120);
        const fx = (dx / dist) * repulse;
        const fy = (dy / dist) * repulse;
        a.vx -= fx;
        a.vy -= fy;
        b.vx += fx;
        b.vy += fy;
      }
    }

    // Spring attraction along links
    links.forEach((lnk) => {
      const a = nodeMap.get(lnk.sourceId);
      const b = nodeMap.get(lnk.targetId);
      if (!a || !b || a === b) return;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy) || 1;
      const force = (dist - idealDist) * 0.04;
      const fx = (dx / dist) * force;
      const fy = (dy / dist) * force;
      a.vx += fx;
      a.vy += fy;
      b.vx -= fx;
      b.vy -= fy;
    });

    // Gentle gravity toward origin & velocity damping
    nodes.forEach((n) => {
      n.vx = (n.vx - n.x * 0.012) * 0.72;
      n.vy = (n.vy - n.y * 0.012) * 0.72;
      n.x += n.vx;
      n.y += n.vy;
    });
  }

  // Re-center centroid at (0, 0)
  const cx = nodes.reduce((s, n) => s + n.x, 0) / count;
  const cy = nodes.reduce((s, n) => s + n.y, 0) / count;
  const nextPositions = {};
  nodes.forEach((n) => {
    nextPositions[n.id] = {
      x: Math.round(n.x - cx),
      y: Math.round(n.y - cy),
    };
  });
  return nextPositions;
};

// ============================================================================
// REUSABLE IOS SLIDE-UP SHEET COMPONENT
// ============================================================================

const SlideUpSheet = ({ isOpen, onClose, title, subtitle, headerRight, children }) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full sm:max-w-xl max-h-[92dvh] flex flex-col bg-zinc-950 border-t sm:border border-zinc-800 rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden animate-slideUp"
        onClick={(e) => e.stopPropagation()}
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        {/* iOS Drag Handle */}
        <div className="flex justify-center pt-2.5 pb-1 sm:hidden shrink-0">
          <div className="w-10 h-1 rounded-full bg-zinc-700/80" />
        </div>

        {/* Sticky Sheet Header */}
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-zinc-800/90 bg-zinc-950/95 shrink-0">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-zinc-100 tracking-tight truncate">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs font-mono text-zinc-400 truncate mt-0.5">{subtitle}</p>
            )}
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {headerRight}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close sheet"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900 active:scale-95 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Sheet Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4 space-y-5 tactical-scroll">
          {children}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 1 & 4: CASE MANAGER SHEET (CRUD + STATUS + SCRATCHPAD + .MD EXPORT)
// ============================================================================

const CaseManagerSheet = ({
  isOpen,
  cases,
  activeCaseId,
  privacyBlur,
  onClose,
  onSelectCase,
  onCreateCase,
  onUpdateCase,
  onDeleteCase,
  onExportMarkdown,
}) => {
  const [newCaseName, setNewCaseName] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const activeCase = useMemo(
    () => cases.find((c) => c.id === activeCaseId) || null,
    [cases, activeCaseId]
  );

  useEffect(() => {
    if (isOpen) {
      setConfirmDeleteId(null);
    }
  }, [isOpen, activeCaseId]);

  if (!isOpen) return null;

  const blurClass = privacyBlur ? 'blur-[5px] select-none' : '';
  const activeCases = cases.filter((c) => !c.archived);
  const archivedCases = cases.filter((c) => c.archived);

  const handleCreateSubmit = (e) => {
    e.preventDefault();
    const trimmed = newCaseName.trim();
    if (!trimmed) return;
    onCreateCase(trimmed);
    setNewCaseName('');
  };

  return (
    <SlideUpSheet
      isOpen={isOpen}
      onClose={onClose}
      title="Case Manager"
      subtitle={`${activeCases.length} active • ${archivedCases.length} archived`}
    >
      {/* Create New Case */}
      <form onSubmit={handleCreateSubmit} className="space-y-2">
        <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400">
          New Investigation Case
        </label>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={newCaseName}
            onChange={(e) => setNewCaseName(e.target.value)}
            placeholder="e.g., Operation Glasshouse — Domain Pivot"
            className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500/60"
          />
          <button
            type="submit"
            disabled={!newCaseName.trim()}
            className="min-h-[44px] px-4 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold hover:bg-emerald-500/30 disabled:opacity-40 active:scale-95 transition flex items-center gap-1.5 shrink-0"
          >
            <Plus className="w-4 h-4" />
            Create
          </button>
        </div>
      </form>

      {/* Active Case Inspector & Metadata */}
      {activeCase && (
        <div className="rounded-2xl bg-zinc-900/70 border border-zinc-800 p-3.5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="px-2 py-0.5 rounded bg-zinc-950 border border-zinc-800 text-[11px] font-mono text-emerald-400">
                {activeCase.code}
              </span>
              <span className="text-[11px] font-mono text-zinc-400 uppercase">
                Active Case
              </span>
            </div>

            <button
              type="button"
              onClick={() => onExportMarkdown(activeCase)}
              className="min-h-[38px] px-3 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-semibold hover:bg-emerald-500/25 active:scale-95 transition flex items-center gap-1.5 shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Case Report (.md)</span>
            </button>
          </div>

          {/* Rename Active Case */}
          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
              Case Name
            </label>
            <input
              type="text"
              value={activeCase.name}
              onChange={(e) =>
                onUpdateCase(activeCase.id, { name: e.target.value })
              }
              className={`w-full min-h-[44px] px-3.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm font-medium text-zinc-100 focus:outline-none focus:border-emerald-500/60 ${blurClass}`}
            />
          </div>

          {/* Status Selector */}
          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
              Case Status
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {CASE_STATUSES.map((status) => {
                const selected = activeCase.status === status;
                const style = getCaseStatusStyle(status);
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => onUpdateCase(activeCase.id, { status })}
                    className={`min-h-[42px] px-2.5 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 transition ${
                      selected
                        ? style.badge + ' font-semibold'
                        : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full ${style.dot}`} />
                    {status}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Objective Notes */}
          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
              Objective Notes
            </label>
            <textarea
              rows={3}
              value={activeCase.objective || ''}
              onChange={(e) =>
                onUpdateCase(activeCase.id, { objective: e.target.value })
              }
              placeholder="Define investigation scope, hypotheses, and attribution goals..."
              className={`w-full p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-emerald-500/60 resize-y ${blurClass}`}
            />
          </div>

          {/* Quick Scratchpad */}
          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
              Quick Scratchpad
            </label>
            <textarea
              rows={4}
              value={activeCase.scratchpad || ''}
              onChange={(e) =>
                onUpdateCase(activeCase.id, { scratchpad: e.target.value })
              }
              placeholder="- Timestamped leads, unverified pivots, raw hashes..."
              className={`w-full p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs font-mono text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-emerald-500/60 resize-y ${blurClass}`}
            />
          </div>

          {/* Archive / Delete Controls */}
          <div className="pt-2 border-t border-zinc-800/80 space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() =>
                  onUpdateCase(activeCase.id, { archived: !activeCase.archived })
                }
                className="min-h-[44px] px-3 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-300 text-xs font-medium hover:border-zinc-700 flex items-center justify-center gap-1.5 transition"
              >
                {activeCase.archived ? (
                  <>
                    <RotateCcw className="w-3.5 h-3.5 text-emerald-400" />
                    Unarchive
                  </>
                ) : (
                  <>
                    <Archive className="w-3.5 h-3.5 text-amber-400" />
                    Archive Case
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() =>
                  setConfirmDeleteId(
                    confirmDeleteId === activeCase.id ? null : activeCase.id
                  )
                }
                className="min-h-[44px] px-3 rounded-xl bg-red-500/5 border border-red-500/25 text-red-400 text-xs font-medium hover:bg-red-500/15 flex items-center justify-center gap-1.5 transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete Case
              </button>
            </div>

            {confirmDeleteId === activeCase.id && (
              <div className="p-3 rounded-xl bg-red-950/40 border border-red-500/40 space-y-2">
                <p className="text-xs text-red-200 text-center">
                  Permanently delete <span className="font-mono font-semibold">{activeCase.code}</span> and all its entities, links, timeline, and evidence?
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(null)}
                    className="min-h-[42px] rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-300 text-xs font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteCase(activeCase.id);
                      setConfirmDeleteId(null);
                    }}
                    className="min-h-[42px] rounded-xl bg-red-600 text-white text-xs font-semibold hover:bg-red-500"
                  >
                    Confirm Delete
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Switch Case List */}
      <div className="space-y-2 pb-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">
            All Cases ({activeCases.length})
          </span>
          {archivedCases.length > 0 && (
            <button
              type="button"
              onClick={() => setShowArchived((v) => !v)}
              className="text-[11px] font-mono text-zinc-400 hover:text-zinc-200"
            >
              {showArchived
                ? 'Hide Archived'
                : `Show Archived (${archivedCases.length})`}
            </button>
          )}
        </div>

        {cases.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-800 p-4 text-center text-xs text-zinc-500">
            No cases stored locally. Create a case above to get started.
          </div>
        ) : (
          <div className="space-y-2">
            {(showArchived ? [...activeCases, ...archivedCases] : activeCases).map(
              (c) => {
                const isSelected = c.id === activeCaseId;
                const statusStyle = getCaseStatusStyle(c.status);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => onSelectCase(c.id)}
                    className={`w-full min-h-[54px] px-3.5 py-2.5 rounded-xl border text-left flex items-center justify-between gap-2 transition active:scale-[0.99] ${
                      isSelected
                        ? 'bg-emerald-500/10 border-emerald-500/45'
                        : 'bg-zinc-900/70 border-zinc-800 hover:border-zinc-700'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full shrink-0 ${statusStyle.dot}`} />
                        <span className="text-[11px] font-mono text-zinc-400">
                          {c.code}
                        </span>
                        {c.archived && (
                          <span className="px-1.5 py-0.5 rounded bg-zinc-800 text-[9px] font-mono text-zinc-400">
                            ARCHIVED
                          </span>
                        )}
                      </div>
                      <div
                        className={`text-sm font-medium text-zinc-100 truncate mt-0.5 ${blurClass}`}
                      >
                        {c.name}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-[11px] font-mono text-zinc-400">
                        {(c.entities || []).length} ent
                      </div>
                      <div className="text-[10px] font-mono text-zinc-500">
                        {c.status}
                      </div>
                    </div>
                  </button>
                );
              }
            )}
          </div>
        )}
      </div>
    </SlideUpSheet>
  );
};

// ============================================================================
// PHASE 1: OPSEC & DATA CONTROLS SHEET (EXPORT / IMPORT / WIPE)
// ============================================================================

const OpsecDataSheet = ({
  isOpen,
  workspace,
  onClose,
  onImportWorkspace,
  onWipeAllData,
  onLoadDemo,
  showToast,
}) => {
  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState('');
  const [wipeInput, setWipeInput] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setImportError('');
      setWipeInput('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const storageMeter = computeStorageMeter(workspace);

  const handleExportJsonFile = () => {
    try {
      const json = JSON.stringify(workspace, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const stamp = new Date().toISOString().slice(0, 10);
      const a = document.createElement('a');
      a.href = url;
      a.download = `osint-workspace-backup-${stamp}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('Workspace JSON exported');
    } catch {
      showToast('Export failed', 'error');
    }
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(workspace, null, 2));
      showToast('Workspace JSON copied');
    } catch {
      showToast('Clipboard blocked', 'error');
    }
  };

  const parseAndImport = (raw) => {
    setImportError('');
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.cases)) {
        setImportError('Invalid workspace JSON: missing "cases" array.');
        return;
      }
      onImportWorkspace(parsed);
      setImportText('');
      onClose();
    } catch (err) {
      setImportError(`JSON parse error: ${err.message}`);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        parseAndImport(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleWipeSubmit = (e) => {
    e.preventDefault();
    if (wipeInput.trim() !== 'WIPE') return;
    onWipeAllData();
    setWipeInput('');
    onClose();
  };

  return (
    <SlideUpSheet
      isOpen={isOpen}
      onClose={onClose}
      title="OPSEC & Local Data"
      subtitle="Zero external backend • Browser localStorage only"
    >
      {/* Local-First Telemetry Banner */}
      <div className="rounded-2xl bg-zinc-900/80 border border-zinc-800 p-3.5 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono text-emerald-400 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5" />
            LOCAL-FIRST STORAGE
          </span>
          <span className="text-[11px] font-mono text-zinc-400">
            {storageMeter.workspaceKb} KB used
          </span>
        </div>
        <p className="text-xs text-zinc-400 leading-relaxed">
          All cases, entities, link graphs, timelines, and evidence hashes remain exclusively in this browser&apos;s <code className="font-mono text-zinc-300">localStorage</code>.
        </p>
      </div>

      {/* Export JSON */}
      <div className="rounded-2xl bg-zinc-900/60 border border-zinc-800 p-3.5 space-y-2.5">
        <div className="text-xs font-mono uppercase tracking-wider text-zinc-300 font-semibold">
          Export Backup (JSON)
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleExportJsonFile}
            className="min-h-[44px] px-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold hover:bg-emerald-500/30 active:scale-95 transition flex items-center justify-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            Export JSON
          </button>
          <button
            type="button"
            onClick={handleCopyJson}
            className="min-h-[44px] px-3 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-200 text-xs font-medium hover:border-zinc-700 active:scale-95 transition flex items-center justify-center gap-1.5"
          >
            <Copy className="w-4 h-4" />
            Copy JSON
          </button>
        </div>
      </div>

      {/* Import JSON */}
      <div className="rounded-2xl bg-zinc-900/60 border border-zinc-800 p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-mono uppercase tracking-wider text-zinc-300 font-semibold">
            Import Backup (JSON)
          </span>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[38px] px-3 rounded-xl bg-zinc-950 border border-zinc-700 text-zinc-200 text-xs font-medium hover:border-zinc-600 flex items-center gap-1.5"
          >
            <Upload className="w-3.5 h-3.5 text-sky-400" />
            Choose File
          </button>
        </div>

        <textarea
          rows={3}
          value={importText}
          onChange={(e) => {
            setImportText(e.target.value);
            setImportError('');
          }}
          placeholder="Or paste exported workspace JSON here..."
          className="w-full p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs font-mono text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-sky-500/60"
        />

        {importError && (
          <p className="text-xs text-red-400 font-mono">{importError}</p>
        )}

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={!importText.trim()}
            onClick={() => parseAndImport(importText)}
            className="min-h-[44px] rounded-xl bg-sky-500/20 border border-sky-500/40 text-sky-300 text-xs font-semibold hover:bg-sky-500/30 disabled:opacity-40 transition"
          >
            Import Pasted JSON
          </button>
          <button
            type="button"
            onClick={() => {
              onLoadDemo();
              onClose();
            }}
            className="min-h-[44px] rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-300 text-xs font-medium hover:border-zinc-700 transition"
          >
            Restore Demo Case
          </button>
        </div>
      </div>

      {/* Danger Zone: Wipe All Data requiring typing "WIPE" */}
      <form
        onSubmit={handleWipeSubmit}
        className="rounded-2xl bg-red-950/25 border border-red-500/35 p-3.5 space-y-3"
      >
        <div className="flex items-center gap-2 text-red-400">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span className="text-xs font-mono uppercase tracking-wider font-semibold">
            Emergency Wipe All Data
          </span>
        </div>
        <p className="text-xs text-red-200/80 leading-relaxed">
          Clears every case, entity, link, timeline event, and evidence artifact from localStorage. Type{' '}
          <code className="px-1.5 py-0.5 rounded bg-red-950 border border-red-500/40 font-mono text-red-300 font-bold">
            WIPE
          </code>{' '}
          below to arm.
        </p>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={wipeInput}
            onChange={(e) => setWipeInput(e.target.value)}
            placeholder='Type "WIPE" to confirm'
            autoComplete="off"
            className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-zinc-950 border border-red-500/35 text-sm font-mono text-red-200 placeholder-zinc-600 focus:outline-none focus:border-red-400"
          />
          <button
            type="submit"
            disabled={wipeInput.trim() !== 'WIPE'}
            className="min-h-[44px] px-4 rounded-xl bg-red-600 text-white text-xs font-semibold hover:bg-red-500 disabled:opacity-35 disabled:pointer-events-none active:scale-95 transition shrink-0"
          >
            Wipe All
          </button>
        </div>
      </form>
    </SlideUpSheet>
  );
};

// ============================================================================
// PHASE 1: ENTITY DETAIL / INSPECTOR SHEET
// ============================================================================

const EntityDetailSheet = ({
  isOpen,
  entity,
  isNew,
  privacyBlur,
  onClose,
  onSave,
  onDelete,
}) => {
  const [form, setForm] = useState(null);
  const [aliasDraft, setAliasDraft] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (isOpen && entity) {
      setForm({
        ...entity,
        aliases: [...(entity.aliases || [])],
        attributes: (entity.attributes || []).map((a) => ({ ...a })),
        pivots: { ...(entity.pivots || {}) },
      });
      setAliasDraft('');
      setConfirmDelete(false);
    }
  }, [isOpen, entity]);

  if (!isOpen || !form) return null;

  const blurClass = privacyBlur ? 'blur-[5px] select-none' : '';
  const { completed, total, percent } = getPivotProgress(form.pivots);

  const handleAddAlias = () => {
    const trimmed = aliasDraft.trim();
    if (!trimmed) return;
    if (!form.aliases.includes(trimmed)) {
      setForm((prev) => ({ ...prev, aliases: [...prev.aliases, trimmed] }));
    }
    setAliasDraft('');
  };

  const handleRemoveAlias = (alias) => {
    setForm((prev) => ({
      ...prev,
      aliases: prev.aliases.filter((a) => a !== alias),
    }));
  };

  const handleAddAttribute = (presetKey = '') => {
    setForm((prev) => ({
      ...prev,
      attributes: [
        ...prev.attributes,
        { id: generateId('attr'), key: presetKey, value: '' },
      ],
    }));
  };

  const handleUpdateAttribute = (attrId, field, value) => {
    setForm((prev) => ({
      ...prev,
      attributes: prev.attributes.map((a) =>
        a.id === attrId ? { ...a, [field]: value } : a
      ),
    }));
  };

  const handleRemoveAttribute = (attrId) => {
    setForm((prev) => ({
      ...prev,
      attributes: prev.attributes.filter((a) => a.id !== attrId),
    }));
  };

  const handleTogglePivot = (pivotId) => {
    setForm((prev) => ({
      ...prev,
      pivots: {
        ...prev.pivots,
        [pivotId]: !prev.pivots[pivotId],
      },
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanedIdentifier = form.primaryIdentifier.trim();
    if (!cleanedIdentifier) return;
    const cleanedAttributes = form.attributes.filter(
      (a) => a.key.trim() || a.value.trim()
    );
    onSave({
      ...form,
      primaryIdentifier: cleanedIdentifier,
      attributes: cleanedAttributes,
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <SlideUpSheet
      isOpen={isOpen}
      onClose={onClose}
      title={isNew ? 'Add Entity' : 'Entity Inspector'}
      subtitle={form.code}
      headerRight={
        <button
          type="button"
          onClick={handleSubmit}
          disabled={!form.primaryIdentifier.trim()}
          className="min-h-[44px] px-4 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-sm font-semibold hover:bg-emerald-500/30 disabled:opacity-40 disabled:pointer-events-none active:scale-95 transition"
        >
          Save
        </button>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5 pb-4">
        {/* Primary Identifier */}
        <div>
          <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
            Primary Identifier *
          </label>
          <input
            type="text"
            value={form.primaryIdentifier}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, primaryIdentifier: e.target.value }))
            }
            placeholder="e.g., @v3ctor_glass, target@proton.me, 185.220.101.42"
            autoFocus={isNew}
            required
            className={`w-full min-h-[44px] px-3.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm font-mono text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500/60 ${blurClass}`}
          />
        </div>

        {/* Entity Type & Platform */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
              Entity Type
            </label>
            <select
              value={form.type}
              onChange={(e) => setForm((prev) => ({ ...prev, type: e.target.value }))}
              className="w-full min-h-[44px] px-3 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-zinc-100 focus:outline-none focus:border-emerald-500/60"
            >
              {ENTITY_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
              Platform
            </label>
            <select
              value={form.platform}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, platform: e.target.value }))
              }
              className="w-full min-h-[44px] px-3 rounded-xl bg-zinc-900 border border-zinc-800 text-sm font-mono text-zinc-100 focus:outline-none focus:border-emerald-500/60"
            >
              {PLATFORMS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Confidence Level */}
        <div>
          <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
            Confidence
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {CONFIDENCE_LEVELS.map((level) => {
              const active = form.confidence === level;
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, confidence: level }))}
                  className={`min-h-[42px] rounded-xl border text-xs font-medium transition ${
                    active
                      ? getConfidenceStyle(level) + ' font-semibold'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {level}
                </button>
              );
            })}
          </div>
        </div>

        {/* Known Aliases */}
        <div className="space-y-2">
          <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400">
            Known Aliases ({form.aliases.length})
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={aliasDraft}
              onChange={(e) => setAliasDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddAlias();
                }
              }}
              placeholder="Add alias, alternate handle, or IP..."
              className={`flex-1 min-h-[44px] px-3.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-mono text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500/60 ${blurClass}`}
            />
            <button
              type="button"
              onClick={handleAddAlias}
              disabled={!aliasDraft.trim()}
              className="min-h-[44px] px-3.5 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-200 text-xs font-semibold hover:bg-zinc-800 disabled:opacity-40"
            >
              Add
            </button>
          </div>

          {form.aliases.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {form.aliases.map((alias) => (
                <span
                  key={alias}
                  className="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-lg bg-zinc-900 border border-zinc-800 text-xs font-mono text-zinc-200"
                >
                  <span className={blurClass}>{alias}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveAlias(alias)}
                    aria-label={`Remove alias ${alias}`}
                    className="w-6 h-6 rounded-md hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100 flex items-center justify-center"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Custom Key-Value Attributes */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <label className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">
              Custom Attributes ({form.attributes.length})
            </label>
            <button
              type="button"
              onClick={() => handleAddAttribute('')}
              className="min-h-[36px] px-2.5 rounded-lg bg-zinc-900 border border-zinc-800 text-emerald-300 text-xs font-medium hover:border-emerald-500/40 flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Row
            </button>
          </div>

          {/* Preset Attribute Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {ATTRIBUTE_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => handleAddAttribute(preset)}
                className="min-h-[32px] px-2.5 rounded-lg bg-zinc-900/90 border border-zinc-800 text-[11px] font-mono text-zinc-400 hover:text-zinc-200 hover:border-zinc-700 shrink-0"
              >
                + {preset}
              </button>
            ))}
          </div>

          {form.attributes.length === 0 ? (
            <div className="rounded-xl border border-dashed border-zinc-800 p-3 text-xs text-zinc-500 text-center">
              Tap a preset chip or &ldquo;Add Row&rdquo; to log attributes like Decoy City, Bio Keywords, or Writing Quirks.
            </div>
          ) : (
            <div className="space-y-2">
              {form.attributes.map((attr) => (
                <div
                  key={attr.id}
                  className="grid grid-cols-[1fr_1.3fr_auto] gap-1.5 items-center"
                >
                  <input
                    type="text"
                    value={attr.key}
                    onChange={(e) =>
                      handleUpdateAttribute(attr.id, 'key', e.target.value)
                    }
                    placeholder="Key"
                    className="min-h-[42px] px-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-mono text-zinc-300 placeholder-zinc-600 focus:outline-none focus:border-emerald-500/60"
                  />
                  <input
                    type="text"
                    value={attr.value}
                    onChange={(e) =>
                      handleUpdateAttribute(attr.id, 'value', e.target.value)
                    }
                    placeholder="Value"
                    className={`min-h-[42px] px-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-emerald-500/60 ${blurClass}`}
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveAttribute(attr.id)}
                    aria-label="Remove attribute"
                    className="min-h-[42px] min-w-[42px] rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-500 hover:text-red-400 flex items-center justify-center"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Interactive Pivot Checklist + Progress Bar */}
        <div className="rounded-2xl bg-zinc-900/70 border border-zinc-800 p-3.5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-300 font-semibold">
              Pivot Checklist
            </span>
            <span className="text-xs font-mono text-emerald-400">
              {completed}/{total} ({percent}%)
            </span>
          </div>

          <div className="h-1.5 w-full rounded-full bg-zinc-950 overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${percent}%` }}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {PIVOT_CHECKLIST_ITEMS.map((item) => {
              const checked = Boolean(form.pivots[item.id]);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleTogglePivot(item.id)}
                  className={`min-h-[44px] px-3 py-2 rounded-xl border text-left flex items-center gap-2.5 transition active:scale-[0.99] ${
                    checked
                      ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-200'
                      : 'bg-zinc-950/90 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {checked ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : (
                    <Circle className="w-4 h-4 text-zinc-600 shrink-0" />
                  )}
                  <span className="text-xs font-medium">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Analyst Notes */}
        <div>
          <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
            Analyst Notes
          </label>
          <textarea
            rows={3}
            value={form.notes || ''}
            onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
            placeholder="Attribution notes, source verification, open leads..."
            className={`w-full p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500/60 resize-y ${blurClass}`}
          />
        </div>

        {/* Delete Entity */}
        {!isNew && (
          <div className="pt-2 border-t border-zinc-800/80">
            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="w-full min-h-[44px] rounded-xl border border-red-500/25 bg-red-500/5 text-red-400 text-sm font-medium hover:bg-red-500/15 flex items-center justify-center gap-2 transition"
              >
                <Trash2 className="w-4 h-4" />
                Delete Entity
              </button>
            ) : (
              <div className="p-3 rounded-xl bg-red-950/40 border border-red-500/40 space-y-2.5">
                <p className="text-xs text-red-200 text-center">
                  Permanently delete <span className="font-mono font-semibold">{form.code}</span> and unlink it from the graph and timeline?
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="min-h-[44px] rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-300 text-xs font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(form.id)}
                    className="min-h-[44px] rounded-xl bg-red-600 text-white text-xs font-semibold hover:bg-red-500"
                  >
                    Confirm Delete
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </form>
    </SlideUpSheet>
  );
};

// ============================================================================
// PHASE 2: LINK INSPECTOR SHEET (CREATE / EDIT / DELETE GRAPH CONNECTIONS)
// ============================================================================

const LinkInspectorSheet = ({
  isOpen,
  isNew,
  link,
  entities,
  privacyBlur,
  onClose,
  onSave,
  onDelete,
}) => {
  const [form, setForm] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (isOpen && link) {
      setForm({ ...link });
      setConfirmDelete(false);
    }
  }, [isOpen, link]);

  if (!isOpen || !form) return null;

  const blurClass = privacyBlur ? 'blur-[5px] select-none' : '';
  const sourceEntity = entities.find((e) => e.id === form.sourceId);
  const targetEntity = entities.find((e) => e.id === form.targetId);
  const sourceColor = getEntityTypeColor(sourceEntity?.type);
  const targetColor = getEntityTypeColor(targetEntity?.type);

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanedLabel = form.label.trim();
    if (!cleanedLabel) return;
    onSave({
      ...form,
      label: cleanedLabel,
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <SlideUpSheet
      isOpen={isOpen}
      onClose={onClose}
      title={isNew ? 'Connect Entities' : 'Connection Inspector'}
      subtitle={isNew ? 'New Link' : form.id}
      headerRight={
        <button
          type="button"
          onClick={handleSubmit}
          disabled={!form.label.trim()}
          className="min-h-[44px] px-4 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-sm font-semibold hover:bg-emerald-500/30 disabled:opacity-40 disabled:pointer-events-none active:scale-95 transition"
        >
          Save
        </button>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4 pb-4">
        {/* Connected Endpoints Preview */}
        <div className="rounded-2xl bg-zinc-900/80 border border-zinc-800 p-3 flex items-center justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full shrink-0 ${sourceColor.dot}`} />
              <span className="text-[10px] font-mono text-zinc-400">
                {sourceEntity?.code || 'NODE A'}
              </span>
            </div>
            <div className={`text-xs font-mono text-zinc-100 truncate mt-0.5 ${blurClass}`}>
              {sourceEntity?.primaryIdentifier || form.sourceId}
            </div>
          </div>

          <ArrowRight className="w-4 h-4 text-emerald-400 shrink-0" />

          <div className="min-w-0 flex-1 text-right">
            <div className="flex items-center justify-end gap-1.5">
              <span className="text-[10px] font-mono text-zinc-400">
                {targetEntity?.code || 'NODE B'}
              </span>
              <span className={`w-2 h-2 rounded-full shrink-0 ${targetColor.dot}`} />
            </div>
            <div className={`text-xs font-mono text-zinc-100 truncate mt-0.5 ${blurClass}`}>
              {targetEntity?.primaryIdentifier || form.targetId}
            </div>
          </div>
        </div>

        {/* Connection Label + Quick Presets */}
        <div className="space-y-2">
          <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400">
            Connection Label *
          </label>
          <input
            type="text"
            value={form.label}
            onChange={(e) => setForm((prev) => ({ ...prev, label: e.target.value }))}
            placeholder='e.g., "same avatar", "tagged post", "PGP commit sig"'
            autoFocus={isNew}
            required
            className={`w-full min-h-[44px] px-3.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500/60 ${blurClass}`}
          />
          <div className="flex flex-wrap gap-1.5">
            {LINK_LABEL_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, label: preset }))}
                className="min-h-[32px] px-2.5 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-emerald-500/40 text-[11px] font-mono text-zinc-300"
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        {/* Confidence Level (Solid / Dashed / Dotted) */}
        <div>
          <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
            Confidence (Edge Style)
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {CONFIDENCE_LEVELS.map((level) => {
              const active = form.confidence === level;
              const styleLabel =
                level === 'Confirmed'
                  ? 'Solid'
                  : level === 'Probable'
                  ? 'Dashed'
                  : 'Dotted';
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, confidence: level }))}
                  className={`min-h-[46px] px-2 py-1.5 rounded-xl border flex flex-col items-center justify-center gap-0.5 transition ${
                    active
                      ? getConfidenceStyle(level) + ' font-semibold'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <span className="text-xs">{level}</span>
                  <span className="text-[10px] font-mono opacity-75">{styleLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Link Notes */}
        <div>
          <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
            Supporting Notes
          </label>
          <textarea
            rows={3}
            value={form.notes || ''}
            onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
            placeholder="Why are these entities linked? Cite commits, timestamps, or shared metadata..."
            className={`w-full p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500/60 resize-y ${blurClass}`}
          />
        </div>

        {/* Delete Connection */}
        {!isNew && (
          <div className="pt-2 border-t border-zinc-800/80">
            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="w-full min-h-[44px] rounded-xl border border-red-500/25 bg-red-500/5 text-red-400 text-sm font-medium hover:bg-red-500/15 flex items-center justify-center gap-2 transition"
              >
                <Unlink className="w-4 h-4" />
                Delete Connection
              </button>
            ) : (
              <div className="p-3 rounded-xl bg-red-950/40 border border-red-500/40 space-y-2.5">
                <p className="text-xs text-red-200 text-center">
                  Remove this link from the graph?
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="min-h-[44px] rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-300 text-xs font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(form.id)}
                    className="min-h-[44px] rounded-xl bg-red-600 text-white text-xs font-semibold hover:bg-red-500"
                  >
                    Confirm Delete
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </form>
    </SlideUpSheet>
  );
};

// ============================================================================
// PHASE 2: TOUCH-NATIVE INTERACTIVE LINK GRAPH (SVG + HTML DUAL-LAYER CANVAS)
// ============================================================================

const InteractiveLinkGraph = ({
  activeCase,
  privacyBlur,
  searchQuery,
  onOpenNewNode,
  onSelectEntity,
  onRequestNewLink,
  onSelectLink,
  onUpdateNodePositions,
  onOpenCaseManager,
  showToast,
}) => {
  const containerRef = useRef(null);
  const [viewport, setViewport] = useState({ width: 390, height: 600 });
  const [camera, setCamera] = useState({ x: 0, y: 0, scale: 1 });
  const cameraRef = useRef(camera);
  cameraRef.current = camera;

  const [connectMode, setConnectMode] = useState(false);
  const [connectSourceId, setConnectSourceId] = useState(null);
  const [showLegend, setShowLegend] = useState(false);
  const [draggingPositions, setDraggingPositions] = useState({});

  const pointersRef = useRef(new Map());
  const gestureRef = useRef(null);

  const entities = activeCase?.entities || [];
  const links = activeCase?.links || [];
  const blurClass = privacyBlur ? 'blur-[5px] select-none' : '';

  // Resolved positions combining saved localStorage coords + active live drag
  const basePositions = useMemo(
    () => resolveNodePositions(entities, activeCase?.nodePositions),
    [entities, activeCase?.nodePositions]
  );

  const nodePositions = useMemo(() => {
    if (!Object.keys(draggingPositions).length) return basePositions;
    return { ...basePositions, ...draggingPositions };
  }, [basePositions, draggingPositions]);

  // Measure canvas size safely (Safari-safe ResizeObserver)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setViewport({ width: rect.width, height: rect.height });
      }
    };
    updateSize();

    let ro = null;
    if (typeof ResizeObserver !== 'undefined') {
      try {
        ro = new ResizeObserver(updateSize);
        ro.observe(el);
      } catch {
        // Fallback to window resize
      }
    }
    window.addEventListener('resize', updateSize);
    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener('resize', updateSize);
    };
  }, []);

  // Fit all nodes smoothly inside viewport
  const fitToView = useCallback(
    (positionsOverride = null) => {
      const posMap = positionsOverride || nodePositions;
      const coords = entities
        .map((e) => posMap[e.id])
        .filter((p) => p && Number.isFinite(p.x) && Number.isFinite(p.y));

      if (!coords.length) {
        setCamera({ x: 0, y: 0, scale: 1 });
        return;
      }

      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;
      coords.forEach((p) => {
        if (p.x < minX) minX = p.x;
        if (p.x > maxX) maxX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.y > maxY) maxY = p.y;
      });

      const padX = 110;
      const padY = 120;
      const spanX = Math.max(240, maxX - minX + padX * 2);
      const spanY = Math.max(240, maxY - minY + padY * 2);
      const vw = Math.max(260, viewport.width);
      const vh = Math.max(260, viewport.height);
      const nextScale = Math.max(0.4, Math.min(1.25, Math.min(vw / spanX, vh / spanY)));
      const centerX = (minX + maxX) / 2;
      const centerY = (minY + maxY) / 2;

      setCamera({
        x: Math.round(-centerX * nextScale),
        y: Math.round(-centerY * nextScale),
        scale: Number(nextScale.toFixed(3)),
      });
    },
    [entities, nodePositions, viewport.width, viewport.height]
  );

  // Re-fit when switching cases
  useEffect(() => {
    setConnectMode(false);
    setConnectSourceId(null);
    setDraggingPositions({});
    const timer = setTimeout(() => {
      fitToView();
    }, 30);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCase?.id]);

  // Non-passive wheel zoom for desktop / trackpad
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const handleWheel = (e) => {
      e.preventDefault();
      const current = cameraRef.current;
      const factor = e.deltaY < 0 ? 1.1 : 0.9;
      const nextScale = Math.max(0.3, Math.min(2.5, current.scale * factor));
      setCamera({
        x: current.x,
        y: current.y,
        scale: Number(nextScale.toFixed(3)),
      });
    };
    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, []);

  const handleZoomBy = (factor) => {
    const current = cameraRef.current;
    const nextScale = Math.max(0.3, Math.min(2.5, current.scale * factor));
    setCamera({
      x: current.x,
      y: current.y,
      scale: Number(nextScale.toFixed(3)),
    });
  };

  const handleAutoArrange = () => {
    if (!entities.length) return;
    const arranged = computeAutoArrangeLayout(entities, links);
    setDraggingPositions({});
    onUpdateNodePositions(arranged);
    fitToView(arranged);
    showToast('Graph auto-arranged');
  };

  // Background pan & two-finger pinch-to-zoom handlers
  const handleCanvasPointerDown = (e) => {
    if (e.target && typeof e.target.closest === 'function') {
      if (e.target.closest('[data-graph-control="true"]')) return;
      if (e.target.closest('[data-graph-node="true"]')) return;
      if (e.target.closest('[data-graph-edge="true"]')) return;
    }

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Safari fallback
    }

    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
      const current = cameraRef.current;
      gestureRef.current = {
        kind: 'pinch',
        startDist: dist,
        startScale: current.scale,
        startCamX: current.x,
        startCamY: current.y,
      };
    } else if (pointersRef.current.size === 1) {
      const current = cameraRef.current;
      gestureRef.current = {
        kind: 'pan',
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        startCamX: current.x,
        startCamY: current.y,
      };
    }
  };

  const handleCanvasPointerMove = (e) => {
    if (pointersRef.current.has(e.pointerId)) {
      pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    const g = gestureRef.current;
    if (!g) return;

    if (g.kind === 'pinch' && pointersRef.current.size >= 2) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
      const nextScale = Math.max(
        0.3,
        Math.min(2.5, g.startScale * (dist / g.startDist))
      );
      const camX = g.startCamX;
      const camY = g.startCamY;
      setCamera({
        x: camX,
        y: camY,
        scale: Number(nextScale.toFixed(3)),
      });
      return;
    }

    if (g.kind === 'pan' && g.pointerId === e.pointerId) {
      const dx = e.clientX - g.startX;
      const dy = e.clientY - g.startY;
      const nextX = g.startCamX + dx;
      const nextY = g.startCamY + dy;
      const curScale = cameraRef.current.scale;
      setCamera({ x: nextX, y: nextY, scale: curScale });
      return;
    }

    if (g.kind === 'node' && g.pointerId === e.pointerId) {
      const dx = e.clientX - g.startClientX;
      const dy = e.clientY - g.startClientY;
      if (!g.moved && Math.hypot(dx, dy) > 6) {
        g.moved = true;
      }
      if (g.moved) {
        const scale = cameraRef.current.scale || 1;
        const nextNodeX = Math.round(g.startNodeX + dx / scale);
        const nextNodeY = Math.round(g.startNodeY + dy / scale);
        const targetEntityId = g.entityId;
        g.lastX = nextNodeX;
        g.lastY = nextNodeY;
        setDraggingPositions((prev) => ({
          ...prev,
          [targetEntityId]: { x: nextNodeX, y: nextNodeY },
        }));
      }
    }
  };

  const handleCanvasPointerUp = (e) => {
    pointersRef.current.delete(e.pointerId);
    const g = gestureRef.current;

    if (g && g.kind === 'node' && g.pointerId === e.pointerId) {
      const { entityId, moved, lastX, lastY } = g;
      gestureRef.current = null;

      if (moved && Number.isFinite(lastX) && Number.isFinite(lastY)) {
        onUpdateNodePositions({ [entityId]: { x: lastX, y: lastY } });
        setDraggingPositions((prev) => {
          const copy = { ...prev };
          delete copy[entityId];
          return copy;
        });
      } else {
        const tappedEntity = entities.find((ent) => ent.id === entityId);
        if (tappedEntity) {
          if (connectMode) {
            if (!connectSourceId) {
              setConnectSourceId(tappedEntity.id);
              showToast(`Source: ${tappedEntity.code} — tap target node`);
            } else if (connectSourceId === tappedEntity.id) {
              setConnectSourceId(null);
            } else {
              onRequestNewLink(connectSourceId, tappedEntity.id);
              setConnectSourceId(null);
            }
          } else {
            onSelectEntity(tappedEntity);
          }
        }
      }
      return;
    }

    if (pointersRef.current.size < 2 && g?.kind === 'pinch') {
      gestureRef.current = null;
    } else if (g?.kind === 'pan' && g.pointerId === e.pointerId) {
      gestureRef.current = null;
    }
  };

  const handleNodePointerDown = (e, entity) => {
    e.stopPropagation();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Safari fallback
    }
    const pos = nodePositions[entity.id] || { x: 0, y: 0 };
    gestureRef.current = {
      kind: 'node',
      entityId: entity.id,
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startNodeX: pos.x,
      startNodeY: pos.y,
      lastX: pos.x,
      lastY: pos.y,
      moved: false,
    };
  };

  // Precompute curved edge geometry (separating parallel links cleanly)
  const renderedEdges = useMemo(() => {
    const validLinks = links.filter(
      (l) => nodePositions[l.sourceId] && nodePositions[l.targetId]
    );
    const pairCounts = new Map();
    validLinks.forEach((l) => {
      const key = [l.sourceId, l.targetId].sort().join('::');
      pairCounts.set(key, (pairCounts.get(key) || 0) + 1);
    });
    const pairSeen = new Map();

    return validLinks.map((l) => {
      const p1 = nodePositions[l.sourceId];
      const p2 = nodePositions[l.targetId];
      const key = [l.sourceId, l.targetId].sort().join('::');
      const total = pairCounts.get(key) || 1;
      const idx = pairSeen.get(key) || 0;
      pairSeen.set(key, idx + 1);

      const mx = (p1.x + p2.x) / 2;
      const my = (p1.y + p2.y) / 2;
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const len = Math.hypot(dx, dy) || 1;
      const curveOffset =
        total > 1 ? (idx - (total - 1) / 2) * 52 : 0;
      const nx = -dy / len;
      const ny = dx / len;
      const cx = mx + nx * curveOffset;
      const cy = my + ny * curveOffset;

      // Quadratic Bezier midpoint at t=0.5
      const labelX = 0.25 * p1.x + 0.5 * cx + 0.25 * p2.x;
      const labelY = 0.25 * p1.y + 0.5 * cy + 0.25 * p2.y;
      const pathD = `M ${p1.x} ${p1.y} Q ${cx} ${cy} ${p2.x} ${p2.y}`;

      return { link: l, pathD, labelX, labelY };
    });
  }, [links, nodePositions]);

  const queryLower = searchQuery.trim().toLowerCase();

  if (!activeCase) {
    return (
      <div className="h-full w-full flex items-center justify-center p-6">
        <div className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/40 p-8 text-center space-y-3 max-w-sm">
          <GitFork className="w-8 h-8 text-zinc-600 mx-auto" />
          <h2 className="text-sm font-semibold text-zinc-200">No Active Case</h2>
          <p className="text-xs text-zinc-400">
            Select or create an investigation case to map entity links.
          </p>
          <button
            type="button"
            onClick={onOpenCaseManager}
            className="min-h-[44px] px-4 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold"
          >
            Open Case Manager
          </button>
        </div>
      </div>
    );
  }

  const originX = viewport.width / 2 + camera.x;
  const originY = viewport.height / 2 + camera.y;
  const connectSourceEntity = connectSourceId
    ? entities.find((e) => e.id === connectSourceId)
    : null;

  return (
    <div
      ref={containerRef}
      data-graph-canvas="true"
      onPointerDown={handleCanvasPointerDown}
      onPointerMove={handleCanvasPointerMove}
      onPointerUp={handleCanvasPointerUp}
      onPointerCancel={handleCanvasPointerUp}
      className="relative h-full w-full overflow-hidden bg-slate-950 select-none"
      style={{
        touchAction: 'none',
        backgroundImage:
          'radial-gradient(circle, rgba(113,113,122,0.22) 1px, transparent 1px)',
        backgroundSize: `${Math.max(14, Math.round(28 * camera.scale))}px ${Math.max(
          14,
          Math.round(28 * camera.scale)
        )}px`,
        backgroundPosition: `${originX}px ${originY}px`,
      }}
    >
      {/* ================================================================== */}
      {/* SVG EDGE LAYER                                                     */}
      {/* ================================================================== */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none overflow-visible">
        <g transform={`translate(${originX}, ${originY}) scale(${camera.scale})`}>
          {renderedEdges.map(({ link, pathD }) => {
            const style = getEdgeVisualStyle(link.confidence);
            return (
              <g key={link.id} data-graph-edge="true" className="pointer-events-auto cursor-pointer">
                {/* Wide invisible touch hit-target */}
                <path
                  d={pathD}
                  fill="none"
                  stroke="transparent"
                  strokeWidth={22}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectLink(link);
                  }}
                />
                <path
                  d={pathD}
                  fill="none"
                  stroke={style.stroke}
                  strokeWidth={2.2}
                  strokeDasharray={style.dashArray}
                  strokeLinecap={style.lineCap}
                  opacity={0.85}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectLink(link);
                  }}
                />
              </g>
            );
          })}
        </g>
      </svg>

      {/* ================================================================== */}
      {/* HTML NODE & EDGE LABEL LAYER                                       */}
      {/* ================================================================== */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          transform: `translate(${originX}px, ${originY}px) scale(${camera.scale})`,
          transformOrigin: '0 0',
        }}
      >
        {/* Edge Label Pills */}
        {renderedEdges.map(({ link, labelX, labelY }) => {
          const style = getEdgeVisualStyle(link.confidence);
          return (
            <button
              key={`lbl-${link.id}`}
              type="button"
              data-graph-edge="true"
              onClick={(e) => {
                e.stopPropagation();
                onSelectLink(link);
              }}
              style={{
                left: `${labelX}px`,
                top: `${labelY}px`,
                transform: 'translate(-50%, -50%)',
              }}
              className={`absolute pointer-events-auto px-2 py-0.5 rounded-full border text-[10px] font-mono shadow-lg max-w-[155px] truncate active:scale-95 transition ${style.badgeClass}`}
            >
              <span className={blurClass}>{link.label}</span>
            </button>
          );
        })}

        {/* Draggable Entity Nodes */}
        {entities.map((entity) => {
          const pos = nodePositions[entity.id] || { x: 0, y: 0 };
          const color = getEntityTypeColor(entity.type);
          const TypeIcon = getEntityTypeIcon(entity.type);
          const isSource = connectMode && connectSourceId === entity.id;
          const matchesSearch =
            queryLower &&
            [entity.code, entity.primaryIdentifier, entity.type, ...(entity.aliases || [])]
              .join(' ')
              .toLowerCase()
              .includes(queryLower);

          return (
            <div
              key={entity.id}
              data-graph-node="true"
              onPointerDown={(e) => handleNodePointerDown(e, entity)}
              style={{
                left: `${pos.x}px`,
                top: `${pos.y}px`,
                transform: 'translate(-50%, -50%)',
                touchAction: 'none',
              }}
              className={`absolute pointer-events-auto w-[158px] rounded-2xl bg-zinc-950/95 border-2 p-2.5 shadow-2xl cursor-grab active:cursor-grabbing transition-shadow ${
                isSource
                  ? 'border-emerald-400 ring-4 ring-emerald-500/25'
                  : matchesSearch
                  ? 'border-amber-400 ring-4 ring-amber-500/25'
                  : color.border
              }`}
            >
              <div className="flex items-center justify-between gap-1.5 mb-1">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span
                    className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${color.bg}`}
                  >
                    <TypeIcon className={`w-3.5 h-3.5 ${color.text}`} />
                  </span>
                  <span className="text-[10px] font-mono text-zinc-400 truncate">
                    {entity.code}
                  </span>
                </div>
                <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-400 shrink-0">
                  {entity.platform}
                </span>
              </div>

              <div
                className={`text-xs font-mono font-semibold text-zinc-100 truncate leading-snug ${blurClass}`}
              >
                {entity.primaryIdentifier}
              </div>

              <div className="flex items-center justify-between gap-1 mt-1.5">
                <span className={`text-[10px] font-medium truncate ${color.text}`}>
                  {entity.type}
                </span>
                <span className={`w-2 h-2 rounded-full shrink-0 ${color.dot}`} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Empty Graph Helper */}
      {entities.length === 0 && (
        <div
          data-graph-control="true"
          className="absolute inset-0 flex items-center justify-center p-6 pointer-events-none"
        >
          <div className="pointer-events-auto rounded-2xl border border-dashed border-zinc-800 bg-zinc-950/90 backdrop-blur-md p-6 text-center space-y-3 max-w-xs">
            <GitFork className="w-7 h-7 text-zinc-500 mx-auto" />
            <p className="text-xs text-zinc-300">
              No entities in this case yet. Add a node to start mapping relationships.
            </p>
            <button
              type="button"
              onClick={onOpenNewNode}
              className="min-h-[44px] px-4 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold"
            >
              + Add First Node
            </button>
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* FLOATING COMPACT TOP CONTROLS                                      */}
      {/* ================================================================== */}
      <div
        data-graph-control="true"
        className="absolute top-3 left-3 right-3 z-20 flex flex-wrap items-start justify-between gap-2 pointer-events-none"
      >
        {/* Left: Telemetry & Legend Pill */}
        <div className="pointer-events-auto flex flex-col items-start gap-1.5">
          <button
            type="button"
            onClick={() => setShowLegend((v) => !v)}
            className="min-h-[40px] px-3 rounded-xl bg-zinc-950/85 backdrop-blur-xl border border-zinc-800 text-[11px] font-mono text-zinc-300 flex items-center gap-2 shadow-lg active:scale-95 transition"
          >
            <Info className="w-3.5 h-3.5 text-emerald-400" />
            <span>
              {entities.length}N • {links.length}L
            </span>
          </button>

          {showLegend && (
            <div className="rounded-xl bg-zinc-950/95 backdrop-blur-xl border border-zinc-800 p-3 shadow-2xl space-y-2.5 w-52 animate-fadeIn">
              <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                Node Types
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {ENTITY_TYPES.map((t) => {
                  const c = getEntityTypeColor(t);
                  return (
                    <div key={t} className="flex items-center gap-1.5 text-[10px] text-zinc-300">
                      <span className={`w-2 h-2 rounded-full shrink-0 ${c.dot}`} />
                      <span className="truncate">{t}</span>
                    </div>
                  );
                })}
              </div>
              <div className="pt-2 border-t border-zinc-800 space-y-1">
                <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                  Edge Confidence
                </div>
                <div className="flex items-center gap-2 text-[10px] font-mono text-emerald-300">
                  <span className="w-6 border-t-2 border-emerald-400" />
                  Confirmed (solid)
                </div>
                <div className="flex items-center gap-2 text-[10px] font-mono text-amber-300">
                  <span className="w-6 border-t-2 border-dashed border-amber-400" />
                  Probable (dashed)
                </div>
                <div className="flex items-center gap-2 text-[10px] font-mono text-zinc-400">
                  <span className="w-6 border-t-2 border-dotted border-zinc-400" />
                  Unverified (dotted)
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right: + Add Node, Connect Mode, Auto-Arrange */}
        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenNewNode}
            className="min-h-[44px] px-3 rounded-xl bg-emerald-500/20 backdrop-blur-xl border border-emerald-500/45 text-emerald-300 text-xs font-semibold shadow-lg active:scale-95 transition flex items-center gap-1"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden xs:inline">Add Node</span>
            <span className="xs:hidden">Node</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setConnectMode((prev) => {
                const next = !prev;
                if (!next) setConnectSourceId(null);
                return next;
              });
            }}
            className={`min-h-[44px] px-3 rounded-xl backdrop-blur-xl border text-xs font-semibold shadow-lg active:scale-95 transition flex items-center gap-1.5 ${
              connectMode
                ? 'bg-amber-500/25 border-amber-400/60 text-amber-200'
                : 'bg-zinc-950/85 border-zinc-800 text-zinc-200 hover:border-zinc-700'
            }`}
          >
            <Link2 className="w-4 h-4" />
            <span>{connectMode ? 'Connecting' : 'Connect'}</span>
          </button>

          <button
            type="button"
            onClick={handleAutoArrange}
            title="Auto-Arrange"
            aria-label="Auto-Arrange Graph"
            className="min-h-[44px] min-w-[44px] px-2.5 rounded-xl bg-zinc-950/85 backdrop-blur-xl border border-zinc-800 text-zinc-200 hover:border-zinc-700 shadow-lg active:scale-95 transition flex items-center justify-center gap-1.5"
          >
            <LayoutGrid className="w-4 h-4 text-sky-400" />
            <span className="hidden sm:inline text-xs font-medium">Auto-Arrange</span>
          </button>
        </div>
      </div>

      {/* Connect Mode Active Instruction Pill */}
      {connectMode && (
        <div
          data-graph-control="true"
          className="absolute bottom-3 left-3 z-20 max-w-[68%] px-3 py-2 rounded-xl bg-amber-950/90 backdrop-blur-xl border border-amber-500/45 text-[11px] font-mono text-amber-200 shadow-xl flex items-center gap-2"
        >
          <Link2 className="w-3.5 h-3.5 shrink-0 text-amber-400" />
          <span className="truncate">
            {connectSourceEntity
              ? `From ${connectSourceEntity.code} → tap Target Node`
              : 'Tap Node A, then tap Node B'}
          </span>
        </div>
      )}

      {/* ================================================================== */}
      {/* FLOATING BOTTOM-RIGHT ZOOM CONTROLS (+ / - / FIT)                  */}
      {/* ================================================================== */}
      <div
        data-graph-control="true"
        className="absolute bottom-3 right-3 z-20 flex flex-col gap-1.5"
      >
        <button
          type="button"
          onClick={() => handleZoomBy(1.2)}
          aria-label="Zoom In"
          className="min-h-[44px] min-w-[44px] rounded-xl bg-zinc-950/85 backdrop-blur-xl border border-zinc-800 text-zinc-200 hover:border-zinc-700 shadow-lg active:scale-95 transition flex items-center justify-center"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => handleZoomBy(0.83)}
          aria-label="Zoom Out"
          className="min-h-[44px] min-w-[44px] rounded-xl bg-zinc-950/85 backdrop-blur-xl border border-zinc-800 text-zinc-200 hover:border-zinc-700 shadow-lg active:scale-95 transition flex items-center justify-center"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => fitToView()}
          aria-label="Fit Graph to Screen"
          title="Fit"
          className="min-h-[44px] min-w-[44px] rounded-xl bg-zinc-950/85 backdrop-blur-xl border border-zinc-800 text-emerald-300 hover:border-emerald-500/40 shadow-lg active:scale-95 transition flex flex-col items-center justify-center gap-0.5"
        >
          <Maximize2 className="w-3.5 h-3.5" />
          <span className="text-[9px] font-mono leading-none">
            {Math.round(camera.scale * 100)}%
          </span>
        </button>
      </div>
    </div>
  );
};

// ============================================================================
// PHASE 3: CHRONOLOGICAL TIMELINE (EVENT SHEET & TIMELINE VIEW)
// ============================================================================

const TimelineEventSheet = ({
  isOpen,
  isNew,
  eventItem,
  entities,
  privacyBlur,
  onClose,
  onSave,
  onDelete,
}) => {
  const [form, setForm] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (isOpen && eventItem) {
      setForm({
        ...eventItem,
        timestamp: toDateTimeLocalInput(eventItem.timestamp),
        entityIds: [...(eventItem.entityIds || [])],
      });
      setConfirmDelete(false);
    }
  }, [isOpen, eventItem]);

  if (!isOpen || !form) return null;

  const blurClass = privacyBlur ? 'blur-[5px] select-none' : '';

  const handleToggleEntity = (entityId) => {
    setForm((prev) => {
      const exists = prev.entityIds.includes(entityId);
      return {
        ...prev,
        entityIds: exists
          ? prev.entityIds.filter((id) => id !== entityId)
          : [...prev.entityIds, entityId],
      };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanedTitle = form.title.trim();
    if (!cleanedTitle) return;
    onSave({
      ...form,
      title: cleanedTitle,
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <SlideUpSheet
      isOpen={isOpen}
      onClose={onClose}
      title={isNew ? 'Log Timeline Event' : 'Event Inspector'}
      subtitle={form.code}
      headerRight={
        <button
          type="button"
          onClick={handleSubmit}
          disabled={!form.title.trim()}
          className="min-h-[44px] px-4 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-sm font-semibold hover:bg-emerald-500/30 disabled:opacity-40 disabled:pointer-events-none active:scale-95 transition"
        >
          Save
        </button>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5 pb-4">
        {/* Event Title */}
        <div>
          <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
            Event Summary *
          </label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
            placeholder="e.g., Bio location switched to Austin, TX decoy"
            autoFocus={isNew}
            required
            className={`w-full min-h-[44px] px-3.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500/60 ${blurClass}`}
          />
        </div>

        {/* Event Category */}
        <div>
          <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
            Event Category
          </label>
          <div className="grid grid-cols-2 gap-2">
            {TIMELINE_EVENT_TYPES.map((type) => {
              const active = form.type === type;
              const meta = getTimelineEventMeta(type);
              const Icon = meta.icon;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, type }))}
                  className={`min-h-[44px] px-3 py-2 rounded-xl border text-left flex items-center gap-2 transition active:scale-[0.98] ${
                    active
                      ? meta.badge + ' font-semibold'
                      : 'bg-zinc-900/70 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="text-xs truncate">{type}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Date/Time & Precision */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
              Date & Time
            </label>
            <input
              type="datetime-local"
              value={form.timestamp}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, timestamp: e.target.value }))
              }
              className="w-full min-h-[44px] px-3 rounded-xl bg-zinc-900 border border-zinc-800 text-sm font-mono text-zinc-100 focus:outline-none focus:border-emerald-500/60"
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
              Timestamp Precision
            </label>
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-zinc-900 border border-zinc-800">
              {TIMELINE_PRECISION_LEVELS.map((level) => {
                const active = form.precision === level;
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, precision: level }))}
                    className={`min-h-[38px] rounded-lg text-xs font-medium border transition ${
                      active
                        ? level === 'Exact'
                          ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                          : 'bg-amber-500/15 border-amber-500/35 text-amber-300'
                        : 'border-transparent text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {level}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Linked Entities Selector */}
        <div>
          <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
            Linked Entities ({form.entityIds.length})
          </label>
          {entities.length === 0 ? (
            <div className="rounded-xl border border-dashed border-zinc-800 p-3 text-xs text-zinc-500">
              No entities in this case yet.
            </div>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {entities.map((ent) => {
                const selected = form.entityIds.includes(ent.id);
                const color = getEntityTypeColor(ent.type);
                return (
                  <button
                    key={ent.id}
                    type="button"
                    onClick={() => handleToggleEntity(ent.id)}
                    className={`min-h-[38px] px-2.5 py-1.5 rounded-xl border text-xs font-mono flex items-center gap-1.5 transition active:scale-95 ${
                      selected
                        ? 'bg-emerald-500/15 border-emerald-500/45 text-emerald-200'
                        : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full shrink-0 ${color.dot}`} />
                    <span className="text-[10px] opacity-75">{ent.code}</span>
                    <span className={`max-w-[140px] truncate ${blurClass}`}>
                      {ent.primaryIdentifier}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Event Notes */}
        <div>
          <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
            Analyst Notes
          </label>
          <textarea
            rows={3}
            value={form.notes || ''}
            onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
            placeholder="Source context, timezone deduction, archive reference..."
            className={`w-full p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500/60 resize-y ${blurClass}`}
          />
        </div>

        {/* Delete Event */}
        {!isNew && (
          <div className="pt-2 border-t border-zinc-800/80">
            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="w-full min-h-[44px] rounded-xl border border-red-500/25 bg-red-500/5 text-red-400 text-sm font-medium hover:bg-red-500/15 flex items-center justify-center gap-2 transition"
              >
                <Trash2 className="w-4 h-4" />
                Delete Event
              </button>
            ) : (
              <div className="p-3 rounded-xl bg-red-950/40 border border-red-500/40 space-y-2.5">
                <p className="text-xs text-red-200 text-center">
                  Permanently remove <span className="font-mono font-semibold">{form.code}</span>?
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="min-h-[44px] rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-300 text-xs font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(form.id)}
                    className="min-h-[44px] rounded-xl bg-red-600 text-white text-xs font-semibold hover:bg-red-500"
                  >
                    Confirm Delete
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </form>
    </SlideUpSheet>
  );
};

const ChronologicalTimelineView = ({
  activeCase,
  privacyBlur,
  searchQuery,
  onOpenNewEvent,
  onSelectEvent,
  onOpenCaseManager,
}) => {
  const [entityFilter, setEntityFilter] = useState('All');
  const [sortOrder, setSortOrder] = useState('newest');

  useEffect(() => {
    setEntityFilter('All');
  }, [activeCase?.id]);

  const entities = activeCase?.entities || [];
  const events = activeCase?.timelineEvents || [];
  const entityMap = useMemo(() => new Map(entities.map((e) => [e.id, e])), [entities]);
  const blurClass = privacyBlur ? 'blur-[5px] select-none' : '';

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = events.filter((ev) => {
      if (entityFilter !== 'All' && !(ev.entityIds || []).includes(entityFilter)) {
        return false;
      }
      if (q) {
        const linkedNames = (ev.entityIds || [])
          .map((id) => entityMap.get(id)?.primaryIdentifier || '')
          .join(' ');
        const hay = [
          ev.code,
          ev.title,
          ev.type,
          ev.precision,
          ev.timestamp,
          ev.notes || '',
          linkedNames,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      const ta = new Date(a.timestamp || 0).getTime() || 0;
      const tb = new Date(b.timestamp || 0).getTime() || 0;
      return sortOrder === 'newest' ? tb - ta : ta - tb;
    });
  }, [events, entityFilter, searchQuery, sortOrder, entityMap]);

  if (!activeCase) {
    return (
      <div className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/30 p-8 text-center space-y-3">
        <Clock className="w-8 h-8 text-zinc-600 mx-auto" />
        <h2 className="text-sm font-semibold text-zinc-200">No Active Case</h2>
        <p className="text-xs text-zinc-400 max-w-xs mx-auto">
          Select or create an investigation case to log chronological events.
        </p>
        <button
          type="button"
          onClick={onOpenCaseManager}
          className="min-h-[44px] px-4 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold"
        >
          Open Case Manager
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3.5">
      {/* Header Row */}
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-base font-semibold tracking-tight text-zinc-100">
              Timeline
            </h1>
            <span className="px-2 py-0.5 rounded-md bg-zinc-900 border border-zinc-800 text-[11px] font-mono text-zinc-400">
              {filteredEvents.length}
              {filteredEvents.length !== events.length ? `/${events.length}` : ''}
            </span>
          </div>
          {privacyBlur && (
            <div className="inline-flex items-center gap-1 text-[10px] font-mono text-amber-400 mt-0.5">
              <Lock className="w-3 h-3" />
              PRIVACY BLUR ACTIVE
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() =>
              setSortOrder((prev) => (prev === 'newest' ? 'oldest' : 'newest'))
            }
            className="min-h-[44px] px-3 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-200 text-xs font-mono hover:border-zinc-700 active:scale-95 transition flex items-center gap-1.5"
          >
            <ArrowUpDown className="w-3.5 h-3.5 text-emerald-400" />
            <span>{sortOrder === 'newest' ? 'Newest' : 'Oldest'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenNewEvent}
            className="min-h-[44px] px-3.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold hover:bg-emerald-500/30 active:scale-95 transition flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Event</span>
          </button>
        </div>
      </div>

      {/* Entity Filter Pill Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar bg-slate-950/60 border border-zinc-800/80 rounded-2xl p-2">
        <button
          type="button"
          onClick={() => setEntityFilter('All')}
          className={`min-h-[36px] px-3 rounded-xl text-xs font-medium shrink-0 border transition ${
            entityFilter === 'All'
              ? 'bg-zinc-100 text-zinc-950 border-zinc-100 font-semibold'
              : 'bg-zinc-900/90 text-zinc-400 border-zinc-800 hover:text-zinc-200'
          }`}
        >
          All Entities
        </button>
        {entities.map((ent) => {
          const active = entityFilter === ent.id;
          const color = getEntityTypeColor(ent.type);
          return (
            <button
              key={ent.id}
              type="button"
              onClick={() => setEntityFilter(ent.id)}
              className={`min-h-[36px] px-2.5 rounded-xl text-xs font-mono shrink-0 border flex items-center gap-1.5 transition ${
                active
                  ? 'bg-emerald-500/20 border-emerald-500/45 text-emerald-200 font-semibold'
                  : 'bg-zinc-900/90 border-zinc-800 text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <span className={`w-2 h-2 rounded-full shrink-0 ${color.dot}`} />
              <span className={`max-w-[130px] truncate ${blurClass}`}>
                {ent.primaryIdentifier}
              </span>
            </button>
          );
        })}
      </div>

      {/* Vertical Timeline List */}
      {filteredEvents.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/30 p-8 text-center space-y-3">
          <Calendar className="w-7 h-7 text-zinc-600 mx-auto" />
          <p className="text-sm font-medium text-zinc-300">
            {entityFilter !== 'All' || searchQuery.trim()
              ? 'No timeline events match current filter'
              : 'No events logged yet'}
          </p>
          {entityFilter !== 'All' ? (
            <button
              type="button"
              onClick={() => setEntityFilter('All')}
              className="min-h-[44px] px-4 rounded-xl bg-zinc-900 border border-zinc-700 text-xs text-zinc-200"
            >
              Show All Events
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenNewEvent}
              className="min-h-[44px] px-4 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold"
            >
              + Log First Event
            </button>
          )}
        </div>
      ) : (
        <div className="relative pl-6 space-y-3">
          {/* Vertical Spine */}
          <div className="absolute left-[11px] top-3 bottom-3 w-px bg-zinc-800" />

          {filteredEvents.map((ev) => {
            const meta = getTimelineEventMeta(ev.type);
            const Icon = meta.icon;
            const linkedEntities = (ev.entityIds || [])
              .map((id) => entityMap.get(id))
              .filter(Boolean);

            return (
              <div key={ev.id} className="relative">
                {/* Timeline Dot */}
                <span
                  className={`absolute -left-6 top-4 w-[11px] h-[11px] rounded-full ring-4 ring-zinc-950 ${meta.dot}`}
                />

                <button
                  type="button"
                  onClick={() => onSelectEvent(ev)}
                  className="w-full text-left rounded-2xl bg-zinc-900/75 hover:bg-zinc-900 border border-zinc-800/90 hover:border-zinc-700 p-3.5 transition active:scale-[0.99] space-y-2.5"
                >
                  {/* Top Row: Timestamp + Precision + Code */}
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="text-xs font-mono font-semibold text-zinc-200">
                        {formatTacticalTimestamp(ev.timestamp)}
                      </span>
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-mono border ${
                          ev.precision === 'Exact'
                            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                            : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                        }`}
                      >
                        {ev.precision}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-zinc-500">{ev.code}</span>
                  </div>

                  {/* Category Badge & Event Title */}
                  <div className="space-y-1.5">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-medium border ${meta.badge}`}
                    >
                      <Icon className="w-3 h-3" />
                      {ev.type}
                    </span>
                    <div className={`text-sm font-semibold text-zinc-100 leading-snug ${blurClass}`}>
                      {ev.title}
                    </div>
                  </div>

                  {/* Notes Snippet */}
                  {ev.notes?.trim() && (
                    <p className={`text-xs text-zinc-400 leading-relaxed line-clamp-2 ${blurClass}`}>
                      {ev.notes}
                    </p>
                  )}

                  {/* Linked Entity Chips */}
                  {linkedEntities.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1 border-t border-zinc-800/70">
                      {linkedEntities.map((ent) => {
                        const color = getEntityTypeColor(ent.type);
                        return (
                          <span
                            key={ent.id}
                            className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-zinc-950 border border-zinc-800 text-[11px] font-mono text-zinc-300"
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${color.dot}`} />
                            <span className={blurClass}>{ent.primaryIdentifier}</span>
                          </span>
                        );
                      })}
                    </div>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

// ============================================================================
// PHASE 3: EVIDENCE & ARCHIVE LOCKER (DETAIL SHEET & LOCKER VIEW)
// ============================================================================

const EvidenceDetailSheet = ({
  isOpen,
  isNew,
  item,
  privacyBlur,
  onClose,
  onSave,
  onDelete,
  showToast,
}) => {
  const [form, setForm] = useState(null);
  const [hashing, setHashing] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [imageUrlWarning, setImageUrlWarning] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (isOpen && item) {
      setForm({
        ...item,
        capturedAt: toDateTimeLocalInput(item.capturedAt),
        tags: [...(item.tags || [])],
      });
      setImgError(false);
      setImageUrlWarning('');
      setConfirmDelete(false);
    }
  }, [isOpen, item]);

  if (!isOpen || !form) return null;

  const blurClass = privacyBlur ? 'blur-[5px] select-none' : '';

  const handleToggleTag = (tag) => {
    setForm((prev) => {
      const exists = prev.tags.includes(tag);
      return {
        ...prev,
        tags: exists ? prev.tags.filter((t) => t !== tag) : [...prev.tags, tag],
      };
    });
  };

  const handleImageUrlChange = (val) => {
    setImgError(false);
    if (/^\s*data:/i.test(val)) {
      setImageUrlWarning('Base64 data URIs are blocked to preserve localStorage quota. Use an https:// image URL.');
      setForm((prev) => ({ ...prev, imageUrl: '' }));
      return;
    }
    setImageUrlWarning('');
    setForm((prev) => ({ ...prev, imageUrl: val }));
  };

  const handleGenerateHash = async () => {
    const payload =
      form.hashInput?.trim() ||
      [form.sourceUrl?.trim(), form.title?.trim(), form.notes?.trim()]
        .filter(Boolean)
        .join(' | ');
    if (!payload) {
      showToast('Enter a URL or text to hash', 'warning');
      return;
    }
    setHashing(true);
    try {
      const digest = await computeSha256Hex(payload);
      setForm((prev) => ({ ...prev, hashInput: payload, sha256: digest }));
      showToast('SHA-256 fingerprint generated');
    } finally {
      setHashing(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanedTitle = form.title.trim();
    if (!cleanedTitle) return;
    const safeImageUrl =
      form.imageUrl && !/^\s*data:/i.test(form.imageUrl) ? form.imageUrl.trim() : '';
    onSave({
      ...form,
      title: cleanedTitle,
      sourceUrl: (form.sourceUrl || '').trim(),
      waybackUrl: (form.waybackUrl || '').trim(),
      archiveTodayUrl: (form.archiveTodayUrl || '').trim(),
      imageUrl: safeImageUrl,
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <SlideUpSheet
      isOpen={isOpen}
      onClose={onClose}
      title={isNew ? 'Log Evidence Artifact' : 'Evidence Inspector'}
      subtitle={form.code}
      headerRight={
        <button
          type="button"
          onClick={handleSubmit}
          disabled={!form.title.trim()}
          className="min-h-[44px] px-4 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-sm font-semibold hover:bg-emerald-500/30 disabled:opacity-40 disabled:pointer-events-none active:scale-95 transition"
        >
          Save
        </button>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4 pb-4">
        {/* Artifact Title */}
        <div>
          <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
            Artifact Title *
          </label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
            placeholder="e.g., Archived GitHub Commit & PGP Signature"
            autoFocus={isNew}
            required
            className={`w-full min-h-[44px] px-3.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500/60 ${blurClass}`}
          />
        </div>

        {/* Source URL & Archive Mirrors */}
        <div className="space-y-3">
          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
              Source URL
            </label>
            <input
              type="url"
              value={form.sourceUrl || ''}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, sourceUrl: e.target.value }))
              }
              placeholder="https://..."
              className={`w-full min-h-[44px] px-3.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-mono text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500/60 ${blurClass}`}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
                Wayback Machine Mirror
              </label>
              <input
                type="url"
                value={form.waybackUrl || ''}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, waybackUrl: e.target.value }))
                }
                placeholder="https://web.archive.org/web/..."
                className={`w-full min-h-[44px] px-3 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-mono text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500/60 ${blurClass}`}
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
                archive.today Mirror
              </label>
              <input
                type="url"
                value={form.archiveTodayUrl || ''}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, archiveTodayUrl: e.target.value }))
                }
                placeholder="https://archive.today/..."
                className={`w-full min-h-[44px] px-3 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-mono text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500/60 ${blurClass}`}
              />
            </div>
          </div>
        </div>

        {/* Capture Date/Time */}
        <div>
          <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
            Capture Date & Time
          </label>
          <input
            type="datetime-local"
            value={form.capturedAt}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, capturedAt: e.target.value }))
            }
            className="w-full min-h-[44px] px-3 rounded-xl bg-zinc-900 border border-zinc-800 text-sm font-mono text-zinc-100 focus:outline-none focus:border-emerald-500/60"
          />
        </div>

        {/* Evidence Tags */}
        <div>
          <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
            Artifact Tags
          </label>
          <div className="flex flex-wrap gap-1.5">
            {EVIDENCE_TAGS.map((tag) => {
              const selected = form.tags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => handleToggleTag(tag)}
                  className={`min-h-[38px] px-3 rounded-xl border text-xs font-medium transition active:scale-95 ${
                    selected
                      ? 'bg-emerald-500/20 border-emerald-500/45 text-emerald-300 font-semibold'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>

        {/* Optional Image Thumbnail URL (No Base64 Storage) */}
        <div className="space-y-2">
          <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400">
            Optional Thumbnail Image URL (External HTTPS Only)
          </label>
          <input
            type="url"
            value={form.imageUrl || ''}
            onChange={(e) => handleImageUrlChange(e.target.value)}
            placeholder="https://example.com/capture.png (no base64)"
            className={`w-full min-h-[44px] px-3.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-mono text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500/60 ${blurClass}`}
          />
          {imageUrlWarning && (
            <p className="text-xs text-amber-400 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              {imageUrlWarning}
            </p>
          )}
          {isSafeExternalUrl(form.imageUrl) && !imgError && (
            <div className="rounded-xl overflow-hidden border border-zinc-800 bg-zinc-950 p-1.5">
              <img
                src={form.imageUrl}
                alt="Evidence thumbnail preview"
                onError={() => setImgError(true)}
                className={`w-full max-h-40 object-cover rounded-lg ${
                  privacyBlur ? 'blur-[10px]' : ''
                }`}
              />
            </div>
          )}
        </div>

        {/* Client-Side SHA-256 Hash Generator */}
        <div className="rounded-2xl bg-zinc-900/70 border border-zinc-800 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Hash className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-mono uppercase tracking-wider text-zinc-200 font-semibold">
                SHA-256 Fingerprint
              </span>
            </div>
            <button
              type="button"
              onClick={handleGenerateHash}
              disabled={hashing}
              className="min-h-[36px] px-3 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-semibold hover:bg-emerald-500/25 active:scale-95 transition"
            >
              {hashing ? 'Hashing...' : 'Generate SHA-256'}
            </button>
          </div>

          <textarea
            rows={2}
            value={form.hashInput || ''}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, hashInput: e.target.value }))
            }
            placeholder="URL, post text, or metadata string to fingerprint (defaults to Source URL + Title)..."
            className={`w-full p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs font-mono text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-emerald-500/60 ${blurClass}`}
          />

          {form.sha256 && (
            <div className="p-2.5 rounded-xl bg-zinc-950 border border-emerald-500/25 flex items-center justify-between gap-2">
              <code className="text-[11px] font-mono text-emerald-300 break-all leading-relaxed">
                {form.sha256}
              </code>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(form.sha256).catch(() => {});
                  showToast('SHA-256 copied');
                }}
                aria-label="Copy SHA-256"
                className="min-h-[38px] min-w-[38px] rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white flex items-center justify-center shrink-0"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Analyst Notes */}
        <div>
          <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
            Analyst Notes
          </label>
          <textarea
            rows={3}
            value={form.notes || ''}
            onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
            placeholder="Chain of custody, EXIF findings, verification notes..."
            className={`w-full p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500/60 resize-y ${blurClass}`}
          />
        </div>

        {/* Delete Evidence */}
        {!isNew && (
          <div className="pt-2 border-t border-zinc-800/80">
            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="w-full min-h-[44px] rounded-xl border border-red-500/25 bg-red-500/5 text-red-400 text-sm font-medium hover:bg-red-500/15 flex items-center justify-center gap-2 transition"
              >
                <Trash2 className="w-4 h-4" />
                Delete Evidence
              </button>
            ) : (
              <div className="p-3 rounded-xl bg-red-950/40 border border-red-500/40 space-y-2.5">
                <p className="text-xs text-red-200 text-center">
                  Permanently remove <span className="font-mono font-semibold">{form.code}</span>?
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="min-h-[44px] rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-300 text-xs font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(form.id)}
                    className="min-h-[44px] rounded-xl bg-red-600 text-white text-xs font-semibold hover:bg-red-500"
                  >
                    Confirm Delete
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </form>
    </SlideUpSheet>
  );
};

const EvidenceLockerView = ({
  workspace,
  activeCase,
  privacyBlur,
  searchQuery,
  onOpenNewEvidence,
  onSelectEvidence,
  onOpenCaseManager,
  showToast,
}) => {
  const [tagFilter, setTagFilter] = useState('All');

  useEffect(() => {
    setTagFilter('All');
  }, [activeCase?.id]);

  const storageMeter = useMemo(() => computeStorageMeter(workspace), [workspace]);
  const items = activeCase?.evidenceItems || [];
  const blurClass = privacyBlur ? 'blur-[5px] select-none' : '';

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (tagFilter !== 'All' && !(item.tags || []).includes(tagFilter)) {
        return false;
      }
      if (q) {
        const hay = [
          item.code,
          item.title,
          item.sourceUrl,
          item.waybackUrl,
          item.archiveTodayUrl,
          item.sha256,
          item.notes,
          ...(item.tags || []),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, tagFilter, searchQuery]);

  const handleCopyHash = (e, hash) => {
    e.stopPropagation();
    if (!hash) return;
    navigator.clipboard?.writeText(hash).catch(() => {});
    showToast('SHA-256 copied');
  };

  if (!activeCase) {
    return (
      <div className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/30 p-8 text-center space-y-3">
        <FileText className="w-8 h-8 text-zinc-600 mx-auto" />
        <h2 className="text-sm font-semibold text-zinc-200">No Active Case</h2>
        <p className="text-xs text-zinc-400 max-w-xs mx-auto">
          Select or create an investigation case to log archived evidence.
        </p>
        <button
          type="button"
          onClick={onOpenCaseManager}
          className="min-h-[44px] px-4 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold"
        >
          Open Case Manager
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3.5">
      {/* Header Row */}
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-base font-semibold tracking-tight text-zinc-100">
              Evidence Locker
            </h1>
            <span className="px-2 py-0.5 rounded-md bg-zinc-900 border border-zinc-800 text-[11px] font-mono text-zinc-400">
              {filteredItems.length}
              {filteredItems.length !== items.length ? `/${items.length}` : ''}
            </span>
          </div>
          {privacyBlur && (
            <div className="inline-flex items-center gap-1 text-[10px] font-mono text-amber-400 mt-0.5">
              <Lock className="w-3 h-3" />
              PRIVACY BLUR ACTIVE
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onOpenNewEvidence}
          className="min-h-[44px] px-3.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold hover:bg-emerald-500/30 active:scale-95 transition flex items-center gap-1.5 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Evidence</span>
        </button>
      </div>

      {/* Live localStorage Usage Meter */}
      <div className="rounded-2xl bg-slate-950/75 border border-zinc-800/90 p-3 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-mono text-zinc-300">
            <HardDrive className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>localStorage Quota</span>
          </div>
          <span className="text-[11px] font-mono text-zinc-400">
            {storageMeter.totalKb} KB / {storageMeter.quotaMb} MB ({storageMeter.percent}%)
          </span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-zinc-900 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              storageMeter.percent > 80
                ? 'bg-red-500'
                : storageMeter.percent > 55
                ? 'bg-amber-400'
                : 'bg-emerald-500'
            }`}
            style={{ width: `${Math.max(storageMeter.percent, 1.5)}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500">
          <span>Workspace: {storageMeter.workspaceKb} KB</span>
          <span>URL thumbnails only (no base64)</span>
        </div>
      </div>

      {/* Tag Filter Chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar bg-slate-950/60 border border-zinc-800/80 rounded-2xl p-2">
        {['All', ...EVIDENCE_TAGS].map((tag) => {
          const active = tagFilter === tag;
          return (
            <button
              key={tag}
              type="button"
              onClick={() => setTagFilter(tag)}
              className={`min-h-[34px] px-3 rounded-xl text-xs font-medium shrink-0 border transition ${
                active
                  ? 'bg-zinc-100 text-zinc-950 border-zinc-100 font-semibold'
                  : 'bg-zinc-900/90 text-zinc-400 border-zinc-800 hover:text-zinc-200'
              }`}
            >
              {tag}
            </button>
          );
        })}
      </div>

      {/* Stacked Evidence Cards */}
      {filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/30 p-8 text-center space-y-3">
          <Archive className="w-7 h-7 text-zinc-600 mx-auto" />
          <p className="text-sm font-medium text-zinc-300">
            {tagFilter !== 'All' || searchQuery.trim()
              ? 'No evidence matches current filter'
              : 'Evidence Locker is empty'}
          </p>
          {tagFilter !== 'All' ? (
            <button
              type="button"
              onClick={() => setTagFilter('All')}
              className="min-h-[44px] px-4 rounded-xl bg-zinc-900 border border-zinc-700 text-xs text-zinc-200"
            >
              Clear Tag Filter
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenNewEvidence}
              className="min-h-[44px] px-4 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold"
            >
              + Log First Artifact
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              role="button"
              tabIndex={0}
              onClick={() => onSelectEvidence(item)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectEvidence(item);
                }
              }}
              className="w-full text-left rounded-2xl bg-zinc-900/75 hover:bg-zinc-900 border border-zinc-800/90 hover:border-zinc-700 p-3.5 transition active:scale-[0.99] space-y-3 cursor-pointer"
            >
              {/* Card Header: Code + Captured At */}
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono text-emerald-400 font-semibold">
                  {item.code}
                </span>
                <span className="text-[11px] font-mono text-zinc-500">
                  {formatTacticalTimestamp(item.capturedAt)}
                </span>
              </div>

              {/* Title + Optional Thumbnail */}
              <div className="flex items-start gap-3">
                <div className="flex-1 min-w-0 space-y-1.5">
                  <h3 className={`text-sm font-semibold text-zinc-100 leading-snug ${blurClass}`}>
                    {item.title}
                  </h3>
                  {item.notes?.trim() && (
                    <p className={`text-xs text-zinc-400 leading-relaxed line-clamp-2 ${blurClass}`}>
                      {item.notes}
                    </p>
                  )}
                </div>

                {isSafeExternalUrl(item.imageUrl) && (
                  <img
                    src={item.imageUrl}
                    alt=""
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                    className={`w-16 h-16 rounded-xl object-cover border border-zinc-800 shrink-0 ${
                      privacyBlur ? 'blur-[8px]' : ''
                    }`}
                  />
                )}
              </div>

              {/* Tags */}
              {item.tags?.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {item.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded-md bg-zinc-950 border border-zinc-800 text-[10px] font-mono text-zinc-300"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Source & Archive Mirror Quick Links */}
              {(isSafeExternalUrl(item.sourceUrl) ||
                isSafeExternalUrl(item.waybackUrl) ||
                isSafeExternalUrl(item.archiveTodayUrl)) && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {isSafeExternalUrl(item.sourceUrl) && (
                    <a
                      href={item.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="min-h-[34px] px-2.5 rounded-lg bg-zinc-950 border border-zinc-800 hover:border-emerald-500/40 text-[11px] font-mono text-zinc-200 inline-flex items-center gap-1"
                    >
                      <span>Source</span>
                      <ExternalLink className="w-3 h-3 text-emerald-400" />
                    </a>
                  )}
                  {isSafeExternalUrl(item.waybackUrl) && (
                    <a
                      href={item.waybackUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="min-h-[34px] px-2.5 rounded-lg bg-zinc-950 border border-zinc-800 hover:border-amber-500/40 text-[11px] font-mono text-zinc-200 inline-flex items-center gap-1"
                    >
                      <span>Wayback</span>
                      <ExternalLink className="w-3 h-3 text-amber-400" />
                    </a>
                  )}
                  {isSafeExternalUrl(item.archiveTodayUrl) && (
                    <a
                      href={item.archiveTodayUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="min-h-[34px] px-2.5 rounded-lg bg-zinc-950 border border-zinc-800 hover:border-sky-500/40 text-[11px] font-mono text-zinc-200 inline-flex items-center gap-1"
                    >
                      <span>archive.today</span>
                      <ExternalLink className="w-3 h-3 text-sky-400" />
                    </a>
                  )}
                </div>
              )}

              {/* SHA-256 Digest Footer */}
              {item.sha256 && (
                <div className="pt-2 border-t border-zinc-800/70 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <Hash className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <code className="text-[10px] font-mono text-zinc-400 truncate">
                      {item.sha256}
                    </code>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => handleCopyHash(e, item.sha256)}
                    aria-label="Copy SHA-256 hash"
                    className="min-h-[32px] px-2 rounded-lg bg-zinc-950 border border-zinc-800 text-[10px] font-mono text-zinc-300 hover:text-white inline-flex items-center gap-1 shrink-0"
                  >
                    <Copy className="w-3 h-3" />
                    Copy
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ============================================================================
// PHASE 4: LIVE PIVOT & DORK WORKBENCH (DORKS TAB)
// ============================================================================

const AccordionSection = ({
  title,
  badge,
  icon: Icon,
  isOpen,
  onToggle,
  accentClass = 'text-emerald-400',
  children,
}) => (
  <div className="rounded-2xl bg-zinc-900/75 border border-zinc-800/90 overflow-hidden">
    <button
      type="button"
      onClick={onToggle}
      className="w-full min-h-[48px] px-3.5 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-zinc-900 transition"
    >
      <div className="flex items-center gap-2 min-w-0">
        <Icon className={`w-4 h-4 shrink-0 ${accentClass}`} />
        <span className="text-xs font-semibold tracking-tight text-zinc-100 truncate">
          {title}
        </span>
        {badge && (
          <span className="px-1.5 py-0.5 rounded bg-zinc-950 border border-zinc-800 text-[10px] font-mono text-zinc-400 shrink-0">
            {badge}
          </span>
        )}
      </div>
      {isOpen ? (
        <ChevronDown className="w-4 h-4 text-zinc-400 shrink-0" />
      ) : (
        <ChevronRight className="w-4 h-4 text-zinc-500 shrink-0" />
      )}
    </button>
    {isOpen && (
      <div className="px-3.5 pb-3.5 pt-2 border-t border-zinc-800/80 space-y-2.5">
        {children}
      </div>
    )}
  </div>
);

const DorkWorkbenchView = ({
  activeCase,
  privacyBlur,
  onSaveQueryToCase,
  onOpenCaseManager,
  showToast,
}) => {
  const [selectorType, setSelectorType] = useState('Username');
  const [selectorInput, setSelectorInput] = useState('');
  const [customDork, setCustomDork] = useState('');
  const [gravatarEmailOverride, setGravatarEmailOverride] = useState('');
  const [showGravatarAvatar, setShowGravatarAvatar] = useState(false);
  const [gravatarImgError, setGravatarImgError] = useState(false);

  const [openSections, setOpenSections] = useState({
    google: true,
    builder: true,
    socmint: false,
    archives: false,
    infra: false,
  });

  const customInputRef = useRef(null);
  const blurClass = privacyBlur ? 'blur-[5px] select-none' : '';
  const entities = activeCase?.entities || [];

  const toggleSection = (key) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Seed selector smoothly when tapping an entity from the active case
  const handleQuickFillEntity = (ent) => {
    const cleaned = refangIndicator(ent.primaryIdentifier);
    const mappedType =
      ent.type === 'Handle/Alias'
        ? 'Username'
        : ent.type === 'Email'
        ? 'Email'
        : ent.type === 'Person'
        ? 'Name'
        : ent.type === 'Phone'
        ? 'Phone'
        : ent.type === 'Domain/IP'
        ? 'Domain'
        : 'Keyword';
    setSelectorType(mappedType);
    setSelectorInput(cleaned);
    if (mappedType === 'Email') {
      setGravatarEmailOverride(cleaned);
      setShowGravatarAvatar(false);
      setGravatarImgError(false);
    }
    showToast(`Loaded ${ent.code}`);
  };

  const rawValue = selectorInput.trim();
  const refangedValue = refangIndicator(rawValue);
  const cleanHandle = refangedValue.replace(/^@+/, '');
  const cleanDomain = refangedValue
    .replace(/^https?:\/\//i, '')
    .split('/')[0]
    .trim();

  // Dynamic query value tailored to selector type
  const effectiveTerm = useMemo(() => {
    if (!refangedValue) return '';
    if (selectorType === 'Username') return cleanHandle;
    if (selectorType === 'Domain') return cleanDomain;
    return refangedValue;
  }, [refangedValue, selectorType, cleanHandle, cleanDomain]);

  // Dynamic Google Dork definitions
  const googleDorks = useMemo(() => {
    const q = effectiveTerm || 'selector';
    const exactQuery = `"${q}"`;
    const docQuery = `"${q}" (filetype:pdf OR filetype:docx OR filetype:xlsx)`;
    const pasteQuery = `site:pastebin.com "${q}"`;

    const siteDorks = GOOGLE_SITE_TARGETS.map((target) => ({
      id: `site-${target.domain}`,
      label: target.label,
      query: `site:${target.domain} "${q}"`,
      url: `https://www.google.com/search?q=${encodeURIComponent(
        `site:${target.domain} "${q}"`
      )}`,
    }));

    return {
      exact: {
        label: 'Exact Match',
        query: exactQuery,
        url: `https://www.google.com/search?q=${encodeURIComponent(exactQuery)}`,
      },
      sites: siteDorks,
      docs: {
        label: 'Document Dork (PDF / DOCX / XLSX)',
        query: docQuery,
        url: `https://www.google.com/search?q=${encodeURIComponent(docQuery)}`,
      },
      paste: {
        label: 'Paste Sites (Pastebin)',
        query: pasteQuery,
        url: `https://www.google.com/search?q=${encodeURIComponent(pasteQuery)}`,
      },
    };
  }, [effectiveTerm]);

  // Live Custom Dork Preview
  const liveCustomQuery = useMemo(() => {
    const trimmedCustom = customDork.trim();
    if (trimmedCustom) return trimmedCustom;
    if (effectiveTerm) return `"${effectiveTerm}"`;
    return '';
  }, [customDork, effectiveTerm]);

  const handleInsertOperator = (snippet) => {
    setCustomDork((prev) => {
      const base = prev.trim()
        ? prev.trimEnd() + ' '
        : effectiveTerm
        ? `"${effectiveTerm}" `
        : '';
      return base + snippet;
    });
    setTimeout(() => customInputRef.current?.focus(), 20);
  };

  // Client-side MD5 / Gravatar target email
  const gravatarEmail = useMemo(() => {
    if (gravatarEmailOverride.trim()) return gravatarEmailOverride.trim().toLowerCase();
    if (selectorType === 'Email' && refangedValue) return refangedValue.toLowerCase();
    if (refangedValue.includes('@') && refangedValue.includes('.')) {
      return refangedValue.toLowerCase();
    }
    return '';
  }, [gravatarEmailOverride, selectorType, refangedValue]);

  const gravatarMd5 = useMemo(
    () => (gravatarEmail ? computeMd5Hex(gravatarEmail) : ''),
    [gravatarEmail]
  );

  const handleCopy = async (text, label = 'Query') => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      showToast(`${label} copied`);
    } catch {
      showToast('Clipboard blocked', 'error');
    }
  };

  const handleSaveCurrentToCase = async (overrideTitle = null, overrideQuery = null, overrideUrl = null) => {
    if (!activeCase) {
      onOpenCaseManager();
      return;
    }
    const queryToSave = (overrideQuery || liveCustomQuery || effectiveTerm).trim();
    if (!queryToSave) {
      showToast('Enter a selector or dork query first', 'warning');
      return;
    }
    const urlToSave =
      overrideUrl || `https://www.google.com/search?q=${encodeURIComponent(queryToSave)}`;
    const titleToSave =
      overrideTitle ||
      `Dork Pivot (${selectorType}): ${queryToSave.slice(0, 56)}${
        queryToSave.length > 56 ? '…' : ''
      }`;

    await onSaveQueryToCase({
      title: titleToSave,
      query: queryToSave,
      sourceUrl: urlToSave,
      selectorType,
      gravatarMd5: gravatarMd5 || '',
    });
  };

  const hasSelector = Boolean(effectiveTerm);

  return (
    <div className="space-y-3.5 pb-4">
      {/* Header + Save to Active Case */}
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-base font-semibold tracking-tight text-zinc-100">
              Pivot & Dork Workbench
            </h1>
            <span className="px-2 py-0.5 rounded-md bg-zinc-900 border border-zinc-800 text-[10px] font-mono text-emerald-400">
              LIVE
            </span>
          </div>
          {privacyBlur && (
            <div className="inline-flex items-center gap-1 text-[10px] font-mono text-amber-400 mt-0.5">
              <Lock className="w-3 h-3" />
              PRIVACY BLUR ACTIVE
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => handleSaveCurrentToCase()}
          disabled={!hasSelector && !customDork.trim()}
          className="min-h-[44px] px-3.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold hover:bg-emerald-500/30 disabled:opacity-40 disabled:pointer-events-none active:scale-95 transition flex items-center gap-1.5 shrink-0"
        >
          <Bookmark className="w-4 h-4" />
          <span>Save to Case</span>
        </button>
      </div>

      {/* Top Selector Input & Type Toggle Card */}
      <div className="rounded-2xl bg-zinc-900/80 border border-zinc-800 p-3 space-y-2.5">
        {/* Type Toggle Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {SELECTOR_TYPES.map((type) => {
            const active = selectorType === type;
            return (
              <button
                key={type}
                type="button"
                onClick={() => setSelectorType(type)}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-medium shrink-0 border transition ${
                  active
                    ? 'bg-emerald-500/20 border-emerald-500/45 text-emerald-300 font-semibold'
                    : 'bg-zinc-950/90 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {type}
              </button>
            );
          })}
        </div>

        {/* Selector Input */}
        <div className="relative flex items-center">
          <Terminal className="w-4 h-4 text-emerald-400 absolute left-3.5 pointer-events-none" />
          <input
            type="text"
            value={selectorInput}
            onChange={(e) => {
              setSelectorInput(e.target.value);
              setShowGravatarAvatar(false);
              setGravatarImgError(false);
            }}
            placeholder={
              selectorType === 'Username'
                ? 'Enter handle (e.g. v3ctor_glass)...'
                : selectorType === 'Email'
                ? 'Enter email (e.g. target@proton.me)...'
                : selectorType === 'Name'
                ? 'Enter full name (e.g. Marcus Lindholm)...'
                : selectorType === 'Phone'
                ? 'Enter phone (e.g. +1-512-555-0192)...'
                : selectorType === 'Domain'
                ? 'Enter domain or IP (e.g. mirror-relay.net)...'
                : 'Enter keyword, phrase, or clue...'
            }
            className={`w-full min-h-[46px] pl-10 pr-10 rounded-xl bg-zinc-950 border border-zinc-800 text-sm font-mono text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500/60 ${blurClass}`}
          />
          {selectorInput && (
            <button
              type="button"
              onClick={() => setSelectorInput('')}
              aria-label="Clear selector"
              className="absolute right-1 min-h-[40px] min-w-[40px] flex items-center justify-center text-zinc-400 hover:text-zinc-100"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* One-Tap Quick-Fill from Active Case Entities */}
        {entities.length > 0 && (
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-0.5">
            <span className="text-[10px] font-mono uppercase text-zinc-500 shrink-0 pr-1">
              Case Seed:
            </span>
            {entities.map((ent) => {
              const color = getEntityTypeColor(ent.type);
              return (
                <button
                  key={ent.id}
                  type="button"
                  onClick={() => handleQuickFillEntity(ent)}
                  className="min-h-[32px] px-2.5 rounded-lg bg-zinc-950 border border-zinc-800 hover:border-zinc-700 text-[11px] font-mono text-zinc-300 shrink-0 flex items-center gap-1.5 active:scale-95 transition"
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${color.dot}`} />
                  <span className={`max-w-[140px] truncate ${blurClass}`}>
                    {ent.primaryIdentifier}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* ==================================================================== */}
      {/* ACCORDION 1: GOOGLE DORKS                                            */}
      {/* ==================================================================== */}
      <AccordionSection
        title="Google Dorks"
        badge="9 pivots"
        icon={Search}
        accentClass="text-emerald-400"
        isOpen={openSections.google}
        onToggle={() => toggleSection('google')}
      >
        {/* Exact Match, Documents, Paste Sites */}
        {[googleDorks.exact, googleDorks.docs, googleDorks.paste].map((dork) => (
          <div
            key={dork.label}
            className="p-2.5 rounded-xl bg-zinc-950 border border-zinc-800/90 flex items-center justify-between gap-2"
          >
            <div className="min-w-0 flex-1">
              <div className="text-[10px] font-mono uppercase text-zinc-500">
                {dork.label}
              </div>
              <div
                className={`text-xs font-mono text-zinc-200 truncate mt-0.5 ${blurClass}`}
              >
                {dork.query}
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => handleCopy(dork.query, dork.label)}
                disabled={!hasSelector}
                aria-label={`Copy ${dork.label}`}
                className="min-h-[40px] min-w-[40px] rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white disabled:opacity-35 flex items-center justify-center"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
              <a
                href={hasSelector ? dork.url : undefined}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => {
                  if (!hasSelector) {
                    e.preventDefault();
                    showToast('Enter a selector above first', 'warning');
                  }
                }}
                className={`min-h-[40px] px-3 rounded-lg border text-xs font-semibold inline-flex items-center gap-1 transition ${
                  hasSelector
                    ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300 hover:bg-emerald-500/25'
                    : 'bg-zinc-900 border-zinc-800 text-zinc-500'
                }`}
              >
                <span>Run</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        ))}

        {/* Site-Specific Social Dorks Grid */}
        <div className="pt-1 space-y-1.5">
          <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">
            Site-Specific Social Dorks
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {googleDorks.sites.map((s) => (
              <a
                key={s.id}
                href={hasSelector ? s.url : undefined}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => {
                  if (!hasSelector) {
                    e.preventDefault();
                    showToast('Enter a selector above first', 'warning');
                  }
                }}
                className={`min-h-[44px] px-3 py-2 rounded-xl border flex items-center justify-between gap-2 transition active:scale-[0.98] ${
                  hasSelector
                    ? 'bg-zinc-950 border-zinc-800 hover:border-emerald-500/40 text-zinc-200'
                    : 'bg-zinc-950/60 border-zinc-800/70 text-zinc-500'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-xs font-medium truncate">{s.label}</div>
                  <div className="text-[10px] font-mono text-zinc-500 truncate">
                    site:{s.label === 'X / Twitter' ? 'x.com' : `${s.label.toLowerCase()}.com`}
                  </div>
                </div>
                <ExternalLink className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              </a>
            ))}
          </div>
        </div>
      </AccordionSection>

      {/* ==================================================================== */}
      {/* ACCORDION 2: INTERACTIVE CUSTOM DORK BUILDER                         */}
      {/* ==================================================================== */}
      <AccordionSection
        title="Custom Dork Builder"
        badge="Operators"
        icon={Terminal}
        accentClass="text-cyan-400"
        isOpen={openSections.builder}
        onToggle={() => toggleSection('builder')}
      >
        {/* Tappable Operator Chips */}
        <div className="flex flex-wrap gap-1.5">
          {DORK_OPERATOR_CHIPS.map((op) => (
            <button
              key={op.label}
              type="button"
              onClick={() => handleInsertOperator(op.snippet)}
              className="min-h-[38px] px-3 rounded-xl bg-zinc-950 border border-cyan-500/35 text-cyan-300 text-xs font-mono hover:bg-cyan-500/15 active:scale-95 transition"
              title={op.hint}
            >
              + {op.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => handleInsertOperator('filetype:pdf')}
            className="min-h-[38px] px-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-300 text-xs font-mono hover:border-zinc-700 active:scale-95 transition"
          >
            + filetype:pdf
          </button>
          <button
            type="button"
            onClick={() => handleInsertOperator('OR')}
            className="min-h-[38px] px-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-300 text-xs font-mono hover:border-zinc-700 active:scale-95 transition"
          >
            + OR
          </button>
        </div>

        {/* Editable Custom Query Field */}
        <textarea
          ref={customInputRef}
          rows={2}
          value={customDork}
          onChange={(e) => setCustomDork(e.target.value)}
          placeholder='Tap operator chips above or compose freely, e.g. site:github.com "v3ctor_glass" -fork'
          className={`w-full p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs font-mono text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-cyan-500/60 ${blurClass}`}
        />

        {/* Live Copyable Query Preview */}
        <div className="rounded-xl bg-slate-950 border border-zinc-800 p-3 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">
              Live Query Preview
            </span>
            {customDork && (
              <button
                type="button"
                onClick={() => setCustomDork('')}
                className="text-[10px] font-mono text-zinc-400 hover:text-zinc-200"
              >
                Clear
              </button>
            )}
          </div>
          <code
            className={`block text-xs font-mono text-emerald-300 break-all leading-relaxed min-h-[20px] ${blurClass}`}
          >
            {liveCustomQuery || 'Enter a selector or tap an operator chip...'}
          </code>

          <div className="grid grid-cols-3 gap-2 pt-1">
            <button
              type="button"
              disabled={!liveCustomQuery}
              onClick={() => handleCopy(liveCustomQuery, 'Custom dork')}
              className="min-h-[42px] rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-200 text-xs font-medium hover:bg-zinc-800 disabled:opacity-35 flex items-center justify-center gap-1.5"
            >
              <Copy className="w-3.5 h-3.5" />
              Copy
            </button>
            <a
              href={
                liveCustomQuery
                  ? `https://www.google.com/search?q=${encodeURIComponent(liveCustomQuery)}`
                  : undefined
              }
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => {
                if (!liveCustomQuery) e.preventDefault();
              }}
              className={`min-h-[42px] rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 ${
                liveCustomQuery
                  ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300 hover:bg-cyan-500/25'
                  : 'bg-zinc-900 border-zinc-800 text-zinc-500 pointer-events-none'
              }`}
            >
              <span>Search</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              disabled={!liveCustomQuery}
              onClick={() =>
                handleSaveCurrentToCase(
                  `Custom Dork: ${liveCustomQuery.slice(0, 48)}`,
                  liveCustomQuery,
                  `https://www.google.com/search?q=${encodeURIComponent(liveCustomQuery)}`
                )
              }
              className="min-h-[42px] rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-semibold hover:bg-emerald-500/25 disabled:opacity-35 flex items-center justify-center gap-1.5"
            >
              <Bookmark className="w-3.5 h-3.5" />
              Log
            </button>
          </div>
        </div>
      </AccordionSection>

      {/* ==================================================================== */}
      {/* ACCORDION 3: SOCMINT & IDENTITY + MD5 / GRAVATAR HELPER              */}
      {/* ==================================================================== */}
      <AccordionSection
        title="SOCMINT & Identity"
        badge="4 tools"
        icon={Fingerprint}
        accentClass="text-violet-400"
        isOpen={openSections.socmint}
        onToggle={() => toggleSection('socmint')}
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <a
            href="https://whatsmyname.app/"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              if (cleanHandle) {
                navigator.clipboard?.writeText(cleanHandle).catch(() => {});
                showToast('Copied handle for WhatsMyName');
              }
            }}
            className="min-h-[50px] p-3 rounded-xl bg-zinc-950 border border-zinc-800 hover:border-violet-500/40 flex items-center justify-between gap-2 transition"
          >
            <div className="min-w-0">
              <div className="text-xs font-semibold text-zinc-100">WhatsMyName</div>
              <div className="text-[10px] font-mono text-zinc-500 truncate">
                Username enum (auto-copies)
              </div>
            </div>
            <ExternalLink className="w-3.5 h-3.5 text-violet-400 shrink-0" />
          </a>

          <a
            href={
              hasSelector
                ? `https://epieos.com/?q=${encodeURIComponent(refangedValue)}&t=${
                    selectorType === 'Phone' ? 'phone' : 'email'
                  }`
                : 'https://epieos.com/'
            }
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[50px] p-3 rounded-xl bg-zinc-950 border border-zinc-800 hover:border-violet-500/40 flex items-center justify-between gap-2 transition"
          >
            <div className="min-w-0">
              <div className="text-xs font-semibold text-zinc-100">Epieos</div>
              <div className="text-[10px] font-mono text-zinc-500 truncate">
                Email / Phone holehe pivot
              </div>
            </div>
            <ExternalLink className="w-3.5 h-3.5 text-violet-400 shrink-0" />
          </a>

          <a
            href={
              selectorType === 'Email' && hasSelector
                ? `https://haveibeenpwned.com/account/${encodeURIComponent(refangedValue)}`
                : 'https://haveibeenpwned.com/'
            }
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[50px] p-3 rounded-xl bg-zinc-950 border border-zinc-800 hover:border-violet-500/40 flex items-center justify-between gap-2 transition"
          >
            <div className="min-w-0">
              <div className="text-xs font-semibold text-zinc-100">Have I Been Pwned</div>
              <div className="text-[10px] font-mono text-zinc-500 truncate">
                Breach exposure check
              </div>
            </div>
            <ExternalLink className="w-3.5 h-3.5 text-violet-400 shrink-0" />
          </a>
        </div>

        {/* Client-Side MD5 / Gravatar Email Hash Helper */}
        <div className="rounded-xl bg-zinc-950 border border-violet-500/30 p-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Hash className="w-3.5 h-3.5 text-violet-400" />
              <span className="text-[11px] font-mono uppercase tracking-wider text-violet-300 font-semibold">
                Client-Side MD5 / Gravatar Helper
              </span>
            </div>
            <span className="text-[10px] font-mono text-zinc-500">Offline MD5</span>
          </div>

          <input
            type="email"
            value={gravatarEmailOverride}
            onChange={(e) => {
              setGravatarEmailOverride(e.target.value);
              setShowGravatarAvatar(false);
              setGravatarImgError(false);
            }}
            placeholder={
              gravatarEmail
                ? `Using selector: ${gravatarEmail}`
                : 'Type email to compute MD5 & Gravatar hash...'
            }
            className={`w-full min-h-[42px] px-3 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-mono text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-violet-500/60 ${blurClass}`}
          />

          {gravatarMd5 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-zinc-900 border border-zinc-800">
                <div className="min-w-0">
                  <div className="text-[10px] font-mono text-zinc-500">
                    MD5 ({gravatarEmail})
                  </div>
                  <code className={`text-xs font-mono text-violet-300 break-all ${blurClass}`}>
                    {gravatarMd5}
                  </code>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(gravatarMd5, 'MD5 hash')}
                  aria-label="Copy MD5 hash"
                  className="min-h-[38px] min-w-[38px] rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-300 hover:text-white flex items-center justify-center shrink-0"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <a
                  href={`https://www.gravatar.com/${gravatarMd5}.json`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[36px] px-2.5 rounded-lg bg-zinc-900 border border-zinc-800 text-[11px] font-mono text-zinc-200 hover:border-violet-500/40 inline-flex items-center gap-1"
                >
                  <span>Gravatar JSON</span>
                  <ExternalLink className="w-3 h-3 text-violet-400" />
                </a>
                <a
                  href={`https://www.gravatar.com/avatar/${gravatarMd5}?d=404&s=256`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[36px] px-2.5 rounded-lg bg-zinc-900 border border-zinc-800 text-[11px] font-mono text-zinc-200 hover:border-violet-500/40 inline-flex items-center gap-1"
                >
                  <span>Avatar URL</span>
                  <ExternalLink className="w-3 h-3 text-violet-400" />
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setGravatarImgError(false);
                    setShowGravatarAvatar((v) => !v);
                  }}
                  className="min-h-[36px] px-2.5 rounded-lg bg-violet-500/15 border border-violet-500/35 text-[11px] font-mono text-violet-300"
                >
                  {showGravatarAvatar ? 'Hide Preview' : 'Preview Avatar'}
                </button>
              </div>

              {showGravatarAvatar && (
                <div className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center gap-3">
                  {gravatarImgError ? (
                    <span className="text-xs font-mono text-zinc-400">
                      No public Gravatar found (404).
                    </span>
                  ) : (
                    <>
                      <img
                        src={`https://www.gravatar.com/avatar/${gravatarMd5}?d=404&s=160`}
                        alt="Gravatar preview"
                        onError={() => setGravatarImgError(true)}
                        className={`w-12 h-12 rounded-lg border border-zinc-700 object-cover ${
                          privacyBlur ? 'blur-[8px]' : ''
                        }`}
                      />
                      <span className="text-xs font-mono text-emerald-300">
                        Public Gravatar avatar matched
                      </span>
                    </>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </AccordionSection>

      {/* ==================================================================== */}
      {/* ACCORDION 4: ARCHIVES & VISUALS                                      */}
      {/* ==================================================================== */}
      <AccordionSection
        title="Archives & Visuals"
        badge="4 tools"
        icon={Archive}
        accentClass="text-amber-400"
        isOpen={openSections.archives}
        onToggle={() => toggleSection('archives')}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <a
            href={
              hasSelector
                ? `https://web.archive.org/web/*/${encodeURIComponent(
                    selectorType === 'Username' ? `*${cleanHandle}*` : refangedValue
                  )}`
                : 'https://web.archive.org/'
            }
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[50px] p-3 rounded-xl bg-zinc-950 border border-zinc-800 hover:border-amber-500/40 flex items-center justify-between gap-2 transition"
          >
            <div className="min-w-0">
              <div className="text-xs font-semibold text-zinc-100">Wayback Machine</div>
              <div className="text-[10px] font-mono text-zinc-500 truncate">
                Historical snapshots & CDX
              </div>
            </div>
            <ExternalLink className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          </a>

          <a
            href={
              hasSelector
                ? `https://archive.today/${encodeURIComponent(refangedValue)}`
                : 'https://archive.today/'
            }
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[50px] p-3 rounded-xl bg-zinc-950 border border-zinc-800 hover:border-amber-500/40 flex items-center justify-between gap-2 transition"
          >
            <div className="min-w-0">
              <div className="text-xs font-semibold text-zinc-100">archive.today</div>
              <div className="text-[10px] font-mono text-zinc-500 truncate">
                Mirror lookup & capture
              </div>
            </div>
            <ExternalLink className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          </a>

          <a
            href={
              hasSelector
                ? `https://yandex.com/images/search?text=${encodeURIComponent(effectiveTerm)}`
                : 'https://yandex.com/images/'
            }
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[50px] p-3 rounded-xl bg-zinc-950 border border-zinc-800 hover:border-amber-500/40 flex items-center justify-between gap-2 transition"
          >
            <div className="min-w-0">
              <div className="text-xs font-semibold text-zinc-100">Yandex Images</div>
              <div className="text-[10px] font-mono text-zinc-500 truncate">
                Visual & reverse image search
              </div>
            </div>
            <ExternalLink className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          </a>

          <a
            href={
              isSafeExternalUrl(refangedValue)
                ? `https://tineye.com/search?url=${encodeURIComponent(refangedValue)}`
                : 'https://tineye.com/'
            }
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[50px] p-3 rounded-xl bg-zinc-950 border border-zinc-800 hover:border-amber-500/40 flex items-center justify-between gap-2 transition"
          >
            <div className="min-w-0">
              <div className="text-xs font-semibold text-zinc-100">TinEye</div>
              <div className="text-[10px] font-mono text-zinc-500 truncate">
                Exact image origin match
              </div>
            </div>
            <ExternalLink className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          </a>
        </div>
      </AccordionSection>

      {/* ==================================================================== */}
      {/* ACCORDION 5: INFRASTRUCTURE                                          */}
      {/* ==================================================================== */}
      <AccordionSection
        title="Infrastructure"
        badge="3 tools"
        icon={Server}
        accentClass="text-rose-400"
        isOpen={openSections.infra}
        onToggle={() => toggleSection('infra')}
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <a
            href={
              cleanDomain
                ? `https://crt.sh/?q=${encodeURIComponent(cleanDomain)}`
                : 'https://crt.sh/'
            }
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[50px] p-3 rounded-xl bg-zinc-950 border border-zinc-800 hover:border-rose-500/40 flex items-center justify-between gap-2 transition"
          >
            <div className="min-w-0">
              <div className="text-xs font-semibold text-zinc-100">crt.sh</div>
              <div className="text-[10px] font-mono text-zinc-500 truncate">
                CT logs & subdomains
              </div>
            </div>
            <ExternalLink className="w-3.5 h-3.5 text-rose-400 shrink-0" />
          </a>

          <a
            href={
              cleanDomain
                ? `https://www.shodan.io/search?query=${encodeURIComponent(cleanDomain)}`
                : 'https://www.shodan.io/'
            }
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[50px] p-3 rounded-xl bg-zinc-950 border border-zinc-800 hover:border-rose-500/40 flex items-center justify-between gap-2 transition"
          >
            <div className="min-w-0">
              <div className="text-xs font-semibold text-zinc-100">Shodan</div>
              <div className="text-[10px] font-mono text-zinc-500 truncate">
                Exposed ports & SSL certs
              </div>
            </div>
            <ExternalLink className="w-3.5 h-3.5 text-rose-400 shrink-0" />
          </a>

          <a
            href={
              cleanDomain
                ? `https://who.is/whois/${encodeURIComponent(cleanDomain)}`
                : 'https://who.is/'
            }
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[50px] p-3 rounded-xl bg-zinc-950 border border-zinc-800 hover:border-rose-500/40 flex items-center justify-between gap-2 transition"
          >
            <div className="min-w-0">
              <div className="text-xs font-semibold text-zinc-100">Whois</div>
              <div className="text-[10px] font-mono text-zinc-500 truncate">
                Registrar & DNS records
              </div>
            </div>
            <ExternalLink className="w-3.5 h-3.5 text-rose-400 shrink-0" />
          </a>
        </div>
      </AccordionSection>
    </div>
  );
};

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================

function WorkspaceApp() {
  const [workspace, setWorkspace] = useState(loadWorkspaceFromStorage);
  const [activeTab, setActiveTab] = useState('vault');
  const [privacyBlur, setPrivacyBlur] = useState(false);

  // Search & Vault Filters
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [platformFilter, setPlatformFilter] = useState('All');
  const [confidenceFilter, setConfidenceFilter] = useState('All');

  // Slide-up Sheets
  const [caseSheetOpen, setCaseSheetOpen] = useState(false);
  const [opsecSheetOpen, setOpsecSheetOpen] = useState(false);
  const [entitySheetState, setEntitySheetState] = useState({
    isOpen: false,
    isNew: false,
    entity: null,
  });
  const [linkSheetState, setLinkSheetState] = useState({
    isOpen: false,
    isNew: false,
    link: null,
  });
  const [timelineSheetState, setTimelineSheetState] = useState({
    isOpen: false,
    isNew: false,
    eventItem: null,
  });
  const [evidenceSheetState, setEvidenceSheetState] = useState({
    isOpen: false,
    isNew: false,
    item: null,
  });

  // Non-intrusive Toast Notification
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = (message, tone = 'success') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, tone });
    toastTimerRef.current = setTimeout(() => setToast(null), 2600);
  };

  // Persist workspace to localStorage on every update
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(workspace));
    } catch (err) {
      console.error('Failed to persist workspace:', err);
    }
  }, [workspace]);

  // Lock app-level browser/Safari zoom (pinch, double-tap, ctrl+wheel)
  // while keeping internal Graph canvas pinch-to-zoom intact
  useEffect(() => {
    if (typeof document === 'undefined') return;

    let viewportMeta = document.querySelector('meta[name="viewport"]');
    if (!viewportMeta) {
      viewportMeta = document.createElement('meta');
      viewportMeta.setAttribute('name', 'viewport');
      document.head.appendChild(viewportMeta);
    }
    viewportMeta.setAttribute(
      'content',
      'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover'
    );

    const isInsideGraphCanvas = (target) =>
      Boolean(target && typeof target.closest === 'function' && target.closest('[data-graph-canvas="true"]'));

    const preventSafariGesture = (e) => {
      e.preventDefault();
    };

    const preventMultiTouchZoom = (e) => {
      if (e.touches && e.touches.length > 1 && !isInsideGraphCanvas(e.target)) {
        e.preventDefault();
      }
    };

    const preventTrackpadPinch = (e) => {
      if (e.ctrlKey && !isInsideGraphCanvas(e.target)) {
        e.preventDefault();
      }
    };

    document.addEventListener('gesturestart', preventSafariGesture, { passive: false });
    document.addEventListener('gesturechange', preventSafariGesture, { passive: false });
    document.addEventListener('gestureend', preventSafariGesture, { passive: false });
    document.addEventListener('touchmove', preventMultiTouchZoom, { passive: false });
    window.addEventListener('wheel', preventTrackpadPinch, { passive: false });

    return () => {
      document.removeEventListener('gesturestart', preventSafariGesture);
      document.removeEventListener('gesturechange', preventSafariGesture);
      document.removeEventListener('gestureend', preventSafariGesture);
      document.removeEventListener('touchmove', preventMultiTouchZoom);
      window.removeEventListener('wheel', preventTrackpadPinch);
    };
  }, []);

  // Active Case resolution
  const activeCase = useMemo(() => {
    if (!workspace.cases.length) return null;
    return (
      workspace.cases.find((c) => c.id === workspace.activeCaseId) ||
      workspace.cases.find((c) => !c.archived) ||
      workspace.cases[0]
    );
  }, [workspace]);

  // Filtered Entities for Vault
  const filteredEntities = useMemo(() => {
    if (!activeCase) return [];
    const q = searchQuery.trim().toLowerCase();

    return activeCase.entities.filter((ent) => {
      if (typeFilter !== 'All' && ent.type !== typeFilter) return false;
      if (platformFilter !== 'All' && ent.platform !== platformFilter) return false;
      if (confidenceFilter !== 'All' && ent.confidence !== confidenceFilter) return false;

      if (q) {
        const haystack = [
          ent.code,
          ent.primaryIdentifier,
          ent.type,
          ent.platform,
          ent.confidence,
          ent.notes || '',
          ...(ent.aliases || []),
          ...(ent.attributes || []).flatMap((a) => [a.key, a.value]),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }, [activeCase, typeFilter, platformFilter, confidenceFilter, searchQuery]);

  const hasActiveFilters =
    typeFilter !== 'All' ||
    platformFilter !== 'All' ||
    confidenceFilter !== 'All' ||
    searchQuery.trim() !== '';

  const resetFilters = () => {
    setTypeFilter('All');
    setPlatformFilter('All');
    setConfidenceFilter('All');
    setSearchQuery('');
  };

  // --------------------------------------------------------------------------
  // CASE CRUD HANDLERS
  // --------------------------------------------------------------------------

  const handleSelectCase = (caseId) => {
    setWorkspace((prev) => ({ ...prev, activeCaseId: caseId }));
    resetFilters();
    setCaseSheetOpen(false);
  };

  const handleCreateCase = (name) => {
    const now = new Date().toISOString();
    const newCase = {
      id: generateId('case'),
      code: generateNextCode(workspace.cases, 'CASE'),
      name,
      status: 'Active',
      archived: false,
      objective: '',
      scratchpad: '',
      createdAt: now,
      updatedAt: now,
      entities: [],
      links: [],
      nodePositions: {},
      timelineEvents: [],
      evidenceItems: [],
    };
    setWorkspace((prev) => ({
      ...prev,
      activeCaseId: newCase.id,
      cases: [newCase, ...prev.cases],
    }));
    resetFilters();
    showToast(`Created ${newCase.code}`);
  };

  const handleUpdateCase = (caseId, patch) => {
    setWorkspace((prev) => ({
      ...prev,
      cases: prev.cases.map((c) =>
        c.id === caseId ? { ...c, ...patch, updatedAt: new Date().toISOString() } : c
      ),
    }));
  };

  const handleDeleteCase = (caseId) => {
    setWorkspace((prev) => {
      const remaining = prev.cases.filter((c) => c.id !== caseId);
      const nextActive =
        prev.activeCaseId === caseId ? remaining[0]?.id || null : prev.activeCaseId;
      return {
        ...prev,
        activeCaseId: nextActive,
        cases: remaining,
      };
    });
    showToast('Case deleted');
  };

  // --------------------------------------------------------------------------
  // ENTITY CRUD HANDLERS
  // --------------------------------------------------------------------------

  const handleOpenNewEntity = () => {
    if (!activeCase) {
      setCaseSheetOpen(true);
      return;
    }
    const now = new Date().toISOString();
    setEntitySheetState({
      isOpen: true,
      isNew: true,
      entity: {
        id: generateId('ent'),
        code: generateNextCode(activeCase.entities, 'ENT'),
        type: 'Handle/Alias',
        primaryIdentifier: '',
        platform: 'X',
        confidence: 'Unverified',
        aliases: [],
        attributes: [],
        pivots: {},
        notes: '',
        createdAt: now,
        updatedAt: now,
      },
    });
  };

  const handleOpenEntityDetail = (entity) => {
    setEntitySheetState({
      isOpen: true,
      isNew: false,
      entity,
    });
  };

  const handleSaveEntity = (savedEntity) => {
    if (!activeCase) return;
    const wasNew = entitySheetState.isNew;
    setWorkspace((prev) => ({
      ...prev,
      cases: prev.cases.map((c) => {
        if (c.id !== activeCase.id) return c;
        const exists = c.entities.some((e) => e.id === savedEntity.id);
        const nextEntities = exists
          ? c.entities.map((e) => (e.id === savedEntity.id ? savedEntity : e))
          : [savedEntity, ...c.entities];

        // Assign a non-overlapping default graph coordinate for newly added entities
        const nextNodePositions = { ...(c.nodePositions || {}) };
        if (!exists && !nextNodePositions[savedEntity.id]) {
          const angle = (nextEntities.length * 1.15) % (Math.PI * 2);
          const radius = nextEntities.length === 1 ? 0 : 140 + (nextEntities.length % 3) * 45;
          nextNodePositions[savedEntity.id] = {
            x: Math.round(Math.cos(angle) * radius),
            y: Math.round(Math.sin(angle) * radius),
          };
        }

        return {
          ...c,
          entities: nextEntities,
          nodePositions: nextNodePositions,
          updatedAt: new Date().toISOString(),
        };
      }),
    }));
    setEntitySheetState({ isOpen: false, isNew: false, entity: null });
    showToast(wasNew ? `Added ${savedEntity.code}` : `Saved ${savedEntity.code}`);
  };

  const handleDeleteEntity = (entityId) => {
    if (!activeCase) return;
    setWorkspace((prev) => ({
      ...prev,
      cases: prev.cases.map((c) => {
        if (c.id !== activeCase.id) return c;
        const nextPositions = { ...(c.nodePositions || {}) };
        delete nextPositions[entityId];
        return {
          ...c,
          entities: c.entities.filter((e) => e.id !== entityId),
          links: (c.links || []).filter(
            (l) => l.sourceId !== entityId && l.targetId !== entityId
          ),
          timelineEvents: (c.timelineEvents || []).map((ev) => ({
            ...ev,
            entityIds: (ev.entityIds || []).filter((id) => id !== entityId),
          })),
          nodePositions: nextPositions,
          updatedAt: new Date().toISOString(),
        };
      }),
    }));
    setEntitySheetState({ isOpen: false, isNew: false, entity: null });
    showToast('Entity removed');
  };

  // --------------------------------------------------------------------------
  // GRAPH LINK & NODE POSITION HANDLERS
  // --------------------------------------------------------------------------

  const handleRequestNewLink = (sourceId, targetId) => {
    const now = new Date().toISOString();
    setLinkSheetState({
      isOpen: true,
      isNew: true,
      link: {
        id: generateId('lnk'),
        sourceId,
        targetId,
        label: '',
        confidence: 'Probable',
        notes: '',
        createdAt: now,
        updatedAt: now,
      },
    });
  };

  const handleOpenLinkDetail = (link) => {
    setLinkSheetState({
      isOpen: true,
      isNew: false,
      link,
    });
  };

  const handleSaveLink = (savedLink) => {
    if (!activeCase) return;
    setWorkspace((prev) => ({
      ...prev,
      cases: prev.cases.map((c) => {
        if (c.id !== activeCase.id) return c;
        const currentLinks = c.links || [];
        const exists = currentLinks.some((l) => l.id === savedLink.id);
        const nextLinks = exists
          ? currentLinks.map((l) => (l.id === savedLink.id ? savedLink : l))
          : [...currentLinks, savedLink];
        return {
          ...c,
          links: nextLinks,
          updatedAt: new Date().toISOString(),
        };
      }),
    }));
    setLinkSheetState({ isOpen: false, isNew: false, link: null });
    showToast(linkSheetState.isNew ? 'Connection added' : 'Connection updated');
  };

  const handleDeleteLink = (linkId) => {
    if (!activeCase) return;
    setWorkspace((prev) => ({
      ...prev,
      cases: prev.cases.map((c) =>
        c.id === activeCase.id
          ? {
              ...c,
              links: (c.links || []).filter((l) => l.id !== linkId),
              updatedAt: new Date().toISOString(),
            }
          : c
      ),
    }));
    setLinkSheetState({ isOpen: false, isNew: false, link: null });
    showToast('Connection deleted');
  };

  const handleUpdateNodePositions = (nextPositions) => {
    if (!activeCase) return;
    setWorkspace((prev) => ({
      ...prev,
      cases: prev.cases.map((c) =>
        c.id === activeCase.id
          ? {
              ...c,
              nodePositions: { ...(c.nodePositions || {}), ...nextPositions },
              updatedAt: new Date().toISOString(),
            }
          : c
      ),
    }));
  };

  // --------------------------------------------------------------------------
  // TIMELINE EVENT CRUD HANDLERS
  // --------------------------------------------------------------------------

  const handleOpenNewTimelineEvent = () => {
    if (!activeCase) {
      setCaseSheetOpen(true);
      return;
    }
    const now = new Date().toISOString();
    setTimelineSheetState({
      isOpen: true,
      isNew: true,
      eventItem: {
        id: generateId('evt'),
        code: generateNextCode(activeCase.timelineEvents || [], 'EVT'),
        type: 'Post/Comment',
        title: '',
        timestamp: now.slice(0, 16),
        precision: 'Exact',
        entityIds: [],
        notes: '',
        createdAt: now,
        updatedAt: now,
      },
    });
  };

  const handleOpenTimelineEventDetail = (eventItem) => {
    setTimelineSheetState({
      isOpen: true,
      isNew: false,
      eventItem,
    });
  };

  const handleSaveTimelineEvent = (savedEvent) => {
    if (!activeCase) return;
    const wasNew = timelineSheetState.isNew;
    setWorkspace((prev) => ({
      ...prev,
      cases: prev.cases.map((c) => {
        if (c.id !== activeCase.id) return c;
        const current = c.timelineEvents || [];
        const exists = current.some((ev) => ev.id === savedEvent.id);
        const nextEvents = exists
          ? current.map((ev) => (ev.id === savedEvent.id ? savedEvent : ev))
          : [savedEvent, ...current];
        return {
          ...c,
          timelineEvents: nextEvents,
          updatedAt: new Date().toISOString(),
        };
      }),
    }));
    setTimelineSheetState({ isOpen: false, isNew: false, eventItem: null });
    showToast(wasNew ? `Logged ${savedEvent.code}` : `Saved ${savedEvent.code}`);
  };

  const handleDeleteTimelineEvent = (eventId) => {
    if (!activeCase) return;
    setWorkspace((prev) => ({
      ...prev,
      cases: prev.cases.map((c) =>
        c.id === activeCase.id
          ? {
              ...c,
              timelineEvents: (c.timelineEvents || []).filter((ev) => ev.id !== eventId),
              updatedAt: new Date().toISOString(),
            }
          : c
      ),
    }));
    setTimelineSheetState({ isOpen: false, isNew: false, eventItem: null });
    showToast('Timeline event deleted');
  };

  // --------------------------------------------------------------------------
  // EVIDENCE LOCKER CRUD HANDLERS
  // --------------------------------------------------------------------------

  const handleOpenNewEvidence = () => {
    if (!activeCase) {
      setCaseSheetOpen(true);
      return;
    }
    const now = new Date().toISOString();
    setEvidenceSheetState({
      isOpen: true,
      isNew: true,
      item: {
        id: generateId('evd'),
        code: generateNextCode(activeCase.evidenceItems || [], 'EVD'),
        title: '',
        sourceUrl: '',
        waybackUrl: '',
        archiveTodayUrl: '',
        capturedAt: now.slice(0, 16),
        tags: [],
        imageUrl: '',
        hashInput: '',
        sha256: '',
        notes: '',
        createdAt: now,
        updatedAt: now,
      },
    });
  };

  const handleOpenEvidenceDetail = (item) => {
    setEvidenceSheetState({
      isOpen: true,
      isNew: false,
      item,
    });
  };

  const handleSaveEvidence = (savedItem) => {
    if (!activeCase) return;
    const wasNew = evidenceSheetState.isNew;
    setWorkspace((prev) => ({
      ...prev,
      cases: prev.cases.map((c) => {
        if (c.id !== activeCase.id) return c;
        const current = c.evidenceItems || [];
        const exists = current.some((i) => i.id === savedItem.id);
        const nextItems = exists
          ? current.map((i) => (i.id === savedItem.id ? savedItem : i))
          : [savedItem, ...current];
        return {
          ...c,
          evidenceItems: nextItems,
          updatedAt: new Date().toISOString(),
        };
      }),
    }));
    setEvidenceSheetState({ isOpen: false, isNew: false, item: null });
    showToast(wasNew ? `Logged ${savedItem.code}` : `Saved ${savedItem.code}`);
  };

  const handleDeleteEvidence = (itemId) => {
    if (!activeCase) return;
    setWorkspace((prev) => ({
      ...prev,
      cases: prev.cases.map((c) =>
        c.id === activeCase.id
          ? {
              ...c,
              evidenceItems: (c.evidenceItems || []).filter((i) => i.id !== itemId),
              updatedAt: new Date().toISOString(),
            }
          : c
      ),
    }));
    setEvidenceSheetState({ isOpen: false, isNew: false, item: null });
    showToast('Evidence removed');
  };

  // --------------------------------------------------------------------------
  // PHASE 4: SAVE DORK PIVOT TO EVIDENCE & EXPORT MARKDOWN REPORT
  // --------------------------------------------------------------------------

  const handleSaveDorkToEvidence = async ({
    title,
    query,
    sourceUrl,
    selectorType,
    gravatarMd5,
  }) => {
    if (!activeCase) return;
    const now = new Date().toISOString();
    const hashInput = `${sourceUrl} | ${query}`;
    const sha256 = await computeSha256Hex(hashInput);
    const nextCode = generateNextCode(activeCase.evidenceItems || [], 'EVD');

    const newArtifact = {
      id: generateId('evd'),
      code: nextCode,
      title,
      sourceUrl,
      waybackUrl: '',
      archiveTodayUrl: '',
      capturedAt: now.slice(0, 16),
      tags: ['Metadata', 'Document'],
      imageUrl: '',
      hashInput,
      sha256,
      notes: `Logged from Dork Workbench (${selectorType}). Query: ${query}${
        gravatarMd5 ? ` | Gravatar MD5: ${gravatarMd5}` : ''
      }`,
      createdAt: now,
      updatedAt: now,
    };

    setWorkspace((prev) => ({
      ...prev,
      cases: prev.cases.map((c) =>
        c.id === activeCase.id
          ? {
              ...c,
              evidenceItems: [newArtifact, ...(c.evidenceItems || [])],
              updatedAt: now,
            }
          : c
      ),
    }));
    showToast(`Logged to Evidence (${nextCode})`);
  };

  const handleExportCaseMarkdown = (caseObj) => {
    if (!caseObj) return;
    try {
      const md = buildCaseReportMarkdown(caseObj);
      const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const slug = (caseObj.name || 'case-report')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 42);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${(caseObj.code || 'CASE').toLowerCase()}-${slug || 'report'}.md`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast(`Exported ${caseObj.code} report (.md)`);
    } catch {
      showToast('Markdown export failed', 'error');
    }
  };

  // --------------------------------------------------------------------------
  // OPSEC / DATA HANDLERS
  // --------------------------------------------------------------------------

  const handleImportWorkspace = (imported) => {
    const normalizedCases = (imported.cases || []).map((c) => ({
      ...c,
      entities: Array.isArray(c.entities) ? c.entities : [],
      links: Array.isArray(c.links) ? c.links : [],
      nodePositions: c.nodePositions && typeof c.nodePositions === 'object' ? c.nodePositions : {},
      timelineEvents: Array.isArray(c.timelineEvents) ? c.timelineEvents : [],
      evidenceItems: Array.isArray(c.evidenceItems) ? c.evidenceItems : [],
    }));
    setWorkspace({
      version: 1,
      activeCaseId: imported.activeCaseId || normalizedCases[0]?.id || null,
      cases: normalizedCases,
    });
    resetFilters();
    showToast(`Imported ${normalizedCases.length} case(s)`);
  };

  const handleWipeAllData = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setWorkspace({
      version: 1,
      activeCaseId: null,
      cases: [],
    });
    resetFilters();
    showToast('All local data wiped', 'warning');
  };

  const handleLoadDemo = () => {
    const demo = createDemoWorkspace();
    setWorkspace(demo);
    resetFilters();
    showToast('Demo case restored');
  };

  const blurClass = privacyBlur ? 'blur-[5px] select-none transition-all duration-200' : 'transition-all duration-200';
  const activeStatusStyle = activeCase ? getCaseStatusStyle(activeCase.status) : null;

  return (
    <div className="h-[100dvh] w-full bg-zinc-950 text-zinc-100 flex flex-col overflow-hidden select-none sm:select-auto">
      {/* Inline Tactical iOS CSS Helpers */}
      <style>{`
        html, body {
          overscroll-behavior: none;
          touch-action: manipulation;
          -webkit-text-size-adjust: 100%;
          background-color: #09090b;
          color-scheme: dark;
        }
        /* Prevent iOS Safari automatic zoom on input/textarea/select focus */
        @media (pointer: coarse) {
          input, textarea, select {
            font-size: 16px !important;
          }
        }
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .tactical-scroll::-webkit-scrollbar {
          width: 4px;
        }
        .tactical-scroll::-webkit-scrollbar-track {
          background: transparent;
        }
        .tactical-scroll::-webkit-scrollbar-thumb {
          background: #27272a;
          border-radius: 999px;
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from { transform: translateY(28px); opacity: 0.7; }
          to { transform: translateY(0); opacity: 1; }
        }
        .animate-fadeIn {
          animation: fadeIn 160ms ease-out forwards;
        }
        .animate-slideUp {
          animation: slideUp 220ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>

      {/* ==================================================================== */}
      {/* TOP FROSTED-GLASS HEADER                                             */}
      {/* ==================================================================== */}
      <header
        className="shrink-0 z-30 bg-zinc-950/80 backdrop-blur-xl border-b border-zinc-800/80"
        style={{ paddingTop: 'env(safe-area-inset-top)' }}
      >
        <div className="max-w-4xl mx-auto px-3 py-2 flex items-center justify-between gap-2">
          {/* Left: Active Case Pill Button */}
          <button
            type="button"
            onClick={() => setCaseSheetOpen(true)}
            className="min-h-[44px] max-w-[58%] sm:max-w-xs px-3 rounded-full bg-zinc-900/90 border border-zinc-800 hover:border-zinc-700 active:scale-[0.98] transition flex items-center gap-2 text-left"
          >
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${
                activeStatusStyle ? activeStatusStyle.dot : 'bg-zinc-600'
              }`}
            />
            <div className="min-w-0 flex-1">
              <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 leading-none">
                {activeCase ? activeCase.code : 'NO CASE'}
              </div>
              <div
                className={`text-xs font-semibold text-zinc-100 truncate mt-0.5 ${blurClass}`}
              >
                {activeCase ? activeCase.name : 'Select or Create Case'}
              </div>
            </div>
            <ChevronDown className="w-4 h-4 text-zinc-400 shrink-0" />
          </button>

          {/* Right: Search, Privacy Blur, OPSEC/Data */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Global Search"
              className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border transition active:scale-95 ${
                searchOpen || searchQuery
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                  : 'bg-zinc-900/80 border-zinc-800 text-zinc-300 hover:text-zinc-100'
              }`}
            >
              <Search className="w-[18px] h-[18px]" />
            </button>

            <button
              type="button"
              onClick={() => {
                setPrivacyBlur((v) => !v);
                showToast(!privacyBlur ? 'Privacy Blur enabled' : 'Privacy Blur disabled');
              }}
              aria-label="Toggle Privacy Blur"
              title="Privacy Blur"
              className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border transition active:scale-95 ${
                privacyBlur
                  ? 'bg-amber-500/20 border-amber-500/45 text-amber-300'
                  : 'bg-zinc-900/80 border-zinc-800 text-zinc-300 hover:text-zinc-100'
              }`}
            >
              {privacyBlur ? (
                <EyeOff className="w-[18px] h-[18px]" />
              ) : (
                <Eye className="w-[18px] h-[18px]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setOpsecSheetOpen(true)}
              aria-label="OPSEC and Data Controls"
              title="OPSEC / Data"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-zinc-900/80 border border-zinc-800 text-zinc-300 hover:text-zinc-100 active:scale-95 transition"
            >
              <ShieldAlert className="w-[18px] h-[18px]" />
            </button>
          </div>
        </div>

        {/* Expandable Global Search Bar */}
        {searchOpen && (
          <div className="max-w-4xl mx-auto px-3 pb-2.5 pt-0.5 animate-fadeIn">
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter handles, aliases, attributes, notes..."
                autoFocus
                className="w-full min-h-[44px] pl-10 pr-10 rounded-xl bg-zinc-900 border border-zinc-700/80 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500/60"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-1 min-h-[40px] min-w-[40px] flex items-center justify-center text-zinc-400 hover:text-zinc-100"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* ==================================================================== */}
      {/* MAIN SCROLLABLE WORKSPACE CONTENT                                    */}
      {/* ==================================================================== */}
      <main
        className={`flex-1 ${
          activeTab === 'graph'
            ? 'overflow-hidden relative'
            : 'overflow-y-auto overscroll-contain tactical-scroll'
        }`}
      >
        {activeTab === 'graph' ? (
          <InteractiveLinkGraph
            activeCase={activeCase}
            privacyBlur={privacyBlur}
            searchQuery={searchQuery}
            onOpenNewNode={handleOpenNewEntity}
            onSelectEntity={handleOpenEntityDetail}
            onRequestNewLink={handleRequestNewLink}
            onSelectLink={handleOpenLinkDetail}
            onUpdateNodePositions={handleUpdateNodePositions}
            onOpenCaseManager={() => setCaseSheetOpen(true)}
            showToast={showToast}
          />
        ) : (
        <div className="max-w-4xl mx-auto px-3 pt-3 pb-8">
          {activeTab === 'vault' ? (
            <div className="space-y-3.5">
              {/* Vault Action Bar + Add Entity Button */}
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h1 className="text-base font-semibold tracking-tight text-zinc-100">
                      Entity Vault
                    </h1>
                    <span className="px-2 py-0.5 rounded-md bg-zinc-900 border border-zinc-800 text-[11px] font-mono text-zinc-400">
                      {filteredEntities.length}
                      {activeCase && filteredEntities.length !== activeCase.entities.length
                        ? `/${activeCase.entities.length}`
                        : ''}
                    </span>
                  </div>
                  {privacyBlur && (
                    <div className="inline-flex items-center gap-1 text-[10px] font-mono text-amber-400 mt-0.5">
                      <Lock className="w-3 h-3" />
                      PRIVACY BLUR ACTIVE
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleOpenNewEntity}
                  className="min-h-[44px] px-4 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold hover:bg-emerald-500/30 active:scale-95 transition flex items-center gap-1.5 shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  Add Entity
                </button>
              </div>

              {/* Horizontal Filter Chips: Type, Platform, Confidence */}
              {activeCase && (
                <div className="space-y-2 bg-slate-950/60 border border-zinc-800/80 rounded-2xl p-2.5">
                  {/* Type Chips */}
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                    <span className="text-[10px] font-mono uppercase text-zinc-500 shrink-0 pr-1 flex items-center gap-1">
                      <SlidersHorizontal className="w-3 h-3" />
                      Type
                    </span>
                    {['All', ...ENTITY_TYPES].map((t) => {
                      const active = typeFilter === t;
                      return (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setTypeFilter(t)}
                          className={`min-h-[34px] px-2.5 rounded-lg text-xs font-medium shrink-0 border transition ${
                            active
                              ? 'bg-zinc-100 text-zinc-950 border-zinc-100 font-semibold'
                              : 'bg-zinc-900/90 text-zinc-400 border-zinc-800 hover:text-zinc-200'
                          }`}
                        >
                          {t}
                        </button>
                      );
                    })}
                  </div>

                  {/* Platform Chips */}
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                    <span className="text-[10px] font-mono uppercase text-zinc-500 shrink-0 pr-1">
                      Plat
                    </span>
                    {['All', ...PLATFORMS].map((p) => {
                      const active = platformFilter === p;
                      return (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setPlatformFilter(p)}
                          className={`min-h-[34px] px-2.5 rounded-lg text-xs font-mono shrink-0 border transition ${
                            active
                              ? 'bg-sky-500/20 text-sky-300 border-sky-500/45 font-semibold'
                              : 'bg-zinc-900/90 text-zinc-400 border-zinc-800 hover:text-zinc-200'
                          }`}
                        >
                          {p}
                        </button>
                      );
                    })}
                  </div>

                  {/* Confidence Chips + Reset */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                      <span className="text-[10px] font-mono uppercase text-zinc-500 shrink-0 pr-1">
                        Conf
                      </span>
                      {['All', ...CONFIDENCE_LEVELS].map((c) => {
                        const active = confidenceFilter === c;
                        return (
                          <button
                            key={c}
                            type="button"
                            onClick={() => setConfidenceFilter(c)}
                            className={`min-h-[34px] px-2.5 rounded-lg text-xs font-medium shrink-0 border transition ${
                              active
                                ? c === 'All'
                                  ? 'bg-zinc-100 text-zinc-950 border-zinc-100 font-semibold'
                                  : getConfidenceStyle(c) + ' font-semibold'
                                : 'bg-zinc-900/90 text-zinc-400 border-zinc-800 hover:text-zinc-200'
                            }`}
                          >
                            {c}
                          </button>
                        );
                      })}
                    </div>

                    {hasActiveFilters && (
                      <button
                        type="button"
                        onClick={resetFilters}
                        className="min-h-[34px] px-2.5 rounded-lg bg-zinc-900 border border-zinc-700 text-[11px] font-mono text-zinc-300 hover:text-white shrink-0"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Empty / No Case State */}
              {!activeCase ? (
                <div className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/30 p-8 text-center space-y-3">
                  <FolderOpen className="w-8 h-8 text-zinc-600 mx-auto" />
                  <h2 className="text-sm font-semibold text-zinc-200">
                    No Active Investigation Case
                  </h2>
                  <p className="text-xs text-zinc-400 max-w-xs mx-auto">
                    Create a new case or restore the fictional demo case to start cataloging entities.
                  </p>
                  <div className="flex flex-wrap justify-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setCaseSheetOpen(true)}
                      className="min-h-[44px] px-4 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold"
                    >
                      Open Case Manager
                    </button>
                    <button
                      type="button"
                      onClick={handleLoadDemo}
                      className="min-h-[44px] px-4 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 text-xs font-medium"
                    >
                      Load Demo Case
                    </button>
                  </div>
                </div>
              ) : filteredEntities.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/30 p-8 text-center space-y-3">
                  <Layers className="w-7 h-7 text-zinc-600 mx-auto" />
                  <p className="text-sm font-medium text-zinc-300">
                    {hasActiveFilters
                      ? 'No entities match current filters'
                      : 'Vault is empty'}
                  </p>
                  {hasActiveFilters ? (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="min-h-[44px] px-4 rounded-xl bg-zinc-900 border border-zinc-700 text-xs text-zinc-200"
                    >
                      Clear Filters
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleOpenNewEntity}
                      className="min-h-[44px] px-4 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold"
                    >
                      + Add First Entity
                    </button>
                  )}
                </div>
              ) : (
                /* Stacked Mobile Entity Cards (2-col on md+ desktop) */
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {filteredEntities.map((entity) => {
                    const TypeIcon = getEntityTypeIcon(entity.type);
                    const { completed, total, percent } = getPivotProgress(entity.pivots);

                    return (
                      <button
                        key={entity.id}
                        type="button"
                        onClick={() => handleOpenEntityDetail(entity)}
                        className="w-full text-left rounded-2xl bg-zinc-900/75 hover:bg-zinc-900 border border-zinc-800/90 hover:border-zinc-700 p-3.5 transition active:scale-[0.99] flex flex-col justify-between gap-3"
                      >
                        {/* Top Row: ID, Type, Platform, Confidence */}
                        <div className="space-y-2 w-full">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span className="w-7 h-7 rounded-lg bg-zinc-950 border border-zinc-800 flex items-center justify-center shrink-0">
                                <TypeIcon className="w-3.5 h-3.5 text-zinc-300" />
                              </span>
                              <span className="text-[11px] font-mono text-zinc-400">
                                {entity.code}
                              </span>
                              <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-zinc-950 border border-zinc-800 text-zinc-300">
                                {entity.platform}
                              </span>
                            </div>

                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-medium border shrink-0 ${getConfidenceStyle(
                                entity.confidence
                              )}`}
                            >
                              {entity.confidence}
                            </span>
                          </div>

                          {/* Primary Identifier */}
                          <div>
                            <div
                              className={`text-sm font-mono font-semibold text-zinc-100 break-all leading-snug ${blurClass}`}
                            >
                              {entity.primaryIdentifier}
                            </div>
                            <div className="text-[11px] text-zinc-500 mt-0.5">
                              {entity.type}
                              {entity.attributes?.length > 0 &&
                                ` • ${entity.attributes.length} attr${
                                  entity.attributes.length === 1 ? '' : 's'
                                }`}
                            </div>
                          </div>

                          {/* Aliases Preview */}
                          {entity.aliases?.length > 0 && (
                            <div className="flex flex-wrap gap-1 pt-0.5">
                              {entity.aliases.slice(0, 3).map((alias) => (
                                <span
                                  key={alias}
                                  className={`px-2 py-0.5 rounded-md bg-zinc-950/90 border border-zinc-800/90 text-[11px] font-mono text-zinc-400 ${blurClass}`}
                                >
                                  {alias}
                                </span>
                              ))}
                              {entity.aliases.length > 3 && (
                                <span className="px-1.5 py-0.5 text-[11px] font-mono text-zinc-500">
                                  +{entity.aliases.length - 3}
                                </span>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Pivot Checklist Progress Bar */}
                        <div className="w-full pt-2 border-t border-zinc-800/70 space-y-1.5">
                          <div className="flex items-center justify-between text-[10px] font-mono">
                            <span className="text-zinc-500 uppercase tracking-wider">
                              Pivot Progress
                            </span>
                            <span
                              className={
                                completed === total
                                  ? 'text-emerald-400 font-semibold'
                                  : 'text-zinc-400'
                              }
                            >
                              {completed}/{total} ({percent}%)
                            </span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-zinc-950 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-emerald-500/80 transition-all duration-300"
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ) : activeTab === 'timeline' ? (
            <ChronologicalTimelineView
              activeCase={activeCase}
              privacyBlur={privacyBlur}
              searchQuery={searchQuery}
              onOpenNewEvent={handleOpenNewTimelineEvent}
              onSelectEvent={handleOpenTimelineEventDetail}
              onOpenCaseManager={() => setCaseSheetOpen(true)}
            />
          ) : activeTab === 'evidence' ? (
            <EvidenceLockerView
              workspace={workspace}
              activeCase={activeCase}
              privacyBlur={privacyBlur}
              searchQuery={searchQuery}
              onOpenNewEvidence={handleOpenNewEvidence}
              onSelectEvidence={handleOpenEvidenceDetail}
              onOpenCaseManager={() => setCaseSheetOpen(true)}
              showToast={showToast}
            />
          ) : (
            <DorkWorkbenchView
              activeCase={activeCase}
              privacyBlur={privacyBlur}
              onSaveQueryToCase={handleSaveDorkToEvidence}
              onOpenCaseManager={() => setCaseSheetOpen(true)}
              showToast={showToast}
            />
          )}
        </div>
        )}
      </main>

      {/* ==================================================================== */}
      {/* FIXED IOS FROSTED-GLASS BOTTOM TAB BAR (5 TABS)                      */}
      {/* ==================================================================== */}
      <nav
        aria-label="Primary navigation"
        className="shrink-0 z-30 bg-zinc-950/85 backdrop-blur-xl border-t border-zinc-800/80"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="max-w-4xl mx-auto grid grid-cols-5 px-1 py-1">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[50px] flex flex-col items-center justify-center gap-1 rounded-xl transition active:scale-95 ${
                  active
                    ? 'text-emerald-400'
                    : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                <Icon className={`w-5 h-5 ${active ? 'stroke-[2.25]' : 'stroke-[1.75]'}`} />
                <span className="text-[10px] font-medium tracking-tight leading-none">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* ==================================================================== */}
      {/* SLIDE-UP SHEETS & TOAST                                              */}
      {/* ==================================================================== */}
      <CaseManagerSheet
        isOpen={caseSheetOpen}
        cases={workspace.cases}
        activeCaseId={activeCase?.id || null}
        privacyBlur={privacyBlur}
        onClose={() => setCaseSheetOpen(false)}
        onSelectCase={handleSelectCase}
        onCreateCase={handleCreateCase}
        onUpdateCase={handleUpdateCase}
        onDeleteCase={handleDeleteCase}
        onExportMarkdown={handleExportCaseMarkdown}
      />

      <OpsecDataSheet
        isOpen={opsecSheetOpen}
        workspace={workspace}
        onClose={() => setOpsecSheetOpen(false)}
        onImportWorkspace={handleImportWorkspace}
        onWipeAllData={handleWipeAllData}
        onLoadDemo={handleLoadDemo}
        showToast={showToast}
      />

      <EntityDetailSheet
        isOpen={entitySheetState.isOpen}
        entity={entitySheetState.entity}
        isNew={entitySheetState.isNew}
        privacyBlur={privacyBlur}
        onClose={() =>
          setEntitySheetState({ isOpen: false, isNew: false, entity: null })
        }
        onSave={handleSaveEntity}
        onDelete={handleDeleteEntity}
      />

      <LinkInspectorSheet
        isOpen={linkSheetState.isOpen}
        isNew={linkSheetState.isNew}
        link={linkSheetState.link}
        entities={activeCase?.entities || []}
        privacyBlur={privacyBlur}
        onClose={() =>
          setLinkSheetState({ isOpen: false, isNew: false, link: null })
        }
        onSave={handleSaveLink}
        onDelete={handleDeleteLink}
      />

      <TimelineEventSheet
        isOpen={timelineSheetState.isOpen}
        isNew={timelineSheetState.isNew}
        eventItem={timelineSheetState.eventItem}
        entities={activeCase?.entities || []}
        privacyBlur={privacyBlur}
        onClose={() =>
          setTimelineSheetState({ isOpen: false, isNew: false, eventItem: null })
        }
        onSave={handleSaveTimelineEvent}
        onDelete={handleDeleteTimelineEvent}
      />

      <EvidenceDetailSheet
        isOpen={evidenceSheetState.isOpen}
        isNew={evidenceSheetState.isNew}
        item={evidenceSheetState.item}
        privacyBlur={privacyBlur}
        onClose={() =>
          setEvidenceSheetState({ isOpen: false, isNew: false, item: null })
        }
        onSave={handleSaveEvidence}
        onDelete={handleDeleteEvidence}
        showToast={showToast}
      />

      {/* Non-Intrusive Toast Banner */}
      {toast && (
        <div
          className="fixed left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-zinc-900/95 border border-zinc-700 shadow-2xl text-xs font-mono text-zinc-100 flex items-center gap-2 pointer-events-none animate-fadeIn"
          style={{ bottom: 'calc(72px + env(safe-area-inset-bottom))' }}
        >
          <span
            className={`w-2 h-2 rounded-full ${
              toast.tone === 'error'
                ? 'bg-red-400'
                : toast.tone === 'warning'
                ? 'bg-amber-400'
                : 'bg-emerald-400'
            }`}
          />
          {toast.message}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// REACT ERROR BOUNDARY (PREVENTS UNHANDLED WHITE SCREEN)
// ============================================================================

class WorkspaceErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected rendering error',
    };
  }

  handleRecover = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  handleResetDemo = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    this.setState({ hasError: false, errorMessage: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="h-[100dvh] w-full bg-zinc-950 text-zinc-100 flex items-center justify-center p-6">
          <div className="max-w-sm w-full rounded-2xl bg-zinc-900 border border-red-500/40 p-5 space-y-4 shadow-2xl">
            <div className="flex items-center gap-2 text-red-400">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <h1 className="text-sm font-semibold">Workspace Recovery</h1>
            </div>
            <p className="text-xs font-mono text-zinc-400 break-words bg-zinc-950 p-3 rounded-xl border border-zinc-800">
              {this.state.errorMessage}
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={this.handleRecover}
                className="min-h-[44px] rounded-xl bg-zinc-800 border border-zinc-700 text-zinc-200 text-xs font-semibold"
              >
                Retry Render
              </button>
              <button
                type="button"
                onClick={this.handleResetDemo}
                className="min-h-[44px] rounded-xl bg-red-600/20 border border-red-500/40 text-red-300 text-xs font-semibold"
              >
                Reset Local Cache
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function App() {
  return (
    <WorkspaceErrorBoundary>
      <WorkspaceApp />
    </WorkspaceErrorBoundary>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
