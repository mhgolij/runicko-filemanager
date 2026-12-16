# runicko-filemanager

A React file manager and media picker for applications that store files on their own backend. Browse folders in grid or list view, preview images, search and sort paginated results, drag files in to upload them, and rename, move or delete items.

[Runicko documentation](https://runicko.com/en/docs/filemanager)

[Quick start](#quick-start) · [Storage adapter](#storage-adapter) · [Configuration](#configuration) · [Laravel Blade](#laravel-blade-with-vite) · [Local demo](#local-demo)

## Quick start

Install the package in an application with React and React DOM 18.2.x or later in the 18.x series, or 19.x. The package ships ES modules, TypeScript declarations and compiled CSS. Import the stylesheet once. Tailwind is optional in the host app.

```sh
npm install runicko-filemanager
```

Pass a [storage adapter](#storage-adapter) to the provider. This example opens a file browser and lets the user choose a single image from the same disk.

```tsx
import {
  FileBrowser,
  FileManagerPickerHost,
  FileManagerProvider,
  type FileManagerAdapter,
  openFileManagerOnce,
} from 'runicko-filemanager'
import 'runicko-filemanager/styles.css'

export function Files({ adapter }: { adapter: FileManagerAdapter }) {
  return (
    <FileManagerProvider adapter={adapter} config={{ language: 'en', disks: [{ id: 'public', title: 'Files' }] }}>
      <FileBrowser type="file" disk="public" />
      <FileManagerPickerHost />
      <button
        type="button"
        onClick={() => openFileManagerOnce((url) => console.log(url), { type: 'image' })}
      >
        Choose image
      </button>
    </FileManagerProvider>
  )
}
```

Keep the adapter instance stable across renders by creating it outside the component or with `useMemo`. Each provider has its own React Query cache. To try the UI without a backend, run the [local demo](#local-demo).

## Picking files

Mount one `FileManagerPickerHost` inside the provider for programmatic calls. Both helpers default to images. Use `type: 'file'` for general files.

```tsx
import { openFileManager, openFileManagerOnce } from 'runicko-filemanager'

function chooseAvatar(setAvatar: (url: string) => void) {
  openFileManagerOnce(setAvatar, {
    mode: 'modal',
    title: 'Choose a profile picture',
    pickAfterUpload: true,
  })
}

function chooseAttachments(setFiles: (urls: string[]) => void) {
  openFileManager(setFiles, { type: 'file', multiple: true })
}
```

For an inline picker, render the browser inside the provider. The inline picker works without a picker host.

```tsx
<FileBrowser
  type="image"
  mode="picker"
  multiple
  onPick={(urls) => console.log(urls)}
  onCancelPick={() => console.log('Selection cancelled')}
/>
```

- `FileBrowser` requires `type` and defaults to `mode="page"` for file management. Use `className` to style its container.
- `onPick` and `openFileManager` return selections through a callback that receives a URL array. The callback for `openFileManagerOnce` receives one URL.
- Supply `onPickMedia` to receive `MediaPick[]` with the media ID, disk, path and URL. Without an enabled `registerMedia` method, the ID is `0`.
- Set `disk` to open a specific disk. With multiple disks and no explicit selection, the programmatic picker prompts the user to choose one.

### Picker appearance

The host defaults to a right-side drawer. Set defaults on the host and override them for individual calls using `OpenFileManagerOptions`.

```tsx
<FileManagerPickerHost mode="drawer" drawerSide="bottom" bodyClassName="picker-body" />
```

The picker supports `drawer` and `modal` modes. Drawer sides are `top`, `bottom`, `left` and `right`. Horizontal sides reverse in RTL layouts. Use `title` and `description` for text. The exported `FileManagerPickerProps` includes `className`, `overlayClassName`, `headerClassName`, `bodyClassName` and `browserClassName` for custom styles.

## Storage adapter

Implement `FileManagerAdapter` in your app. You control the routes, authentication and response mapping. Each method returns a promise. Throw an `Error` with a user-facing message when an operation fails. See the [Laravel example](#laravel-blade-with-vite) for all six required methods.

| Required method | Contract |
| --- | --- |
| `fetchItems` | Accept `BrowseParams` with file type, disk, working directory, page, sort order, view and keyword. Return `FileManagerItemsResponse`. |
| `uploadFiles` | Store the supplied `File[]` in `workingDir`. Return `FileManagerItem[]` for immediate selection or resolve without a value. |
| `createFolder` | Create `name` in `workingDir`. |
| `renameItem` | Rename `file` to `newName`. |
| `moveItems` | Move the names in `items` to `goToFolder`. |
| `deleteItems` | Remove the names in `items` from the current directory. |

A listing for a folder containing one image might look like this.

```json
{
  "working_dir": "/photos",
  "display": "grid",
  "paginator": { "current_page": 1, "per_page": 24, "total": 1 },
  "items": [
    {
      "name": "lake.jpg",
      "url": "/storage/photos/lake.jpg",
      "path": "photos/lake.jpg",
      "icon": "image",
      "is_file": true,
      "is_image": true,
      "time": 1735689600,
      "thumb_url": "/thumbnails/lake.jpg",
      "mimeType": "image/jpeg",
      "sizeBytes": 128000
    }
  ]
}
```

Use a browser-accessible `url` and a Unix timestamp in seconds or `null` for `time`. The optional `path` is the storage key for media registration. It defaults to the current directory plus the file name. Thumbnail, MIME type and size are optional metadata.

### Optional capabilities

| Adapter member | Behavior |
| --- | --- |
| `uploadCapabilities.cancel` | Enable cancellation and forward `signal` to the upload request. |
| `uploadCapabilities.conflict` | Handle duplicate names using `replace`, `keepBoth` or `skip`. |
| `uploadCapabilities.perFile` | Upload files separately so retries skip completed files. |
| `downloadItems` | Return `{ url, filename }` for the selection. |
| `copyItems` | Copy items to `destination` using the requested conflict policy. |
| `searchItems` | Support recursive search and filters. Return `results` containing `{ item, workingDir }` pairs and a `hasMore` flag. |
| `trash.list`, `trash.restore` | List deleted items and restore by ID with conflict handling. Implement soft deletion in `deleteItems`. |
| `queueZipExtract`, `fetchZipExtractStatus` | Implement both to enable ZIP extraction. Return `{ job, message }` when queuing and poll by numeric job ID. |
| `registerMedia` | Register a file and return `{ mediaId, disk, path, url }`. |
| `fetchDiskUsage(disk)` | Return `{ usedBytes, totalBytes }` for the storage bar. Omit capacity if unknown or return `null` when usage is unavailable. |

Call `onProgress?.(percent)` with values from 0 to 100 during file or archive uploads.

## Configuration

Pass a `FileManagerConfig` object to the provider. In this example, `createAdapter` is your own factory that connects the request helper to your backend.

```tsx
import { useMemo } from 'react'
import {
  createFileManagerFetch,
  FileBrowser,
  FileManagerPickerHost,
  FileManagerProvider,
  type FileManagerConfig,
} from 'runicko-filemanager'
import 'runicko-filemanager/styles.css'
import { createAdapter } from './file-manager-adapter'

export function Files({
  apiBaseUrl,
  withCredentials,
  config,
}: {
  apiBaseUrl?: string
  withCredentials?: boolean
  config?: FileManagerConfig
}) {
  const adapter = useMemo(
    () => createAdapter(createFileManagerFetch({ baseUrl: apiBaseUrl, withCredentials })),
    [apiBaseUrl, withCredentials],
  )

  return (
    <FileManagerProvider adapter={adapter} config={config}>
      <FileBrowser type="file" />
      <FileManagerPickerHost />
    </FileManagerProvider>
  )
}

// Example usage
<Files
  apiBaseUrl="/api/files"
  withCredentials={true}
  config={{
    disks: [{ id: 'uploads', title: 'Project files' }],
    defaultDisk: 'uploads',
    language: 'fa',
    searchCalendar: 'both',
    legacyZip: false,
    toastAutoClose: 4000,
  }}
/>
```

- With `baseUrl: '/api/files'`, `request('list')` targets `/api/files/list`. A leading slash starts at the origin root. Use an absolute base URL outside the browser.
- `withCredentials` maps to Fetch credentials mode `include` when true and `omit` when false. Leave it unset for normal Fetch behavior. Set authentication and CSRF headers in the adapter.
- The built-in disks are `s3` and `public`. The browser uses the explicit `disk`, then `defaultDisk`, then the first configured disk.
- `toastAutoClose` defaults to 4000 milliseconds. Set it to `false` to disable the timer.
- Set `legacyZip: false` to limit extraction to the current folder.

### File policy and permissions

Use `config.filePolicy` for shared defaults. Override individual fields on the browser or in a picker call.

```ts
import type { FileManagerConfig } from 'runicko-filemanager'

const config = {
  filePolicy: {
    accept: 'image/*,.pdf',
    maxFileBytes: 5_000_000,
    maxFiles: 3,
  },
  permissions: {
    upload: ({ disk }) => disk === 'uploads',
    delete: false,
    extractLegacyZip: false,
  },
} satisfies FileManagerConfig
```

- `accept` supports extensions, MIME types and wildcards. Limits apply to file selection and uploads, including drag and drop. `maxFiles` applies per upload batch and per selection.
- Return `sizeBytes` for existing files when enforcing size limits and `mimeType` for accurate MIME checks. For `pickAfterUpload`, return uploaded items with usable URLs and validation metadata. Otherwise users can pick files after the listing refreshes.
- File restrictions disable ZIP extraction by default. Enable `allowZipExtraction` only when the backend validates archive contents. Set `maxZipBytes` to limit archive size.
- Permissions accept booleans or predicates receiving `disk`, `type`, `mode` and `workingDir`. The initial directory is an empty string. Unspecified operations are allowed. See the exported `FileManagerOperation` union for all keys. Legacy extraction requires both extraction permissions.

Enforce access and file policies on the server for every request. These settings control the UI.

### Language and appearance

Set `language` to Persian (`fa`, default), English (`en`), Turkish (`tr`), Simplified Chinese (`zh`), German (`de`) or Brazilian Portuguese (`pt`). Regional codes such as `pt-PT` use the base translation and regional formatting. Override `locale` for number and date formatting or `direction` for layout.

Use `messages` to override translations. Preserve placeholders such as `{count}`. Custom languages fall back to English for missing keys.

```tsx
const config = {
  language: 'en',
  messages: {
    pickerTitle: 'Choose an attachment',
    selectedFiles: 'Attachments selected: {count}',
  },
} satisfies FileManagerConfig
```

Advanced search supports `searchCalendar: 'persian'`, `'gregorian'` or `'both'` (default). With both enabled, the initial calendar is Persian for Persian users and Gregorian otherwise.

Set `theme.appearance` to `light` or `dark` and update it when the application theme changes. Load any custom fonts in the host app. Define shared CSS variables on `:root` or `body` so dialogs can access them.

```tsx
import type { FileManagerTheme } from 'runicko-filemanager'

const fileManagerTheme: FileManagerTheme = {
  appearance: appTheme,
  fontFamily: 'Vazirmatn, sans-serif',
  colors: {
    primary: 'var(--app-primary)',
    primaryForeground: 'var(--app-on-primary)',
    background: 'var(--app-surface)',
    foreground: 'var(--app-text)',
    border: 'var(--app-border)',
  },
};

<FileManagerProvider adapter={adapter} config={{ theme: fileManagerTheme }}>
  <FileBrowser type="file" />
  <FileManagerPickerHost />
</FileManagerProvider>
```

## Laravel Blade with Vite

Mount the React picker inside a Blade form and store the selected URL in a hidden input. Install any missing dependencies.

```sh
npm install runicko-filemanager react react-dom
npm install -D @vitejs/plugin-react
```

Add the JSX entry to the existing Laravel input list and enable the React plugin in `vite.config.js`.

```js
import { defineConfig } from 'vite'
import laravel from 'laravel-vite-plugin'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [laravel(['resources/js/file-manager.jsx']), react()],
})
```

Place `@viteReactRefresh` before the first `@vite` directive. Pass the form action and API prefix (for example, `/admin/file-manager`) from the controller.

```blade

@viteReactRefresh
@vite('resources/js/file-manager.jsx')


<form method="POST" action="{{ $updateUrl }}">
    @csrf
    <input type="hidden" name="image_url" value="{{ old('image_url', $imageUrl ?? '') }}">

    <div id="runicko-files"
         data-api-base-url="{{ $fileManagerBaseUrl }}"
         data-language="{{ app()->getLocale() }}"></div>

    <button type="submit">Save</button>
</form>
```

In `resources/js/file-manager.jsx`, read the form token and notify listeners when the selection changes.

```jsx
import { createRoot } from 'react-dom/client'
import {
  createFileManagerFetch,
  FileManagerPickerHost,
  FileManagerProvider,
  openFileManagerOnce,
} from 'runicko-filemanager'
import 'runicko-filemanager/styles.css'
import { createLaravelAdapter } from './file-manager-adapter.js'

const mount = document.getElementById('runicko-files')
const form = mount?.closest('form')
const selectedUrl = form?.querySelector('input[name="image_url"]')
const csrfToken = form?.querySelector('input[name="_token"]')?.value

if (mount && selectedUrl && csrfToken) {
  const request = createFileManagerFetch({ baseUrl: mount.dataset.apiBaseUrl })
  const adapter = createLaravelAdapter(request, csrfToken)

  createRoot(mount).render(
    <FileManagerProvider
      adapter={adapter}
      config={{ language: mount.dataset.language, disks: [{ id: 'public', title: 'Files' }] }}
    >
      <FileManagerPickerHost />
      <button type="button" onClick={() => openFileManagerOnce((url) => {
        selectedUrl.value = url
        selectedUrl.dispatchEvent(new Event('change', { bubbles: true }))
      }, { type: 'image', disk: 'public' })}>
        Choose image
      </button>
    </FileManagerProvider>,
  )
}
```

Create `resources/js/file-manager-adapter.js` for a same-origin Laravel session.

```js
export function createLaravelAdapter(request, csrfToken) {
  async function post(path, data) {
    const headers = { Accept: 'application/json', 'X-CSRF-TOKEN': csrfToken }
    const isForm = data instanceof FormData
    if (!isForm) headers['Content-Type'] = 'application/json'

    const response = await request(path, {
      method: 'POST',
      headers,
      body: isForm ? data : JSON.stringify(data),
    })
    if (response.status === 204) return
    const payload = await response.json().catch(() => undefined)
    if (!response.ok) {
      throw new Error(payload?.message || `Request failed (${response.status})`)
    }
    return payload
  }

  return {
    fetchItems: (params) => post('list', params),
    createFolder: (input) => post('folders', input),
    renameItem: (input) => post('rename', input),
    moveItems: (input) => post('move', input),
    deleteItems: (input) => post('delete', input),
    uploadFiles: ({ type, workingDir, disk, files }) => {
      const data = new FormData()
      data.append('type', type)
      data.append('workingDir', workingDir)
      if (disk) data.append('disk', disk)
      for (const file of files) data.append('files[]', file)
      return post('upload', data)
    },
  }
}
```

Register the six POST routes under the configured prefix in `routes/web.php`. Return the [listing format](#storage-adapter) from `list` and an array of uploaded items or HTTP 204 from `upload`. Validate the submitted URL and the user's access to the file when saving the form.

For Livewire, add `wire:ignore` to the React mount if its parent re-renders and sync the change event with form state. Inertia React pages can render the components directly.

## Local demo

From the repository root, install dependencies and start the in-memory demo.

```sh
npm install
npm run demo
```

Open [the demo](http://127.0.0.1:4317). The command builds the package and starts a local server. No separate backend is required. Stop it with Ctrl+C. To use another port, run the following command.

```sh
RFM_DEMO_PORT=4318 npm run demo
```

Run `npm test` for adapter tests and `npm run build` to compile the package.

## Author and license

Created by [mhgolij](https://github.com/mhgolij). The [MIT-0 license](./LICENSE) allows commercial use, modification and redistribution without attribution.

Bug reports with reproduction steps, documentation improvements and pull requests are welcome.
