# runicko-filemanager

مرورگر و انتخاب‌گر فایل چندزبانه برای React، با شش زبان داخلی. این پکیج نمایش شبکه‌ای و فهرستی، جست‌وجو، مرتب‌سازی، صفحه‌بندی، آپلود با نمایش پیشرفت، ساخت پوشه، تغییر نام، جابه‌جایی، حذف و صف استخراج ZIP را فراهم می‌کند.

## اجرای دمو

از ریشهٔ مخزن، وابستگی‌ها را نصب کنید و دمو را اجرا کنید.

```sh
npm install
npm run demo
```

این دستور پکیج را می‌سازد و سرور محلی را راه می‌اندازد. در مرورگر [http://127.0.0.1:4317](http://127.0.0.1:4317) را باز کنید. دمو از آداپتر درون‌حافظه‌ای استفاده می‌کند و به بک‌اند جداگانه نیاز ندارد. برای توقف سرور `Ctrl+C` را بزنید.

اگر پورت پیش‌فرض اشغال است، پورت دیگری تعیین کنید.

```sh
RFM_DEMO_PORT=4318 npm run demo
```

## شروع

برای استفاده از پکیج، آن را در برنامهٔ React نصب کنید. React و React DOM نسخهٔ ۱۸.۲ یا ۱۹ باید در برنامهٔ میزبان نصب باشند.

```sh
npm install runicko-filemanager
```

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
    <FileManagerProvider adapter={adapter}>
      <FileBrowser type="file" disk="public" />
      <FileManagerPickerHost />
      <button
        type="button"
        onClick={() => openFileManagerOnce((url) => console.log(url), { type: 'image' })}
      >
        انتخاب تصویر
      </button>
    </FileManagerProvider>
  )
}
```

نمونهٔ adapter را بیرون از رندر یا با `useMemo` بسازید. هر Provider کش React Query مستقل خودش را دارد. برای انتخاب برنامه‌ای، `FileManagerPickerHost` را یک‌بار در اپلیکیشن نصب کنید. برای انتخاب‌گر توکار از `<FileBrowser type="image" mode="picker" onPick={callback} />` استفاده کنید. برای چند انتخاب، `multiple` را فعال کنید. برای ثبت در کاتالوگ رسانه و دریافت `MediaPick[]`، `onPickMedia` را ارسال کنید.

### نمایش انتخاب‌گر تصویر

برای تعیین ظاهر پیش‌فرض، تنظیمات را به همان `FileManagerPickerHost` داخل Provider بدهید. حالت پیش‌فرض `drawer` است. هر گزینه‌ای که به `openFileManagerOnce` یا `openFileManager` بدهید فقط برای همان بار جایگزین مقدار پیش‌فرض می‌شود.

```tsx
<FileManagerPickerHost mode="drawer" drawerSide="bottom" bodyClassName="picker-body" />
```

```tsx
// نمایش مودال برای تصویر پروفایل
openFileManagerOnce(setAvatar, {
  mode: 'modal',
  title: 'انتخاب تصویر پروفایل',
  description: 'یک تصویر انتخاب کنید.',
  className: 'avatar-dialog',
})

// انتخاب چند تصویر با تنظیمات پیش‌فرض دراور
openFileManager(setGallery, { multiple: true })
```

گزینهٔ `drawerSide` برای دراور مقادیر `top`، `bottom`، `left` و `right` را می‌پذیرد. در چیدمان راست‌به‌چپ جای `left` و `right` معکوس می‌شود. مقدار پیش‌فرض `right` است.

برای تنظیم ظاهر از `className` برای پنجره، `overlayClassName` برای پس‌زمینه، `headerClassName` برای سربرگ، `bodyClassName` برای محتوا و `browserClassName` برای مرورگر فایل استفاده کنید. کلاس‌های سفارشی را در CSS برنامه تعریف کنید. نوع این تنظیمات با نام `FileManagerPickerProps` از پکیج قابل دریافت است.

### گزینه‌های مرورگر و انتخاب‌گر

| گزینه | کاربرد |
| --- | --- |
| `type` | در `FileBrowser` الزامی است و `file` یا `image` می‌پذیرد. انتخاب‌گر برنامه‌ای به‌طور پیش‌فرض `image` است. |
| `mode` | برای `FileBrowser`، حالت مدیریت `page` یا انتخاب توکار `picker` است. حالت پیش‌فرض `page` است. |
| `disk` | دیسک را صریحاً تعیین می‌کند. اگر انتخاب‌گر برنامه‌ای بدون دیسک باز شود و چند دیسک موجود باشد، کاربر دیسک را انتخاب می‌کند. |
| `multiple` | انتخاب چند فایل را فعال می‌کند. |
| `filePolicy` و `pickAfterUpload` | محدودیت‌های فایل و انتخاب پس از آپلود را تنظیم می‌کنند. |
| `onPick` | در مرورگر توکار آرایهٔ URLها را دریافت می‌کند. `openFileManager` هم آرایه و `openFileManagerOnce` یک URL به callback می‌دهد. |
| `onPickMedia` | آرایهٔ `MediaPick[]` را دریافت می‌کند. |
| `onCancelPick` و `className` | در `FileBrowser` به‌ترتیب callback لغو انتخاب و کلاس CSS مرورگر هستند. |

## استفاده در Laravel Blade با Vite

در صفحهٔ Blade می‌توانید فقط فایل‌منیجر را با React رندر کنید و بقیهٔ صفحه و فرم را در Blade نگه دارید. در پروژهٔ Laravel پکیج و React را نصب کنید. اگر React و افزونهٔ آن از قبل در پروژه تنظیم شده‌اند، از همان تنظیمات استفاده کنید.

```sh
npm install runicko-filemanager react react-dom
npm install -D @vitejs/plugin-react
```

در `vite.config.js`، ورودی `resources/js/file-manager.jsx` را به ورودی‌های افزونهٔ Laravel اضافه کنید و `react()` را فعال کنید. در layout، دستور `@viteReactRefresh` را پیش از اولین `@vite` بگذارید. [راهنمای Vite در Laravel](https://laravel.com/framework/docs/vite#react)

```js
import { defineConfig } from 'vite'
import laravel from 'laravel-vite-plugin'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [laravel(['resources/js/file-manager.jsx']), react()],
})
```

در View مربوط به فرم، یک محل برای رندر فایل‌منیجر و یک فیلد برای URL انتخاب‌شده قرار دهید. در این مثال، `$fileManagerBaseUrl` پیشوند مسیرهای بک‌اند، مثل `/admin/file-manager`، و `$updateUrl` آدرس ارسال فرم است. هر دو را از کنترلر به View بدهید.

```blade
{{-- در layout، پیش از اولین @vite --}}
@viteReactRefresh
@vite('resources/js/file-manager.jsx')

{{-- در محتوای صفحه --}}
<form method="POST" action="{{ $updateUrl }}">
    @csrf
    <input type="hidden" name="image_url" value="{{ old('image_url', $imageUrl ?? '') }}">

    <div id="runicko-files"
         data-api-base-url="{{ $fileManagerBaseUrl }}"
         data-language="{{ app()->getLocale() }}"></div>

    <button type="submit">ذخیره</button>
</form>
```

فایل `resources/js/file-manager.jsx` تنظیمات را از Blade می‌خواند و URL تصویر انتخاب‌شده را در فیلد فرم می‌گذارد. `FileManagerPickerHost` را یک بار در همین ریشهٔ React قرار دهید. برای نمایش مرورگر کامل روی صفحه، می‌توانید `<FileBrowser type="file" />` را هم داخل همان Provider رندر کنید.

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
      config={{ language: mount.dataset.language, disks: [{ id: 'public', title: 'فایل‌ها' }] }}
    >
      <FileManagerPickerHost />
      <button type="button" onClick={() => openFileManagerOnce((url) => {
        selectedUrl.value = url
        selectedUrl.dispatchEvent(new Event('change', { bubbles: true }))
      }, { type: 'image', disk: 'public' })}>
        انتخاب تصویر
      </button>
    </FileManagerProvider>,
  )
}
```

در `resources/js/file-manager-adapter.js` متدهای پکیج را به مسیرهای برنامه وصل کنید. نمونهٔ زیر برای Laravel هم‌مبدأ با احراز هویت مبتنی بر نشست است. توکن ساخته‌شده با `@csrf` در هدر درخواست‌های آداپتر ارسال می‌شود. [راهنمای CSRF در Laravel](https://laravel.com/framework/docs/csrf#x-csrf-token)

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
      throw new Error(payload?.message || `درخواست ناموفق بود (${response.status})`)
    }
    return payload
  }

  return {
    fetchLfmItems: (params) => post('list', params),
    createLfmFolder: (input) => post('folders', input),
    renameLfmItem: (input) => post('rename', input),
    moveLfmItems: (input) => post('move', input),
    deleteLfmItems: (input) => post('delete', input),
    uploadLfmFiles: ({ type, workingDir, disk, files }) => {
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

در این نمونه مسیرهای `list`، `folders`، `rename`، `move`، `delete` و `upload` مسیرهای POST زیر پیشوند داده‌شده‌اند. آن‌ها را به کنترلرهای پروژه در `routes/web.php` وصل کنید یا نام‌ها و روش درخواست را در آداپتر با API موجود هماهنگ کنید. `list` باید `LfmItemsResponse` برگرداند و `upload` می‌تواند آرایهٔ مستقیم `LfmItem[]` یا پاسخ ۲۰۴ بدهد. برای شکل دقیق داده‌ها بخش [قرارداد آداپتر](#قرارداد-آداپتر) را ببینید. هنگام ذخیرهٔ فرم، مقدار `image_url` و دسترسی کاربر به فایل را سمت سرور بررسی کنید.

برای صفحه‌های Livewire، اگر Livewire والد این بخش را به‌روزرسانی می‌کند، روی عنصر ریشهٔ React از `wire:ignore` استفاده کنید و در صورت نیاز تغییر فیلد را به وضعیت فرم Livewire منتقل کنید. در Inertia با React، کامپوننت‌های پکیج را مستقیماً در صفحهٔ React استفاده کنید. در قالب‌های HTML و موتورهای قالب دیگر نیز همین روش `createRoot` با یک عنصر میزبان و ورودی JavaScript باندل‌شده قابل استفاده است.

## اتصال به بک‌اند

در برنامهٔ میزبان، نوع `FileManagerAdapter` را پیاده‌سازی کنید و آن را به `FileManagerProvider` بدهید. این قرارداد متدهای فهرست، آپلود، ساخت پوشه، تغییر نام، حذف، جابه‌جایی، صف و وضعیت استخراج ZIP و ثبت رسانه را تعریف می‌کند. آدرس‌ها، روش ارسال درخواست و احراز هویت را برنامهٔ میزبان تعیین می‌کند. برای نمایش خطای عملیات، از `Error` با پیام مناسب استفاده کنید.

در هر آیتم، `url` نشانی قابل استفاده در مرورگر است و `path` می‌تواند کلید نسبی فایل روی دیسک را برای ثبت رسانه مشخص کند. اگر `path` ارسال نشود، از پوشهٔ جاری و نام فایل استفاده می‌شود.

### قرارداد آداپتر

مسیرهای HTTP و شکل پاسخ سرور را خود برنامه تعیین می‌کند. آداپتر پاسخ‌ها را به شکل مورد انتظار پکیج تبدیل می‌کند. این متدها در `FileManagerAdapter` الزامی‌اند.

| متد | ورودی‌ها و نتیجه |
| --- | --- |
| `fetchLfmItems` | دیسک، نوع فایل، مسیر، شمارهٔ صفحه، مرتب‌سازی، حالت نمایش و عبارت جست‌وجو را می‌گیرد و `LfmItemsResponse` برمی‌گرداند. |
| `uploadLfmFiles` | فایل‌های مرورگر را در مسیر فعلی ذخیره می‌کند. می‌تواند آیتم‌های ذخیره‌شده را برای انتخاب پس از آپلود برگرداند. |
| `createLfmFolder` | پوشه‌ای با `name` در `workingDir` می‌سازد. |
| `renameLfmItem` | آیتمی با نام `file` را در مسیر فعلی به `newName` تغییر نام می‌دهد. |
| `moveLfmItems` | نام‌های آرایهٔ `items` را از مسیر فعلی به `goToFolder` جابه‌جا می‌کند. |
| `deleteLfmItems` | نام‌های آرایهٔ `items` را از مسیر فعلی حذف می‌کند. |

در `LfmItemsResponse`، فهرست `items`، مسیر `working_dir`، حالت نمایش `display` و شیء `paginator` با کلیدهای `current_page`، `per_page` و `total` را برگردانید. هر `LfmItem` شامل `name`، `url`، `icon`، `is_file`، `is_image` و `time` است. `time` زمان یونیکس بر حسب ثانیه یا `null` است. برای تصویر بندانگشتی می‌توانید `thumb_url` را بدهید.

### امکانات اختیاری آداپتر

| گزینه | کاربرد |
| --- | --- |
| `uploadCapabilities.cancel` | دکمهٔ لغو آپلود را فعال می‌کند. آداپتر باید `signal` را به درخواست منتقل کند. |
| `uploadCapabilities.conflict` | سیاست برخورد با نام تکراری را به آداپتر می‌فرستد. مقادیر مجاز `replace`، `keepBoth` و `skip` هستند. |
| `uploadCapabilities.perFile` | فایل‌ها را جداگانه آپلود می‌کند تا فقط فایل‌های تکمیل‌نشده دوباره ارسال شوند. |
| `downloadLfmItems` | برای آیتم‌های انتخاب‌شده نشانی دانلود و نام فایل را به‌شکل `{ url, filename }` برمی‌گرداند. |
| `copyLfmItems` | آیتم‌های انتخاب‌شده را با سیاست `conflict` در مسیر `destination` کپی می‌کند. |
| `searchLfmItems` | جست‌وجوی پیشرفته با مسیر، حالت بازگشتی و فیلترها را انجام می‌دهد. نتیجه شامل `results` با جفت‌های `{ item, workingDir }` و پرچم صفحهٔ بعد `hasMore` است. |
| `trash.list` و `trash.restore` | فهرست سطل زباله را برمی‌گردانند و آیتم را با شناسه و سیاست برخورد بازیابی می‌کنند. در صورت نیاز، انتقال به سطل زباله را در `deleteLfmItems` انجام دهید. |
| `queueZipExtract` و `fetchZipExtractStatus` | اولی کار استخراج و پیام آن را به‌شکل `{ job, message }` برمی‌گرداند. دومی وضعیت کار را با شناسهٔ عددی آن گزارش می‌کند. |
| `registerMedia` | فایل را در کاتالوگ رسانه ثبت می‌کند و `{ mediaId, disk, path, url }` برمی‌گرداند. |
| `fetchDiskUsage` | مصرف و ظرفیت دیسک را برای نمایش در رابط برمی‌گرداند. |

برای نمایش پیشرفت آپلود یا ارسال آرشیو، `onProgress` را با درصدی بین صفر تا صد فراخوانی کنید.

### تنظیمات پروژهٔ میزبان

تنظیمات را در زمان اجرا به‌صورت prop یا متغیر معمولی ارسال کنید. مثلاً هر پروژه یا فضای کاری می‌تواند آدرس API، دیسک‌ها و سیاست کوکی خودش را از تنظیمات برنامه بگیرد.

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

// این مقادیر می‌توانند از تنظیمات فضای کاری یا پاسخ API هم بیایند.
<Files
  apiBaseUrl="/api/files"
  withCredentials={true}
  config={{
    disks: [{ id: 'uploads', title: 'فایل‌های پروژه' }],
    defaultDisk: 'uploads',
    language: 'fa',
    searchCalendar: 'both',
    legacyZip: false,
    toastAutoClose: 4000,
  }}
/>
```

`createAdapter` تابع خود پروژه است که قرارداد `FileManagerAdapter` را پیاده می‌کند. مثلاً درخواست `request('list')` به `/api/files/list` می‌رود و `request('/list')` از ریشهٔ مبدأ شروع می‌شود. اگر `baseUrl` خالی باشد، ورودی مستقیم به fetch می‌رسد. برای اجرای خارج از مرورگر، از آدرس پایهٔ کامل استفاده کنید.

اگر بخشی از تنظیمات به محیط استقرار وابسته است، برنامهٔ میزبان می‌تواند آن را از env به‌عنوان مقدار اولیه بخواند. برای نمونه، `import.meta.env.VITE_FILE_MANAGER_API_BASE_URL` در Vite یا `process.env.NEXT_PUBLIC_FILE_MANAGER_API_BASE_URL` در کلاینت Next.js می‌تواند مقدار اولیهٔ `apiBaseUrl` باشد. کلیدها و اطلاعات محرمانه باید روی سرور بمانند.

- `withCredentials: true` از سیاست `include` و `false` از `omit` استفاده می‌کند. مقدار خالی رفتار عادی fetch را حفظ می‌کند. برای ارسال کوکی میان دو مبدأ، CORS و تنظیمات کوکی باید در بک‌اند سازگار باشند. هدرهای احراز هویت و CSRF را در آداپتر تنظیم کنید.
- `defaultDisk` دیسک اولیهٔ مرورگر است. مقدار `disk` روی `FileBrowser` یا در گزینه‌های `openFileManager` اولویت دارد. بدون `defaultDisk`، نخستین دیسک فهرست انتخاب می‌شود. پیش‌فرض پکیج `s3` و `public` است. برای یک دیسک، انتخاب‌گر مستقیماً مرورگر فایل را باز می‌کند.
- `language` زبان رابط را تعیین می‌کند. فارسی (`fa`) پیش‌فرض است. کدهای زبان‌های داخلی در بخش «زبان رابط» آمده‌اند. `locale` در صورت نیاز قالب تاریخ و اعداد را جداگانه تعیین می‌کند.
- `searchCalendar` تقویم جست‌وجوی پیشرفته را تعیین می‌کند. با `'persian'` فقط شمسی و با `'gregorian'` فقط میلادی نمایش داده می‌شود و دکمه‌های تغییر تقویم پنهان می‌شوند. مقدار پیش‌فرض `'both'` است و کاربر می‌تواند بین هر دو تقویم جابه‌جا شود. در این حالت تقویم اولیه برای رابط فارسی شمسی و برای سایر زبان‌ها میلادی است.
- در تنظیمات `FileManagerProvider`، مقدار `toastAutoClose` زمان نمایش اعلان را به میلی‌ثانیه تعیین می‌کند (پیش‌فرض ۴۰۰۰). با `false` اعلان تا بستن دستی یا تغییر وضعیت باقی می‌ماند.
- با پیاده‌سازی هر دو متد `queueZipExtract` و `fetchZipExtractStatus`، دکمهٔ ZIP نمایش داده می‌شود. `legacyZip: false` فقط استخراج در پوشهٔ فعلی را فعال نگه می‌دارد.
- `registerMedia` اختیاری است. اگر پیاده‌سازی نشده باشد و `onPickMedia` تنظیم شده باشد، خروجی شامل URL و مسیر فایل با `mediaId: 0` است.

### محدودیت فایل و URL انتخاب‌شده

`config.filePolicy` محدودیت‌های مشترک فایل‌منیجر و انتخاب‌گر را تعیین می‌کند. برای یک مرورگر توکار یا یک بار باز کردن انتخاب‌گر، می‌توانید گزینهٔ `filePolicy` را همان‌جا بدهید تا مقادیر مشخص‌شده جایگزین تنظیمات مشترک شوند.

```tsx
const filePolicy = {
  accept: 'image/*,.pdf',
  maxFileBytes: 5_000_000,
  maxFiles: 3,
} satisfies FileManagerFilePolicy

<FileManagerProvider adapter={adapter} config={{ filePolicy }}>
  <FileBrowser type="file" />
  <FileManagerPickerHost />
  <button type="button" onClick={() => openFileManagerOnce(setPreviewUrl, {
    type: 'image',
    pickAfterUpload: true,
  })}>
    انتخاب تصویر
  </button>
  {previewUrl && <img src={previewUrl} alt="پیش‌نمایش" />}
</FileManagerProvider>
```

- `accept` پسوندهایی مثل `.pdf`، نوع MIME و الگوهایی مثل `image/*` را می‌پذیرد. محدودیت‌ها برای انتخاب فایل و آپلود از دکمه یا کشیدن و رها کردن اعمال می‌شوند. `maxFiles` برای هر دستهٔ آپلود و نتیجهٔ انتخاب است.
- اگر محدودیت حجم برای انتخاب‌گر فعال است، آداپتر باید `sizeBytes` فایل‌های موجود را برگرداند. برای بررسی دقیق MIME، `mimeType` را هم در آیتم برگردانید. فایل‌های قبلی همچنان در فایل‌منیجر قابل مدیریت‌اند.
- اگر `pickAfterUpload` فعال باشد، آداپتر می‌تواند آیتم‌های آپلودشده را از `uploadLfmFiles` برگرداند تا URL آن‌ها بلافاصله به callback برسد. هر آیتم باید `url` قابل استفاده در مرورگر و فرادادهٔ لازم برای اعتبارسنجی را داشته باشد. اگر آداپتر چیزی برنگرداند، کاربر می‌تواند بعد از تازه شدن فهرست فایل را انتخاب کند. `openFileManagerOnce` یک URL و `openFileManager` آرایهٔ URLها را می‌دهد.
- با فعال بودن محدودیت نوع، حجم یا تعداد، استخراج ZIP به‌صورت پیش‌فرض غیرفعال می‌شود. اگر بک‌اند می‌تواند فایل‌های داخل آرشیو را اعتبارسنجی کند، `allowZipExtraction: true` و در صورت نیاز `maxZipBytes` را تنظیم کنید. بک‌اند باید محدودیت‌های آپلود را هم بررسی کند.

### مجوز عملیات

در `config.permissions` برای هر عملیات مقدار بولی یا تابعی با خروجی بولی تعریف کنید. تابع به `disk`، `type`، `mode` و `workingDir` دسترسی دارد. در ابتدای نشست، مسیر درخواستی `workingDir` برابر `''` است. عملیات بدون تنظیم صریح مجازند.

```tsx
const config = {
  permissions: {
    upload: ({ disk }) => disk === 'uploads' && currentUser.canUpload,
    delete: currentUser.canDelete,
    extractLegacyZip: false,
  },
} satisfies FileManagerConfig
```

کلیدهای مجوز عبارت‌اند از `browse`، `view`، `copyPath`، `pick`، `diskUsage`، `upload`، `extractZip`، `extractLegacyZip`، `createFolder`، `rename`، `move`، `delete`، `registerMedia`، `download`، `copy`، `properties`، `search`، `trash` و `restore`. استخراج آرشیو قدیمی به هر دو مجوز استخراج نیاز دارد. با غیرفعال‌کردن `registerMedia`، انتخاب رسانه همچنان می‌تواند URL و مسیر را با `mediaId: 0` برگرداند.

این تنظیمات رابط کاربری را کنترل می‌کنند. دسترسی هر درخواست را در بک‌اند هم بررسی کنید.

### اطلاعات فضای دیسک

نوار جمع‌شوندهٔ بالای فایل‌منیجر نام دیسک، درصد مصرف و فضای باقی‌مانده را نشان می‌دهد. برای دیدن میزان مصرف و ظرفیت یا تازه‌سازی جداگانهٔ اطلاعات، نوار را باز کنید. در مصرف ۹۰٪ به بالا رنگ نوار زرد و با پر شدن دیسک قرمز می‌شود.

برای نمایش فضای ذخیره‌سازی، متد اختیاری `fetchDiskUsage(disk)` را در آداپتر پیاده کنید. این متد مقدار مصرف و ظرفیت یا سهمیهٔ همان دیسک را بر حسب بایت برمی‌گرداند.

```ts
async fetchDiskUsage(disk) {
  const response = await request('disk-usage', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ disk }),
  })
  if (!response.ok) throw new Error('Could not load disk usage')
  return response.json() as Promise<FileManagerDiskUsage | null>
}
```

نوع `FileManagerDiskUsage` از پکیج قابل وارد کردن است. اگر بک‌اند فقط مصرف را می‌داند، `totalBytes` را خالی بگذارید تا فقط مصرف نشان داده شود. اگر اطلاعاتی برای دیسک وجود ندارد، `null` برگردانید. اطلاعات پس از عملیات فایل و با دکمهٔ تازه‌سازی به‌روز می‌شوند.

### زبان رابط

زبان را از تنظیمات کاربر یا وضعیت برنامه به `config.language` بدهید.

| زبان داخلی | کد زبان | نمونهٔ کد منطقه‌ای |
| --- | --- | --- |
| فارسی (پیش‌فرض) | `fa` | `fa-IR` |
| انگلیسی | `en` | `en-US` |
| ترکی | `tr` | `tr-TR` |
| چینی ساده‌شده | `zh` | `zh-CN` |
| آلمانی | `de` | `de-DE` |
| پرتغالی برزیل | `pt` | `pt-BR` |

کد پایه، ترجمهٔ رابط را تعیین می‌کند. کد منطقه‌ای قالب تاریخ و اعداد را هم تنظیم می‌کند. مثلاً `language: 'pt-PT'` از متن پرتغالی برزیلی و قالب اعداد و تاریخ پرتغال استفاده می‌کند.

ترجمه‌های داخلی در [`src/locales`](src/locales) قرار دارند. برای زبان سفارشی می‌توانید یک فایل JSON را وارد کنید و به `config.messages` بدهید. در صورت نیاز، `direction` جهت نمایش را تعیین می‌کند.

```tsx
const config = {
  language: 'en',
  messages: {
    pickerTitle: 'Choose an attachment',
    selectedFiles: 'Attachments selected: {count}',
  },
} satisfies FileManagerConfig
```

`FileManagerMessages` کلیدهای قابل ترجمه را مشخص می‌کند. برای زبان سفارشی، کلیدهای تعریف‌نشده از انگلیسی می‌آیند. جای‌نگهدارهای داخل متن مانند `{count}` در زمان نمایش جایگزین می‌شوند. نام و توضیحات دیسک‌های سفارشی و پیام‌های برگشتی آداپتر را برنامهٔ میزبان می‌تواند به زبان فعلی فراهم کند.

### هماهنگ کردن تم با پروژه

`config.theme` را از وضعیت تم برنامهٔ میزبان بسازید. `appearance` پالت پایهٔ `light` یا `dark` را تعیین می‌کند و `colors` رنگ‌های دلخواه را روی همان پالت اعمال می‌کند.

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
}

<FileManagerProvider adapter={adapter} config={{ theme: fileManagerTheme }}>
  <FileBrowser type="file" />
  <FileManagerPickerHost />
</FileManagerProvider>
```

فونت را در برنامهٔ میزبان با `@font-face` یا روش معمول پروژه بارگذاری کنید. `theme.fontFamily` نام فونت، فهرست فونت‌های جایگزین یا عبارتی مثل `var(--app-font)` را می‌پذیرد. اگر این گزینه را ندهید، فایل‌منیجر فونت را از محیط اطرافش به ارث می‌برد.

مقادیر رنگ می‌توانند رنگ CSS یا ارجاع به متغیر CSS باشند. برای اینکه ارجاع‌ها در پنجره‌های بازشده روی `body` هم کار کنند، متغیرهای پروژه را روی `:root` یا `body` تعریف کنید. همچنین می‌توانید خود مقادیر رنگ را مستقیماً ارسال کنید. `FileManagerTheme` کلیدهای موجود برای رنگ‌های پایه، اعلان‌ها و پس‌زمینهٔ پشت مودال را مشخص می‌کند.

اگر رنگ پیش‌فرض به استقرار وابسته است، مقدار عمومی env را در پروژهٔ میزبان بخوانید و به `theme.colors` بدهید. برای تغییر تم در زمان اجرا، کافی است prop را با وضعیت فعلی تم به‌روز کنید.

استایل کامپایل‌شدهٔ پکیج همراه آن است و پروژهٔ مصرف‌کننده به Tailwind نیاز ندارد. متغیرهای `--rfm-*` را می‌توانید مستقیماً هم در CSS تعریف کنید.
