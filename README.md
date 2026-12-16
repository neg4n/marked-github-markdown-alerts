# marked-github-markdown-badges

<!-- promat:spec:badges top
config|style=flat-square
npm-downloads|package=marked-github-markdown-badges|period=year
github-license|repository=neg4n/marked-github-markdown-alerts
coverage|repository=neg4n/marked-github-markdown-alerts
static|label=dependencies|message=0|href="https://www.npmjs.com/package/marked-github-markdown-badges?activeTab=dependencies"
-->
<!-- promat:begin:badges top -->

<a href="https://www.npmjs.com/package/marked-github-markdown-badges"><picture><source media="(prefers-color-scheme: light)" srcset="https://img.shields.io/npm/dy/marked-github-markdown-badges?style=flat-square&color=f5f5f5&labelColor=e5e5e5" /><source media="(prefers-color-scheme: dark)" srcset="https://img.shields.io/npm/dy/marked-github-markdown-badges?style=flat-square&color=111111&labelColor=050505" /><img alt="Yearly npm downloads for the marked-github-markdown-badges library" src="https://img.shields.io/npm/dy/marked-github-markdown-badges?style=flat-square&color=111111&labelColor=050505" /></picture></a> <a href="https://github.com/neg4n/marked-github-markdown-alerts/blob/HEAD/LICENSE"><picture><source media="(prefers-color-scheme: light)" srcset="https://img.shields.io/github/license/neg4n/marked-github-markdown-alerts?style=flat-square&color=f5f5f5&labelColor=e5e5e5&label=license&logo=github&logoColor=111111" /><source media="(prefers-color-scheme: dark)" srcset="https://img.shields.io/github/license/neg4n/marked-github-markdown-alerts?style=flat-square&color=111111&labelColor=050505&label=license&logo=github&logoColor=f5f5f5" /><img alt="License information for neg4n/marked-github-markdown-alerts" src="https://img.shields.io/github/license/neg4n/marked-github-markdown-alerts?style=flat-square&color=111111&labelColor=050505&label=license&logo=github&logoColor=f5f5f5" /></picture></a> <a href="https://github.com/neg4n/marked-github-markdown-alerts/blob/badges/coverage.json"><picture><source media="(prefers-color-scheme: light)" srcset="https://img.shields.io/badge/dynamic/json?style=flat-square&color=f5f5f5&labelColor=e5e5e5&label=coverage&url=https%3A%2F%2Fraw.githubusercontent.com%2Fneg4n%2Fmarked-github-markdown-alerts%2Fbadges%2Fcoverage.json&query=%24.lines&suffix=%25" /><source media="(prefers-color-scheme: dark)" srcset="https://img.shields.io/badge/dynamic/json?style=flat-square&color=111111&labelColor=050505&label=coverage&url=https%3A%2F%2Fraw.githubusercontent.com%2Fneg4n%2Fmarked-github-markdown-alerts%2Fbadges%2Fcoverage.json&query=%24.lines&suffix=%25" /><img alt="Test coverage for neg4n/marked-github-markdown-alerts" src="https://img.shields.io/badge/dynamic/json?style=flat-square&color=111111&labelColor=050505&label=coverage&url=https%3A%2F%2Fraw.githubusercontent.com%2Fneg4n%2Fmarked-github-markdown-alerts%2Fbadges%2Fcoverage.json&query=%24.lines&suffix=%25" /></picture></a> <a href="https://www.npmjs.com/package/marked-github-markdown-badges?activeTab=dependencies"><picture><source media="(prefers-color-scheme: light)" srcset="https://img.shields.io/badge/dependencies-0-111111?style=flat-square&color=f5f5f5&labelColor=e5e5e5&label=dependencies&message=0" /><source media="(prefers-color-scheme: dark)" srcset="https://img.shields.io/badge/dependencies-0-111111?style=flat-square&color=111111&labelColor=050505&label=dependencies&message=0" /><img alt="dependencies: 0" src="https://img.shields.io/badge/dependencies-0-111111?style=flat-square&color=111111&labelColor=050505&label=dependencies&message=0" /></picture></a>

<!-- promat:end:badges top -->

Transform GitHub-style markdown alerts into HTML with [marked][marked]

> **Why this package over [marked-alert][alternative]?**  
> First of all, the mentioned extension is a great one and has been there for a while. Its design aims at GitHub's look out of the box: it ships GitHub's Octicon icons and renders the markup and class names GitHub uses (`markdown-alert`, `markdown-alert-title`), so a stylesheet written for GitHub's alerts makes them look like they do on github.com. It also lets you add alert types of your own next to the five GitHub ones.
>
> On the other hand, [neg4n/marked-github-markdown-alerts](https://github.com/neg4n/marked-github-markdown-alerts) is made for custom implementations. You choose the HTML element of the container, title, icon and content, each with its own class name, and write a custom title right in the Markdown (`> [!NOTE] Custom title`). It ships no icons and no CSS, and renders the same markup as its sibling [remark-github-markdown-alerts][remark-plugin], so one stylesheet styles both.

## Features

- 🎯 **GitHub compatibility** - Renders `[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]`, and `[!CAUTION]` alerts
- 🧩 **Rendered by marked** - Alert titles and content go through marked, so inline formatting, lists, code blocks and your other marked extensions keep working inside alerts
- 🛡️ **100% test coverage** - Coverage thresholds fail the test run below 100%
- 🔧 **Maximum extensibility** - Configure HTML elements, class names, and custom icons per alert type
- 🎨 **Unstyled by default** - No opinionated CSS, works with any design system
- 🔁 **Same markup as [remark-github-markdown-alerts][remark-plugin]** - Switch between marked and unified without touching your CSS
- 📦 **TypeScript support** - Batteries included with typed HTML tags and more
- 🪶 **Zero dependencies** - `marked` (6 to 18) is the only peer dependency, and the package ships both ESM and CJS builds

## Installation

<!-- promat:spec:install install
config|from=package.json
-->
<!-- promat:begin:install install -->

```sh
npm install marked-github-markdown-badges
```

<details>
<summary>pnpm, yarn, bun</summary>

```sh
pnpm add marked-github-markdown-badges
```

```sh
yarn add marked-github-markdown-badges
```

```sh
bun add marked-github-markdown-badges
```

</details>

<!-- promat:end:install install -->

`marked` is a peer dependency (versions 6 to 18). Install it too if your project does not have it yet.

## Usage

### With a `Marked` instance

```ts
import { Marked } from 'marked'
import { markedGitHubAlerts } from 'marked-github-markdown-badges'

const marked = new Marked().use(markedGitHubAlerts())

const markdown = `
> [!NOTE]
> This is a note alert with some important information.

> [!WARNING] Custom title
> This is a warning with a custom title.
`

console.log(marked.parse(markdown))
```

### With the global `marked`

```ts
import { marked } from 'marked'
import { markedGitHubAlerts } from 'marked-github-markdown-badges'

marked.use(markedGitHubAlerts())

console.log(marked.parse('> [!IMPORTANT]\n> Critical information here!'))
```

The extension also works with `async: true`, `breaks: true` and the rest of marked's options:

```ts
import { Marked } from 'marked'
import { markedGitHubAlerts } from 'marked-github-markdown-badges'

const marked = new Marked({ async: true, breaks: true }).use(markedGitHubAlerts())

console.log(await marked.parse('> [!TIP]\n> First line\n> Second line'))
```

### With `marked.lexer` and `marked.parser`

marked runs `walkTokens` only inside `parse()`, so `marked.parser(marked.lexer(markdown))` renders alerts as regular blockquotes. Run the extensions' `walkTokens` on the tokens between the two calls:

```ts
import { marked } from 'marked'
import { markedGitHubAlerts } from 'marked-github-markdown-badges'

marked.use(markedGitHubAlerts())

const tokens = marked.lexer('> [!NOTE]\n> Rendered from tokens.')
const { walkTokens } = marked.defaults
if (walkTokens) {
  marked.walkTokens(tokens, walkTokens)
}

console.log(marked.parser(tokens))
```

### With custom icons

```ts
import { Marked } from 'marked'
import { markedGitHubAlerts } from 'marked-github-markdown-badges'

const noteIcon = `<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
  <path fill="currentColor" d="M8 16A8 8 0 1 1 8 0a8 8 0 0 1 0 16zM8.93 6.588l-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533L8.93 6.588zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0z"/>
</svg>`

const marked = new Marked().use(
  markedGitHubAlerts({
    alerts: {
      note: {
        iconElementHtml: noteIcon,
      },
    },
  })
)

console.log(marked.parse('> [!NOTE]\n> Alert with a custom SVG icon'))
```

> [!WARNING]
> `iconElementHtml` is inserted into the output as given. Pass only HTML you trust, never user input. Class names are HTML-escaped. A custom title is Markdown like the rest of the document, so marked outputs HTML in a title the same way it outputs HTML in a paragraph.

## Alert Types

```markdown
> [!NOTE]
> Information that users should know.

> [!TIP]
> Helpful advice for better results.

> [!IMPORTANT]
> Key information for success.

> [!WARNING]
> Urgent information to avoid problems.

> [!CAUTION]
> Risks or negative outcomes.
```

The marker has to be uppercase and be the first content of the blockquote, with up to four spaces or a tab between `>` and the marker. With five or more spaces, Markdown reads the line as an indented code block. Any other blockquote stays a regular `<blockquote>`.

### Custom Titles

```markdown
> [!NOTE] Custom title
> Content with custom title.

> [!WARNING] Breaking Changes
> This version has breaking changes.

> [!TIP] Run `npm ci` for **reproducible** installs
> It installs the exact versions from the lockfile.
```

Without a custom title, the title is the alert type: `Note`, `Tip`, `Important`, `Warning` or `Caution`. A custom title is inline Markdown that marked renders, so the last example's title becomes `Run <code>npm ci</code> for <strong>reproducible</strong> installs`. It has to fit on the marker line: if markup that starts there continues on the next line (`> [!NOTE] *a` followed by `> b*`), the blockquote stays a regular `<blockquote>`.

## Configuration

The extension accepts an options object with the following sections:

### 🎛️ Global Configuration (`defaultConfig`)

Applied to all alert types unless overridden:

```ts
import { Marked } from 'marked'
import { markedGitHubAlerts, type MarkedGitHubAlertsOptions } from 'marked-github-markdown-badges'

const options: MarkedGitHubAlertsOptions = {
  defaultConfig: {
    // 🎨 CSS Class Names
    classNames: {
      container: 'alert', // Main wrapper class
      icon: 'alert-icon', // Icon container class
      title: 'alert-title', // Title/header class
      content: 'alert-content', // Content body class
    },

    // 🏗️ HTML Elements
    tags: {
      container: 'section', // Wrapper element
      icon: 'i', // Icon element
      title: 'h3', // Title element
      content: 'div', // Content element
    },

    // 🔧 Custom Icon
    iconElementHtml: '🔔', // Default icon HTML
  },
}

const marked = new Marked().use(markedGitHubAlerts(options))

console.log(marked.parse('> [!TIP]\n> Global configuration applies to every alert.'))
```

### 🎯 Alert-Specific Configuration (`alerts`)

Override settings for individual alert types:

```ts
import { Marked } from 'marked'
import { markedGitHubAlerts, type MarkedGitHubAlertsOptions } from 'marked-github-markdown-badges'

const options: MarkedGitHubAlertsOptions = {
  alerts: {
    note: {
      iconElementHtml: '<svg viewBox="0 0 16 16"></svg>',
      classNames: {
        container: 'note-container',
        icon: 'note-icon',
      },
    },
    warning: {
      tags: {
        container: 'aside',
        title: 'h4',
      },
    },
  },
}

const marked = new Marked().use(markedGitHubAlerts(options))

console.log(marked.parse('> [!NOTE]\n> A note.\n\n> [!WARNING]\n> A warning.'))
```

### 📋 Configuration Reference

#### Extension Options

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `defaultConfig` | `PartialDeep<AlertConfig>` | See below | Global configuration for all alerts |
| `alerts` | `AlertsConfig` | `{}` | Alert-specific configuration overrides |

#### Default Configuration Options

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| **CSS Classes** | | | |
| `classNames.container` | `string` | `'markdown-alert'` | Main alert container class, also used as the prefix of the type class (`markdown-alert-note`) |
| `classNames.icon` | `string` | `'markdown-alert-icon'` | Icon element class |
| `classNames.title` | `string` | `'markdown-alert-title'` | Title/header class |
| `classNames.content` | `string` | `'markdown-alert-content'` | Content body class |
| **HTML Elements** | | | |
| `tags.container` | `HtmlElement` | `'div'` | Alert wrapper element |
| `tags.icon` | `HtmlElement` | `'span'` | Icon container element |
| `tags.title` | `HtmlElement` | `'div'` | Title/header element |
| `tags.content` | `HtmlElement` | `'div'` | Content body element |
| **Customization** | | | |
| `iconElementHtml` | `string` | `''` | Custom icon HTML/emoji, inserted as given |

#### Alert-Specific Overrides

| Property | Type | Description |
|----------|------|-------------|
| `alerts.note` | `PartialDeep<AlertConfig>` | Override config for `[!NOTE]` alerts |
| `alerts.tip` | `PartialDeep<AlertConfig>` | Override config for `[!TIP]` alerts |
| `alerts.important` | `PartialDeep<AlertConfig>` | Override config for `[!IMPORTANT]` alerts |
| `alerts.warning` | `PartialDeep<AlertConfig>` | Override config for `[!WARNING]` alerts |
| `alerts.caution` | `PartialDeep<AlertConfig>` | Override config for `[!CAUTION]` alerts |

> [!TIP]
> Alert-specific configurations merge with `defaultConfig`, which merges with the defaults above, so you only need to specify the properties you want to override.

## Output

With the default configuration, `> [!NOTE]` followed by `> Your content here` renders this markup (indented here for reading):

```html
<div class="markdown-alert markdown-alert-note">
  <div class="markdown-alert-title">
    <span class="markdown-alert-icon"></span>
    Note
  </div>
  <div class="markdown-alert-content">
    <p>Your content here</p>
  </div>
</div>
```

The alert's elements and class names are the same as the HTML mode output of [remark-github-markdown-alerts][remark-plugin], so one stylesheet styles both. marked renders what is inside the content element and puts a newline after each block element, such as `</p>`.

### Styling

Nothing is styled by default. A small stylesheet to start from:

```css
.markdown-alert {
  margin-bottom: 1rem;
  padding: 0.5rem 1rem;
  border-left: 0.25em solid var(--alert-color);
}

.markdown-alert-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
  color: var(--alert-color);
}

/* The icon element is empty until you set `iconElementHtml`. */
.markdown-alert-icon:empty {
  display: none;
}

.markdown-alert-note { --alert-color: #0969da; }
.markdown-alert-tip { --alert-color: #1a7f37; }
.markdown-alert-important { --alert-color: #8250df; }
.markdown-alert-warning { --alert-color: #9a6700; }
.markdown-alert-caution { --alert-color: #d1242f; }
```

## Contributors

<!-- promat:spec:contributors people
config|repository=neg4n/marked-github-markdown-alerts
-->
<!-- promat:begin:contributors people -->

[![Contributors to neg4n/marked-github-markdown-alerts](https://contrib.rocks/image?repo=neg4n%2Fmarked-github-markdown-alerts)](https://github.com/neg4n/marked-github-markdown-alerts/graphs/contributors)

<!-- promat:end:contributors people -->

## License

<!-- promat:spec:license legal
config|license=MIT|holder="Igor Klepacki, trading as Enfour Digital"|since=2025
-->
<!-- promat:begin:license legal -->

Released under the [MIT](LICENSE) license. Copyright © 2025–2026 Igor Klepacki, trading as Enfour Digital.

<!-- promat:end:license legal -->

[marked]: https://github.com/markedjs/marked
[remark-plugin]: https://github.com/neg4n/remark-github-markdown-alerts
[alternative]: https://github.com/bent10/marked-extensions/tree/main/packages/alert
