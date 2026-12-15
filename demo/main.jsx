import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { FileBrowser, FileManagerPickerHost, FileManagerProvider, openFileManagerOnce } from '../dist/index.js'
import { createDemoAdapter } from './adapter.mjs'

const adapter = createDemoAdapter()
const disks = [{ id: 'demo', title: 'Demo' }]
const languages = {
  fa: { modal: 'مودال', drawer: 'دراور', name: 'فارسی', label: 'زبان', chooseImage: 'انتخاب تصویر', selectedImage: 'تصویر انتخاب‌شده', direction: 'rtl' },
  en: { modal: 'Modal', drawer: 'Drawer', name: 'English', label: 'Language', chooseImage: 'Choose image', selectedImage: 'Selected image' },
  tr: { modal: 'Modal', drawer: 'Çekmece', name: 'Türkçe', label: 'Dil', chooseImage: 'Görsel seç', selectedImage: 'Seçilen görsel' },
  zh: { modal: '模态框', drawer: '抽屉', name: '简体中文', label: '语言', chooseImage: '选择图片', selectedImage: '所选图片' },
  de: { modal: 'Dialog', drawer: 'Seitenleiste', name: 'Deutsch', label: 'Sprache', chooseImage: 'Bild auswählen', selectedImage: 'Ausgewähltes Bild' },
  pt: { modal: 'Modal', drawer: 'Gaveta', name: 'Português (Brasil)', label: 'Idioma', chooseImage: 'Escolher imagem', selectedImage: 'Imagem selecionada' },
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
          {['drawer', 'modal'].map((mode) => (
            <button key={mode} type="button" onClick={() => openFileManagerOnce(setPicked, { mode })}>
              {chooseImage} ({languages[language][mode]})
            </button>
          ))}
          {picked && <img src={picked} width={32} height={32} alt={selectedImage} />}
        </header>
        <FileBrowser type="file" />
      </main>
      <FileManagerPickerHost />
    </FileManagerProvider>
  )
}

createRoot(document.getElementById('root')).render(<App />)
