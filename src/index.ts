import type { MarkedExtension, Token, Tokens } from 'marked'

type HtmlElement =
  | 'html'
  | 'head'
  | 'body'
  | 'base'
  | 'link'
  | 'meta'
  | 'style'
  | 'title'
  | 'address'
  | 'article'
  | 'aside'
  | 'footer'
  | 'header'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'h4'
  | 'h5'
  | 'h6'
  | 'hgroup'
  | 'main'
  | 'nav'
  | 'section'
  | 'search'
  | 'blockquote'
  | 'dd'
  | 'div'
  | 'dl'
  | 'dt'
  | 'figcaption'
  | 'figure'
  | 'hr'
  | 'li'
  | 'menu'
  | 'ol'
  | 'p'
  | 'pre'
  | 'ul'
  | 'a'
  | 'abbr'
  | 'b'
  | 'bdi'
  | 'bdo'
  | 'br'
  | 'cite'
  | 'code'
  | 'data'
  | 'dfn'
  | 'em'
  | 'i'
  | 'kbd'
  | 'mark'
  | 'q'
  | 'rp'
  | 'rt'
  | 'ruby'
  | 's'
  | 'samp'
  | 'small'
  | 'span'
  | 'strong'
  | 'sub'
  | 'sup'
  | 'time'
  | 'u'
  | 'var'
  | 'wbr'
  | 'area'
  | 'audio'
  | 'img'
  | 'map'
  | 'track'
  | 'video'
  | 'embed'
  | 'iframe'
  | 'object'
  | 'picture'
  | 'source'
  | 'svg'
  | 'math'
  | 'canvas'
  | 'noscript'
  | 'script'
  | 'del'
  | 'ins'
  | 'caption'
  | 'col'
  | 'colgroup'
  | 'table'
  | 'tbody'
  | 'td'
  | 'tfoot'
  | 'th'
  | 'thead'
  | 'tr'
  | 'button'
  | 'datalist'
  | 'fieldset'
  | 'form'
  | 'input'
  | 'label'
  | 'legend'
  | 'meter'
  | 'optgroup'
  | 'option'
  | 'output'
  | 'progress'
  | 'select'
  | 'textarea'
  | 'details'
  | 'dialog'
  | 'summary'
  | 'slot'
  | 'template'

export interface AlertConfig {
  /** Inserted into the icon element as given. Pass only HTML you trust. */
  iconElementHtml: string
  tags: {
    container: HtmlElement
    icon: HtmlElement
    title: HtmlElement
    content: HtmlElement
  }
  classNames: {
    container: string
    icon: string
    title: string
    content: string
  }
}

type PartialDeep<T> = {
  [Key in keyof T]?: T[Key] extends object ? PartialDeep<T[Key]> : T[Key]
}

const ALERT_KINDS = ['note', 'tip', 'important', 'warning', 'caution'] as const

type AlertKind = (typeof ALERT_KINDS)[number]

export type AlertsConfig = Partial<Record<AlertKind, PartialDeep<AlertConfig>>>

export interface MarkedGitHubAlertsOptions {
  /** Applies to every alert type. Merges over the built-in defaults. */
  defaultConfig?: PartialDeep<AlertConfig>
  /** Applies to one alert type. Merges over `defaultConfig`. */
  alerts?: AlertsConfig
}

const ALERT_TOKEN_TYPE = 'githubAlert'

/** The token that replaces a blockquote recognized as an alert. */
interface GitHubAlertToken {
  type: typeof ALERT_TOKEN_TYPE
  raw: string
  kind: AlertKind
  title: string
  /** The blockquote's block tokens without the marker line. */
  tokens: Token[]
}

const DEFAULT_TITLES: Record<AlertKind, string> = {
  note: 'Note',
  tip: 'Tip',
  important: 'Important',
  warning: 'Warning',
  caution: 'Caution',
}

const DEFAULT_CONFIG: AlertConfig = {
  iconElementHtml: '',
  tags: {
    container: 'div',
    icon: 'span',
    title: 'div',
    content: 'div',
  },
  classNames: {
    container: 'markdown-alert',
    icon: 'markdown-alert-icon',
    title: 'markdown-alert-title',
    content: 'markdown-alert-content',
  },
}

// `[!TYPE]` alone on the first line, or followed by whitespace and a custom title.
// marked keeps the whitespace between `>` and the marker beyond the first space,
// which Markdown strips from the start of a paragraph.
const MARKER_LINE = /^[ \t]*\[!(?<type>[A-Z]+)\](?:[ \t]+(?<title>[^\n]*))?(?:\n|$)/u

function mergeTags(
  base: AlertConfig['tags'],
  override: PartialDeep<AlertConfig>['tags']
): AlertConfig['tags'] {
  return {
    container: override?.container ?? base.container,
    icon: override?.icon ?? base.icon,
    title: override?.title ?? base.title,
    content: override?.content ?? base.content,
  }
}

function mergeClassNames(
  base: AlertConfig['classNames'],
  override: PartialDeep<AlertConfig>['classNames']
): AlertConfig['classNames'] {
  return {
    container: override?.container ?? base.container,
    icon: override?.icon ?? base.icon,
    title: override?.title ?? base.title,
    content: override?.content ?? base.content,
  }
}

function mergeConfig(
  base: AlertConfig,
  override: PartialDeep<AlertConfig> | undefined
): AlertConfig {
  return {
    iconElementHtml: override?.iconElementHtml ?? base.iconElementHtml,
    tags: mergeTags(base.tags, override?.tags),
    classNames: mergeClassNames(base.classNames, override?.classNames),
  }
}

function afterFirstLine(value: string): string {
  return value.slice(value.indexOf('\n') + 1)
}

/**
 * Removes the marker line from a paragraph's inline tokens. Returns `undefined`
 * when markup that starts on the marker line continues on the next line, because
 * the line cannot be cut out of that markup.
 */
function dropMarkerLine(tokens: Token[]): Token[] | undefined {
  for (const [index, token] of tokens.entries()) {
    if (!token.raw.includes('\n')) {
      continue
    }
    const after = tokens.slice(index + 1)
    if (token.type === 'br') {
      return after
    }
    if (token.type === 'text') {
      const rest = { ...token, raw: afterFirstLine(token.raw), text: afterFirstLine(token.text) }
      return rest.raw === '' ? after : [rest, ...after]
    }
    return undefined
  }
  return []
}

function parseAlert({
  raw,
  blocks,
}: {
  raw: string
  blocks: Token[]
}): GitHubAlertToken | undefined {
  const start = blocks.findIndex(block => block.type !== 'space')
  const paragraph = blocks[start]
  if (paragraph?.type !== 'paragraph' || !paragraph.tokens) {
    return undefined
  }
  const marker = MARKER_LINE.exec(paragraph.raw)
  const kind = ALERT_KINDS.find(alertKind => alertKind.toUpperCase() === marker?.groups?.['type'])
  if (!(marker && kind)) {
    return undefined
  }
  const inline = dropMarkerLine(paragraph.tokens)
  if (!inline) {
    return undefined
  }
  const rest = afterFirstLine(paragraph.raw)
  const remainder: Token[] =
    inline.length > 0
      ? [{ ...paragraph, raw: rest, text: rest.replace(/\n$/u, ''), tokens: inline }]
      : []
  return {
    type: ALERT_TOKEN_TYPE,
    raw,
    kind,
    title: marker.groups?.['title']?.trim() || DEFAULT_TITLES[kind],
    tokens: [...remainder, ...blocks.slice(start + 1)],
  }
}

/** Reads an alert token back from the loosely typed token that marked passes to renderers. */
function readAlertToken(token: Tokens.Generic): GitHubAlertToken | undefined {
  const kind = ALERT_KINDS.find(alertKind => alertKind === token['kind'])
  const title: unknown = token['title']
  if (kind === undefined || typeof title !== 'string' || token.tokens === undefined) {
    return undefined
  }
  return { type: ALERT_TOKEN_TYPE, raw: token.raw, kind, title, tokens: token.tokens }
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function renderAlert({
  kind,
  title,
  config,
  contentHtml,
}: {
  kind: AlertKind
  title: string
  config: AlertConfig
  contentHtml: string
}): string {
  const { tags, classNames, iconElementHtml } = config
  const containerClass = `${classNames.container} ${classNames.container}-${kind}`
  return (
    `<${tags.container} class="${escapeHtml(containerClass)}">` +
    `<${tags.title} class="${escapeHtml(classNames.title)}">` +
    `<${tags.icon} class="${escapeHtml(classNames.icon)}">${iconElementHtml}</${tags.icon}>` +
    `${escapeHtml(title)}</${tags.title}>` +
    `<${tags.content} class="${escapeHtml(classNames.content)}">${contentHtml}</${tags.content}>` +
    `</${tags.container}>\n`
  )
}

/**
 * A marked extension that renders GitHub alerts (`> [!NOTE]`, `> [!TIP]`,
 * `> [!IMPORTANT]`, `> [!WARNING]`, `> [!CAUTION]`) as HTML.
 */
export function markedGitHubAlerts(options: MarkedGitHubAlertsOptions = {}): MarkedExtension {
  const baseConfig = mergeConfig(DEFAULT_CONFIG, options.defaultConfig)

  return {
    walkTokens(token) {
      if (token.type === 'blockquote' && token.tokens) {
        const alert = parseAlert({ raw: token.raw, blocks: token.tokens })
        if (alert) {
          Object.assign(token, alert)
        }
      }
    },
    extensions: [
      {
        name: ALERT_TOKEN_TYPE,
        renderer(token) {
          const alert = readAlertToken(token)
          if (!alert) {
            return false
          }
          return renderAlert({
            kind: alert.kind,
            title: alert.title,
            config: mergeConfig(baseConfig, options.alerts?.[alert.kind]),
            contentHtml: this.parser.parse(alert.tokens),
          })
        },
      },
    ],
  }
}

export default markedGitHubAlerts
