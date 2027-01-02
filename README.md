<p align="center">
  <img src="brand/icon.svg" width="128" height="128" alt="curiobox">
</p>

<h1 align="center">curiobox</h1>

<p align="center">English | <a href="README.zh-TW.md">繁體中文</a></p>

<p align="center">
  <a href="https://github.com/xjin9612/curiobox/actions/workflows/ci.yml"><img src="https://github.com/xjin9612/curiobox/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="License: MIT"></a>
</p>

curiobox is a library of native web components. Pick a component and copy its files: there is no package to install and nothing to build.

The gallery, the sample data and the text built into the components, such as button labels and screen reader names, are in Traditional Chinese.

![Gallery: components laid out as a wall, each one ready to play with](docs/screenshots/home.png)

- **Components**: forms, navigation, charts, layout, AI chat and motion effects.
- **Looks**: common components such as buttons, switches and inputs each come in several styles. Looks with the same name belong to one style, so they can be used as a set.
- **Full-page examples**: an operations dashboard, a dense admin page, a widget wall, a day planner, and a shipping desk where part of the service is down. Edit them directly.
- **Palettes**: every palette has a light and a dark version and changes only the colors of the components. You can preview it on the whole gallery.
- **Design styles**: each with a palette, a breakdown, CSS and AI prompts.
- **Rules**: each rule switches between "not done" and "done", so you can try the difference yourself.
- **Motion and layout recipes**: native code and interaction principles.
- **AI skill**: lets an AI assistant pick and use all of the above.

![Looks page: one switch in several styles](docs/screenshots/looks.png)

## Browse the gallery

Open it [online](https://xjin9612.github.io/curiobox/), or download this repository, start the local server in its folder and open <http://localhost:8000>:

```
python3 tools/serve.py
```

Opening `index.html` directly in a browser also works, but the page cannot show source code that way.

The gallery opens as a wall of components that you can use right there; press 「換一批」 to shuffle it. Search understands common names in Chinese and English, such as dropdown or modal, and you can browse by purpose. Every tile has a copy button; click a name to adjust its options and see the source code and the AI prompt.

## Use it in your page

1. Copy `effects/core.js`, `components/ui.js` and the component files you need into your project, and keep the folder structure.
2. State whether the page is light or dark, then load the files in order and write the tag. Without it, components are dark and hard to read on a light page:

```html
<style>:root { --curio-scheme: light; color-scheme: light; }</style>
<script src="effects/core.js"></script>
<script src="components/ui.js"></script>
<script src="components/select.js"></script>
<curio-select label="Delivery" options="Morning,Afternoon,Evening"></curio-select>
```

Effects in `effects/` only need `core.js`. The comment at the top of each file lists its attributes, data format and events (Traditional Chinese).

### In a form

Every component that takes input works inside `<form>`. Add `name` and it is submitted; `required`, reset and `<label for>` work as they do for the browser's own fields:

```html
<script src="components/button.js"></script>
<form action="/orders" method="post">
  <curio-select name="slot" label="Delivery" options="Morning,Afternoon,Evening" required></curio-select>
  <curio-button type="submit">Send</curio-button>
</form>
```

### Choose a look

Load one more file for the look, then name it with `look`:

```html
<script src="components/button.js"></script>
<script src="looks/button/industrial.js"></script>
<curio-button look="industrial" kind="second" icon="mail">Send</curio-button>
```

| Purpose | Component | Purpose | Component |
|---|---|---|---|
| Button | `button` | Tabs | `tabs` |
| Switch | `switch` | Checkbox and radio | `choice` |
| Slider | `slider` | Input | `field` |
| Progress | `progress` | Card | `card` |
| Menu | `menu` | Notification | `notice` |

### Start from a full page

`examples/dashboard.html` is a complete operations dashboard: changing the date updates every card together, cards can be dragged, and phones get a single column. Replace the sample data in the file with your own. For a page with a lot of data that stays open all day, start from `examples/admin.html`: sections are separated by a single line and everything fits on one screen. The layout rules are in [skill/layout.md](skill/layout.md) (Traditional Chinese).

![Operations dashboard example: metric cards, time series, shares, funnel, ranking, gauge and order table](docs/screenshots/dashboard.png)

### Use your own data

Without data, a component shows sample content. Set `el.items`, `el.data`, `el.labels` or `el.text` and it updates by itself:

```html
<script src="components/series.js"></script>
<curio-series label="Revenue" unit="USD"></curio-series>
<script>
  const chart = document.querySelector('curio-series');
  chart.labels = ['11/1', '11/2', '11/3'];
  chart.data = [['This period', '#8ab6ff', [42000, 45800, 51200]]];
</script>
```

You can also write it inside the tag:

```html
<script src="components/kanban.js"></script>
<curio-kanban>
  <script type="application/json">{ "items": [["To do", ["Redesign login"]], ["Done", []]] }</script>
</curio-kanban>
```

### Change the colors

Components without a look read these CSS variables. Set them on `:root` or on any wrapper:

| Variable | Purpose |
|---|---|
| `--curio-ink`, `--curio-muted` | Text, secondary text |
| `--curio-accent`, `--curio-on-accent` | Accent color, text on the accent color |
| `--curio-surface`, `--curio-surface-2` | Inset surface, lighter inset surface. On a colored background, use translucent white such as `rgb(255 255 255/.5)` |
| `--curio-field` | Input background |
| `--curio-line`, `--curio-edge` | Thin lines, borders of controls |
| `--curio-pane`, `--curio-blur` | Glass color, blur amount |
| `--curio-danger` | Errors and deletion |
| `--curio-scheme` | `dark` (default) or `light`; `light dark` follows the system |

Most components are frosted glass and need a background with light or an image behind them to look right. For the light version, add the line below to the page. Looks (`look`) carry their own colors and do not change with it:

```css
:root { --curio-scheme: light; color-scheme: light }
```

For ready-made colors, every palette at the top of 「設計風格」 in the gallery can be copied as CSS. To make one from a photo you like, use 「照片配色」 in the same section; the photo never leaves your browser. If you already have an accent color, this tool works out 11 steps and shows which step light and dark pages use for backgrounds, borders, solid fills and text:

```
node tools/ramp.mjs '#2f6fe4'
```

With `fixed`, `tabbar`, `dirtybar`, `toasts` and `speeddial` stick to the edge of the screen. Add `viewport-fit=cover` to the page's `viewport` so that they stay clear of the notch and the gesture area on phones.

Components add their own glass background. Inside your own panel, add `plain` to the tag to remove it.

## For AI assistants

Build the skill and put it in your assistant's skill folder:

```
node tools/build-skill.mjs
```

The output is in `dist/curiobox/`: instructions, commands to search for and fetch components, and a copy of the library. The instructions are in Traditional Chinese.

The finished page can be checked for leftover sample content, low contrast, horizontal scrolling on phones, cards inside cards, skipped heading levels and too many attention-seeking effects. It needs Chrome, Edge or Chromium on your computer, and only reports without changing files:

```
python3 dist/curiobox/scripts/curiobox.py check page.html
```

## Browser support

Automated tests run in Chromium only; Firefox and Safari have not been verified. When the system asks for reduced motion or reduced transparency, animations are turned off or glass becomes solid.

## Development

Adding components, looks and styles, testing and releasing are described in [CONTRIBUTING.md](CONTRIBUTING.md) (Traditional Chinese).

## License

[MIT](LICENSE)
