import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { FileBrowser, FileManagerPickerHost, FileManagerProvider, openFileManagerOnce } from '../dist/index.js'
import { createDemoAdapter } from './adapter.mjs'

const adapter = createDemoAdapter()
const disks = [{ id: 'demo', title: 'Demo' }]
const languages = {
  fa: { name: 'فارسی', label: 'زبان', chooseImage: 'انتخاب تصویر', selectedImage: 'تصویر انتخاب‌شده', direction: 'rtl' },
  en: { name: 'English', label: 'Language', chooseImage: 'Choose image', selectedImage: 'Selected image' },
  tr: { name: 'Türkçe', label: 'Dil', chooseImage: 'Görsel seç', selectedImage: 'Seçilen görsel' },
  zh: { name: '简体中文', label: '语言', chooseImage: '选择图片', selectedImage: '所选图片' },
  de: { name: 'Deutsch', label: 'Sprache', chooseImage: 'Bild auswählen', selectedImage: 'Ausgewähltes Bild' },
  pt: { name: 'Português (Brasil)', label: 'Idioma', chooseImage: 'Escolher imagem', selectedImage: 'Imagem selecionada' },
}

function App() {
  const [language, setLanguage] = useState('fa')
  const [picked, setPicked] = useState('')
  const { label, chooseImage, selectedImage, direction = 'ltr' } = languages[language]
  return (
    <FileManagerProvider adapter={adapter} config={{ language, disks }}>
      <main lang={language} dir={direction}>
        <header>
          <h1>runicko-filemanager</h1>
          <select aria-label={label} value={language} onChange={(event) => setLanguage(event.target.value)}>
            {Object.entries(languages).map(([code, { name }]) => (
              <option key={code} value={code} lang={code}>{name}</option>
            ))}
          </select>
          <button type="button" onClick={() => openFileManagerOnce(setPicked, { type: 'image' })}>
            {chooseImage}
          </button>
          {picked && <img src={picked} width={32} height={32} alt={selectedImage} />}
        </header>
        <FileBrowser type="file" />
      </main>
      <FileManagerPickerHost />
    </FileManagerProvider>
  )
}

createRoot(document.getElementById('root')).render(<App />)
