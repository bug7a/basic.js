# The components of this copy

Made by `_make-standalone.sh` of js-components from the sources in `_sources.txt`: do not edit it, run the script
again. For each component: its params (a param left out takes its default), the functions of the object it
returns, its style packages (`styleName`) and the functions of the component that its header names. The
examples and the details are in the header of its source (`comp/<name>.js` of js-components).

## Tabs

`comp/tabs.js` v26.12

Params:

- `key: "0"`: Your name for this object: read it in a callback (self.key)
- `width: "auto"`
- `height: "auto"`
- `tabs: []`: [{ key, text, iconFile, count, badge, disabled, closable, selectedColor, selectedTextColor, selectedIconFile }] or ["A", "B"]
- `value: null`: Key of the active tab. null: the first enabled tab.
- `variant: "underline"`: "underline", "pill" (Only at create time)
- `vertical: 0`: 1: Tabs are stacked. (Only at create time)
- `fullWidth: 0`: 1: Tabs share the bar width equally. (Only at create time)
- `closable: 0`: 1: Every tab has a close (x) button. (A tab can also set its own "closable".)
- `addButton: 0`: 1: "+" button at the end of the bar.
- `showArrows: "auto"`: "auto": Arrow buttons when the tabs do not fit. 0: Never.
- `panels: 0`: 1: A content Box for every tab. (Only at create time)
- `panelHeight: "auto"`: Height of the panels area. Ex: 300 or "auto" (grows with the content)
- `useScrollBar: 1`: panelHeight a number: basic/scroll-bar.js on a taller panel (when it is loaded before). 0: no bar.
- `barWidth: 200`: vertical + panels: Width of the tab bar. (The panels take the rest.)
- `scale: null`: Multiplies every size. null: basic.uiScale (1, or 1 / page.zoom on a fitted page). (Only at create time)
- `enabled: 1`
- `ariaLabel: "Tabs"`
- `onChange: function (self)`: self.value, self.previousValue, self.getActiveTab()
- `onReselect: function (self)`: A click (or Enter / Space) on the active tab: self.value
- `onClose: function (self, tab)`: Return false to keep the tab.
- `onAdd: function (self)`
- `styleName: "light"`: "light" ("classic": its old name), "modern", "dark", "minimal", "minimalDark" or a name added to Tabs.styles
- `style: { bar, pillBar, tab, tabHover, tabActive, pillActive, tabDisabled, indicator, pillIndicator, icon, count, badge, close, addButton, arrow, focus, panel, scrollBar, disabled }`: Light style package (default)

Functions: `setValue(value, silent = 0)`, `getValue()`, `getActiveTab()`, `getTab(key)`, `getTabs()`, `getIndex(key = box.value)`, `setTabs(tabs, silent = 1)`, `addTab(tab, index = -1, silent = 1)`, `removeTab(key, silent = 0)`, `updateTab(key, changes)`, `setCount(key, count)`, `setBadge(key, badge = 1)`, `setTabEnabled(key, enabled)`, `setEnabled(enabled)`, `getPanel(key = box.value)`, `startPanel(key)`, `endPanel()`, `setPanelContent(key, createContent)`, `refresh()`, `focus()`

Style packages: `light`, `modern`, `dark`, `classic`, `minimal`, `minimalDark`

## Toast

`comp/toast.js` v26.12

Params:

- `key: ""`: Same key: updates the visible toast.
- `type: "info"`: "success", "error", "warning", "info", "loading"
- `titleText: ""`
- `messageText: ""`
- `allowHtml: 0`: 0: titleText and messageText are shown as text. 1: As HTML (use only your own texts).
- `duration: null`: ms. null: Toast.options.durations[type]. 0: Stays until it is closed.
- `closable: 1`: 1: Close button
- `showProgress: 1`: 1: Time bar
- `pauseOnHover: 1`
- `action: null`: { text: "Undo", onClick: function (toast) {} } onClick returns false: the toast stays open.
- `position: null`: null: Toast.options.position
- `theme: null`: null: Toast.options.theme
- `scale: null`: every size multiplied (Ex: 1.5). null: Toast.options.scale
- `onClick: null`: function (toast) {} Click on the toast (not on the buttons)
- `onClose: function (self, reason)`: reason: "timeout", "close", "action", "limit", "api"
- `style: { card, icon, texts, title, message, action, close, progress }`: (its sizes are px, multiplied by scale)

Functions: `update(values = {})`, `bump()`, `close(reason = "api")`

Of the component: `Toast.show(params = {})`, `Toast.success(message, params = {})`, `Toast.error(message, params = {})`, `Toast.promise(promise, texts = {}, params = {})`, `Toast.setOptions(values = {})`

## WebView

`comp/web-view.js` v26.12

Params:

- `key: "0"`
- `width: 400`
- `height: 300`
- `url: ""`: "": Nothing is loaded (placeholder is shown)
- `htmlText: ""`: HTML text instead of a URL (srcdoc). NOTE: Not "html": that is the innerHTML setter of a basic.js Box.
- `ariaLabel: "Web view"`: the name a screen reader says (the title of the iframe)
- `sandbox: null`: null: No sandbox. Ex: "allow-scripts allow-same-origin allow-forms allow-popups"
- `allow: ""`: Ex: "fullscreen; clipboard-write"
- `referrerPolicy: ""`: Ex: "no-referrer"
- `lazy: 0`: 1: The browser loads the page when the box is near the screen. (loading="lazy")
- `scale: 1`: 0.5: The page is shown at half size (scaled preview). NOTE: Not "zoom": basic.js uses it for the page.
- `interactive: 1`: 0: The page can not be clicked or scrolled. (Preview)
- `autoHeight: 0`: 1: The box height follows the page height. (Same origin pages only)
- `toolbar: 0`: 1: A bar with the URL, reload and "open in a new tab" buttons (Only at create time)
- `showLoading: 1`: 1: Spinner until the page is loaded
- `emptyText: "No page"`: Shown when nothing is loaded
- `loadTimeout: 0`: Seconds. 0: No timeout. Ex: 15 -> onTimeout is called when the page is not loaded in 15 seconds.
- `onLoad: function (self)`
- `onError: function (self)`: Same origin URL of load() that could not be loaded (the browser shows its error page)
- `onTimeout: function (self)`
- `onMessage: function (self, data, event)`: Messages from the page (window.parent.postMessage)
- `onClick: function (self)`: interactive: 0 -> click on the cover
- `style: { box, loading, placeholder, error, toolbar }`

Functions: `load(url)`, `loadHtml(html)`, `reload()`, `clear()`, `getWindow()`, `getDocument()`, `postMessage(data, targetOrigin = "*")`, `getIframe()`, `setScale(scale)`, `setInteractive(interactive)`, `setAutoHeight(autoHeight)`, `showError(text)`, `hideError()`, `isLoadingPage()`

