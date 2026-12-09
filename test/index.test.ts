import { Marked } from 'marked'
import type { MarkedExtension, MarkedOptions, Tokens } from 'marked'
import { describe, expect, it } from 'vitest'
import defaultExport, { markedGitHubAlerts } from '../src/index'
import type { MarkedGitHubAlertsOptions } from '../src/index'

function render(
  markdown: string,
  options?: MarkedGitHubAlertsOptions,
  markedOptions: MarkedOptions = {}
): string {
  return new Marked()
    .use(markedGitHubAlerts(options))
    .parse(markdown, { ...markedOptions, async: false })
}

function renderWithoutAlerts(markdown: string): string {
  return new Marked().parse(markdown, { async: false })
}

/** An extension that uppercases inline code through `walkTokens`. */
const shoutCode: MarkedExtension = {
  walkTokens(token) {
    if (token.type === 'codespan') {
      token.text = token.text.toUpperCase()
    }
  },
}

describe('alert types', () => {
  it.each([
    ['NOTE', 'note', 'Note'],
    ['TIP', 'tip', 'Tip'],
    ['IMPORTANT', 'important', 'Important'],
    ['WARNING', 'warning', 'Warning'],
    ['CAUTION', 'caution', 'Caution'],
  ])('renders [!%s] with the %s modifier class and the title %s', (marker, kind, title) => {
    expect(render(`> [!${marker}]\n> Body text.`)).toBe(
      `<div class="markdown-alert markdown-alert-${kind}">` +
        `<div class="markdown-alert-title"><span class="markdown-alert-icon"></span>${title}</div>` +
        '<div class="markdown-alert-content"><p>Body text.</p>\n</div>' +
        '</div>\n'
    )
  })

  it('renders an alert with no body as an empty content element', () => {
    expect(render('> [!NOTE]')).toBe(
      '<div class="markdown-alert markdown-alert-note">' +
        '<div class="markdown-alert-title"><span class="markdown-alert-icon"></span>Note</div>' +
        '<div class="markdown-alert-content"></div>' +
        '</div>\n'
    )
  })

  it('recognizes the marker after blank quoted lines', () => {
    expect(render('>\n> [!TIP]\n> Body')).toBe(render('> [!TIP]\n> Body'))
  })

  it.each([
    ['no space', '>[!NOTE]\n> x'],
    ['two spaces', '>  [!NOTE]\n> x'],
    ['three spaces', '>   [!NOTE]\n> x'],
    ['four spaces', '>    [!NOTE]\n> x'],
    ['a tab', '>\t[!NOTE]\n> x'],
  ])('recognizes the marker with %s between > and the marker', (_description, markdown) => {
    expect(render(markdown)).toBe(
      '<div class="markdown-alert markdown-alert-note">' +
        '<div class="markdown-alert-title"><span class="markdown-alert-icon"></span>Note</div>' +
        '<div class="markdown-alert-content"><p>x</p>\n</div>' +
        '</div>\n'
    )
  })

  it('reads the custom title of an indented marker', () => {
    expect(render('>   [!WARNING] Breaking changes\n> x')).toContain(
      '<div class="markdown-alert-title"><span class="markdown-alert-icon"></span>Breaking changes</div>' +
        '<div class="markdown-alert-content"><p>x</p>\n</div>'
    )
  })
})

describe('custom titles', () => {
  it('uses the text after the marker as the title', () => {
    expect(render('> [!WARNING] Breaking changes\n> Body')).toContain(
      '<div class="markdown-alert-title"><span class="markdown-alert-icon"></span>Breaking changes</div>'
    )
  })

  it('regression: keeps the marker line out of the content when a custom title is set', () => {
    expect(render('> [!WARNING] Breaking changes\n> Version 2 drops Node 18.')).toBe(
      '<div class="markdown-alert markdown-alert-warning">' +
        '<div class="markdown-alert-title"><span class="markdown-alert-icon"></span>Breaking changes</div>' +
        '<div class="markdown-alert-content"><p>Version 2 drops Node 18.</p>\n</div>' +
        '</div>\n'
    )
  })

  it('trims the title and falls back to the type name when only whitespace follows the marker', () => {
    expect(render('> [!NOTE]   Spaced title   \n> Body')).toContain('</span>Spaced title</div>')
    expect(render('> [!NOTE] Spaced title \n> Body')).toContain('</span>Spaced title</div>')
    expect(render('> [!NOTE]   \n> Body')).toContain('</span>Note</div>')
    expect(render('> [!NOTE] \n> Body')).toContain('</span>Note</div>')
  })

  it('renders inline Markdown in the title', () => {
    expect(render('> [!NOTE] Use `npm ci` and **bold**\n> body')).toBe(
      '<div class="markdown-alert markdown-alert-note">' +
        '<div class="markdown-alert-title"><span class="markdown-alert-icon"></span>' +
        'Use <code>npm ci</code> and <strong>bold</strong></div>' +
        '<div class="markdown-alert-content"><p>body</p>\n</div>' +
        '</div>\n'
    )
  })

  it('renders a link in the title', () => {
    expect(render('> [!NOTE] See [docs](https://e.x)\n> x')).toContain(
      '</span>See <a href="https://e.x">docs</a></div>'
    )
  })

  it('drops the whitespace after markup that ends the title', () => {
    expect(render('> [!NOTE] Use `ci` \n> body')).toContain(
      '</span>Use <code>ci</code></div><div class="markdown-alert-content"><p>body</p>\n</div>'
    )
    expect(render('> [!NOTE] **Bold**  \n> body')).toContain(
      '</span><strong>Bold</strong></div><div class="markdown-alert-content"><p>body</p>\n</div>'
    )
  })

  it('escapes a bare ampersand in the title and keeps an entity', () => {
    expect(render('> [!NOTE] Fish & chips\n> x')).toContain('</span>Fish &amp; chips</div>')
    expect(render('> [!NOTE] A &copy; B')).toContain('</span>A &copy; B</div>')
  })

  it('renders HTML in the title as marked renders it in a paragraph', () => {
    const title = `<img src=x onerror="alert('x')"> & more`
    const paragraph = renderWithoutAlerts(title)
    const inlineHtml = paragraph.slice('<p>'.length, -'</p>\n'.length)

    expect(render(`> [!CAUTION] ${title}\n> Body`)).toContain(`</span>${inlineHtml}</div>`)
  })

  it('ends the title at a hard line break', () => {
    expect(render('> [!NOTE] Title  \n> body')).toContain(
      '</span>Title</div><div class="markdown-alert-content"><p>body</p>\n</div>'
    )
  })

  it('renders an alert with only a custom title as an empty content element', () => {
    expect(render('> [!NOTE] Only title')).toBe(
      '<div class="markdown-alert markdown-alert-note">' +
        '<div class="markdown-alert-title"><span class="markdown-alert-icon"></span>Only title</div>' +
        '<div class="markdown-alert-content"></div>' +
        '</div>\n'
    )
  })

  it('takes the title from the first line only', () => {
    const html = render('> [!NOTE] Title\n> Second line\n> Third line')

    expect(html).toContain('</span>Title</div>')
    expect(html).toContain('<p>Second line\nThird line</p>')
  })

  it('renders the same title with the breaks option and asynchronously', async () => {
    const markdown = '> [!NOTE] Use `npm ci` and **bold**\n> body'
    const title = '</span>Use <code>npm ci</code> and <strong>bold</strong></div>'
    const asyncHtml = await new Marked({ async: true }).use(markedGitHubAlerts()).parse(markdown)

    expect(render(markdown, {}, { breaks: true })).toContain(title)
    expect(asyncHtml).toContain(title)
  })

  it.each([
    ['before', (marked: Marked) => marked.use(shoutCode).use(markedGitHubAlerts())],
    ['after', (marked: Marked) => marked.use(markedGitHubAlerts()).use(shoutCode)],
  ])('lets walkTokens of an extension registered %s it reach the title', (_order, setup) => {
    const html = setup(new Marked()).parse('> [!NOTE] Run `npm ci`\n> Then `npm test`', {
      async: false,
    })

    expect(html).toContain('</span>Run <code>NPM CI</code></div>')
    expect(html).toContain('<p>Then <code>NPM TEST</code></p>')
  })
})

describe('alert content', () => {
  it('regression: keeps the whitespace next to inline markup', () => {
    expect(render('> [!NOTE]\n> this is **bold**, *emphasis* and `code`')).toContain(
      '<p>this is <strong>bold</strong>, <em>emphasis</em> and <code>code</code></p>'
    )
  })

  it('renders content that starts with inline markup', () => {
    expect(render('> [!TIP]\n> **Bold** start')).toContain(
      '<div class="markdown-alert-content"><p><strong>Bold</strong> start</p>\n</div>'
    )
  })

  it('renders block content with marked', () => {
    const markdown = [
      '> [!IMPORTANT]',
      '> First paragraph with a [link](https://example.com).',
      '>',
      '> - one',
      '> - two',
      '>',
      '> ```js',
      '> const answer = 42',
      '> ```',
      '>',
      '> Last paragraph.',
    ].join('\n')

    expect(render(markdown)).toBe(
      '<div class="markdown-alert markdown-alert-important">' +
        '<div class="markdown-alert-title"><span class="markdown-alert-icon"></span>Important</div>' +
        '<div class="markdown-alert-content">' +
        '<p>First paragraph with a <a href="https://example.com">link</a>.</p>\n' +
        '<ul>\n<li>one</li>\n<li>two</li>\n</ul>\n' +
        '<pre><code class="language-js">const answer = 42\n</code></pre>\n' +
        '<p>Last paragraph.</p>\n' +
        '</div></div>\n'
    )
  })

  it('renders the same content as the blockquote would without the marker line', () => {
    const body = '> Text with *emphasis*.\n>\n> 1. step\n> 2. step\n>\n> > quoted'
    const html = render(`> [!NOTE]\n${body}`)
    const blockquote = renderWithoutAlerts(body)
    const blockquoteContent = blockquote.slice('<blockquote>\n'.length, -'</blockquote>\n'.length)

    expect(html).toContain(`<div class="markdown-alert-content">${blockquoteContent}</div>`)
  })

  it('renders the content when a blank quoted line follows the marker', () => {
    expect(render('> [!NOTE]\n>\n> Body')).toContain(
      '<div class="markdown-alert-content"><p>Body</p>\n</div>'
    )
  })
})

describe('blockquotes that are not alerts', () => {
  it.each([
    ['a plain blockquote', '> Just a quote.'],
    ['a lowercase marker', '> [!note]\n> Body'],
    ['an unknown type', '> [!DANGER]\n> Body'],
    ['a marker that is not on the first line', '> Intro\n> [!NOTE]\n> Body'],
    ['a marker after another block', '> # Heading\n>\n> [!NOTE]\n> Body'],
    ['a marker followed by text without a space', '> [!NOTE]Title\n> Body'],
    ['a marker followed by markup without a space', '> [!NOTE]*Title*\n> Body'],
    [
      'a marker that a link reference definition turns into a link',
      '> [!NOTE]\n> Body\n\n[!note]: https://example.com',
    ],
    ['a marker in indented code', '>     [!NOTE]\n>     Body'],
    ['a marker indented by five spaces', '>     [!NOTE]\n> x'],
    ['an empty blockquote', '>'],
    ['markup that continues from the marker line', '> [!NOTE] *starts here\n> ends here*'],
  ])('leaves %s unchanged', (_description, markdown) => {
    expect(render(markdown)).toBe(renderWithoutAlerts(markdown))
  })

  it('leaves a marker inside code unchanged', () => {
    const markdown = '```md\n> [!NOTE]\n> Body\n```\n\n`> [!TIP]`'

    expect(render(markdown)).toBe(renderWithoutAlerts(markdown))
  })
})

describe('configuration', () => {
  it('applies defaultConfig to every alert type', () => {
    const options: MarkedGitHubAlertsOptions = {
      defaultConfig: {
        iconElementHtml: '<i>!</i>',
        tags: { container: 'aside', icon: 'i', title: 'h3', content: 'section' },
        classNames: {
          container: 'alert',
          icon: 'alert-icon',
          title: 'alert-title',
          content: 'alert-body',
        },
      },
    }

    expect(render('> [!NOTE]\n> Body', options)).toBe(
      '<aside class="alert alert-note">' +
        '<h3 class="alert-title"><i class="alert-icon"><i>!</i></i>Note</h3>' +
        '<section class="alert-body"><p>Body</p>\n</section>' +
        '</aside>\n'
    )
    expect(render('> [!CAUTION]\n> Body', options)).toContain('<aside class="alert alert-caution">')
  })

  it('applies alert-specific configuration to that type only', () => {
    const options: MarkedGitHubAlertsOptions = {
      alerts: {
        warning: {
          iconElementHtml: '⚠️',
          tags: { container: 'section', title: 'strong' },
          classNames: { container: 'callout', content: 'callout-body' },
        },
      },
    }

    expect(render('> [!WARNING]\n> Body', options)).toBe(
      '<section class="callout callout-warning">' +
        '<strong class="markdown-alert-title"><span class="markdown-alert-icon">⚠️</span>Warning</strong>' +
        '<div class="callout-body"><p>Body</p>\n</div>' +
        '</section>\n'
    )
    expect(render('> [!NOTE]\n> Body', options)).toBe(render('> [!NOTE]\n> Body'))
  })

  it('merges alert-specific configuration over defaultConfig', () => {
    const options: MarkedGitHubAlertsOptions = {
      defaultConfig: {
        iconElementHtml: '<svg></svg>',
        classNames: { container: 'alert', title: 'alert-title' },
      },
      alerts: {
        tip: { classNames: { title: 'tip-title' }, tags: { icon: 'i' } },
      },
    }

    expect(render('> [!TIP]\n> Body', options)).toBe(
      '<div class="alert alert-tip">' +
        '<div class="tip-title"><i class="markdown-alert-icon"><svg></svg></i>Tip</div>' +
        '<div class="markdown-alert-content"><p>Body</p>\n</div>' +
        '</div>\n'
    )
    expect(render('> [!NOTE]\n> Body', options)).toContain(
      '<div class="alert-title"><span class="markdown-alert-icon"><svg></svg></span>Note</div>'
    )
  })

  it('escapes class names as attribute values', () => {
    const html = render('> [!NOTE]\n> Body', {
      defaultConfig: { classNames: { title: 'title" onclick="alert(1)', content: '<b>&' } },
    })

    expect(html).toContain('<div class="title&quot; onclick=&quot;alert(1)">')
    expect(html).toContain('<div class="&lt;b&gt;&amp;">')
  })

  it('inserts iconElementHtml as given', () => {
    const icon =
      '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0a8 8 0 1 0 0 16"></path></svg>'

    expect(render('> [!NOTE]\n> Body', { alerts: { note: { iconElementHtml: icon } } })).toContain(
      `<span class="markdown-alert-icon">${icon}</span>`
    )
  })
})

describe('marked integration', () => {
  it('works with the breaks option', () => {
    expect(render('> [!NOTE]\n> this is **bold**\n> next line', {}, { breaks: true })).toContain(
      '<div class="markdown-alert-content"><p>this is <strong>bold</strong><br>next line</p>\n</div>'
    )
  })

  it('drops a hard line break that ends the marker line', () => {
    expect(render('> [!NOTE]  \n> Body')).toBe(render('> [!NOTE]\n> Body'))
  })

  it('works when marked runs asynchronously', async () => {
    const html = await new Marked({ async: true })
      .use(markedGitHubAlerts())
      .parse('> [!NOTE]\n> Body')

    expect(html).toBe(render('> [!NOTE]\n> Body'))
  })

  it('treats CRLF line endings like LF', () => {
    expect(render('> [!WARNING] Title\r\n> this is **bold**\r\n')).toBe(
      render('> [!WARNING] Title\n> this is **bold**\n')
    )
  })

  it('renders several alerts in one document and leaves plain blockquotes between them', () => {
    const html = render('> [!NOTE]\n> One\n\n> Plain quote\n\n> [!TIP]\n> Two')

    expect(html).toBe(
      render('> [!NOTE]\n> One') + renderWithoutAlerts('> Plain quote') + render('> [!TIP]\n> Two')
    )
  })

  it('renders nested alerts inside alerts, blockquotes and list items', () => {
    const tip = render('> [!TIP]\n> Inner')

    expect(render('> [!NOTE]\n> > [!TIP]\n> > Inner')).toContain(
      `<div class="markdown-alert-content">${tip}</div>`
    )
    expect(render('> > [!TIP]\n> > Inner')).toBe(`<blockquote>\n${tip}</blockquote>\n`)
    expect(render('- > [!TIP]\n  > Inner')).toBe(`<ul>\n<li>${tip}</li>\n</ul>\n`)
  })

  it('works next to other marked extensions', () => {
    const shout: MarkedExtension = {
      extensions: [
        {
          name: 'shout',
          level: 'inline',
          start: source => source.indexOf('!!'),
          tokenizer(source) {
            const match = /^!!(?<word>\w+)!!/u.exec(source)
            return match
              ? { type: 'shout', raw: match[0], text: match.groups?.['word'] }
              : undefined
          },
          renderer: token => `<b>${String(token['text']).toUpperCase()}</b>`,
        },
      ],
      renderer: {
        blockquote: () => '<blockquote class="custom"></blockquote>\n',
      },
    }
    const marked = new Marked().use(shout).use(markedGitHubAlerts())

    expect(marked.parse('> [!NOTE]\n> Say !!hello!!\n\n> Plain', { async: false })).toBe(
      '<div class="markdown-alert markdown-alert-note">' +
        '<div class="markdown-alert-title"><span class="markdown-alert-icon"></span>Note</div>' +
        '<div class="markdown-alert-content"><p>Say <b>HELLO</b></p>\n</div>' +
        '</div>\n' +
        '<blockquote class="custom"></blockquote>\n'
    )
  })

  it('renders alerts when the caller runs walkTokens between lexer and parser', () => {
    const marked = new Marked().use(markedGitHubAlerts())
    // marked 6 reads the instance's extensions only when they are passed as options.
    const tokens = marked.lexer('> [!NOTE] Title\n> Body', marked.defaults)
    const { walkTokens } = marked.defaults
    if (walkTokens) {
      marked.walkTokens(tokens, walkTokens)
    }

    expect(marked.parser(tokens, marked.defaults)).toBe(render('> [!NOTE] Title\n> Body'))
  })

  it('gives the same result when one instance parses again', () => {
    const marked = new Marked().use(markedGitHubAlerts())
    const markdown = '> [!NOTE] Title\n> Body'
    const first = marked.parse(markdown, { async: false })

    marked.parse('> [!TIP]\n> Other', { async: false })

    expect(marked.parse(markdown, { async: false })).toBe(first)
  })

  it('renders nothing for a githubAlert token that is not an alert and renders the rest', () => {
    const marked = new Marked().use(markedGitHubAlerts())
    const notAnAlert: Tokens.Generic = { type: 'githubAlert', raw: '!!!x\n', text: 'x' }
    // marked 6 reads the instance's extensions only when they are passed as options.
    const after = marked.lexer('After', marked.defaults)

    expect(marked.parser([notAnAlert, ...after], marked.defaults)).toBe('<p>After</p>\n')
  })

  it('renders one alert when the extension is registered twice', () => {
    const marked = new Marked().use(markedGitHubAlerts()).use(markedGitHubAlerts())
    const markdown = '> [!NOTE] Use `npm ci`\n> Body'

    expect(marked.parse(markdown, { async: false })).toBe(
      '<div class="markdown-alert markdown-alert-note">' +
        '<div class="markdown-alert-title"><span class="markdown-alert-icon"></span>' +
        'Use <code>npm ci</code></div>' +
        '<div class="markdown-alert-content"><p>Body</p>\n</div>' +
        '</div>\n'
    )
  })

  it('exports the extension as the default export', () => {
    expect(defaultExport).toBe(markedGitHubAlerts)
  })
})
