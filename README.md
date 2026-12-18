# Markdown Editor

<p align="center">
  <b>Лёгкий и быстрый редактор Markdown-файлов для Windows</b><br>
  Живой предпросмотр, вкладки, 9 тем оформления — и всё это в одном небольшом приложении.
</p>

<p align="center">
  <img alt="Windows 10 | 11" src="https://img.shields.io/badge/Windows-10%20%7C%2011-2f6bed?logo=windows&logoColor=white">
  <img alt="Tauri 2" src="https://img.shields.io/badge/Tauri-2-24C8DB?logo=tauri&logoColor=white">
  <img alt="Vite 6" src="https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white">
  <img alt="Rust" src="https://img.shields.io/badge/Rust-1.75%2B-000000?logo=rust&logoColor=white">
  <img alt="License MIT" src="https://img.shields.io/badge/License-MIT-green">
  <a href="https://github.com/nekto503/Markdown-Editor/releases/tag/v1.1.0"><img alt="Release" src="https://img.shields.io/badge/Release-v1.1.0-2f6bed?logo=github"></a>
</p>

---

## О проекте

**Markdown Editor** — настольное приложение для Windows, созданное для комфортной работы с Markdown-документами. Оно открывает файлы `.md`, `.markdown` и `.txt`, позволяет редактировать их с подсветкой синтаксиса и сразу видеть результат в режиме предпросмотра.

Приложение написано на **Tauri 2** (Rust + системный WebView2), поэтому работает быстро и занимает немного места по сравнению с редакторами на Electron.

## Возможности

- **Вкладки и несколько окон** — открывайте несколько документов одновременно.
- **Подсветка Markdown** при редактировании, предпросмотр и подсветка кода в 9 темах.
- **Два режима работы**: редактирование и чтение с полностью отрендеренным документом.
- **9 тем оформления**: Светлая, Сепия, Роза, Ночь, Чёрная, Норд, Лес, Слива и «Как в Windows».
- **Гибкие настройки**: акцентный цвет, фон редактора, цвет текста, размер шрифта, межстрочный интервал, ширина текста, отступы, скругление углов, плотность меню.
- **Нативная работа с файлами**: открытие, сохранение, «Сохранить как…», удаление в корзину.
- **Экспорт** в PDF, HTML и TXT, а также копирование готового HTML в буфер обмена.
- **Автосохранение** и восстановление вкладок при запуске.
- **Горячие клавиши** для всех основных действий, с возможностью переназначить под себя.
- **Перетаскивание файлов** в окно для быстрого открытия.
- **Собственные кнопки окна** в цветах выбранной темы.

## Скриншоты

Окно редактора в тёмной теме:

<p align="center">
  <img src="docs/screenshots/app-window.png" alt="Окно Markdown Editor" width="100%">
</p>

Редактор с документом и подсвеченным кодом:

<p align="center">
  <img src="docs/screenshots/app-preview.png" alt="Редактор в тёмной теме" width="100%">
</p>

Режим чтения:

<p align="center">
  <img src="docs/screenshots/preview-dark.jpg" alt="Режим чтения в тёмной теме" width="100%">
</p>

Настройки оформления:

<p align="center">
  <img src="docs/screenshots/settings-light.jpg" alt="Настройки оформления" width="100%">
</p>

Скриншоты сделаны в самом приложении.

## Установка

### Готовый установщик

1. Перейдите в раздел [Releases](https://github.com/nekto503/Markdown-Editor/releases/tag/v1.1.0) и скачайте последний установщик `Markdown.Editor_x.x.x_x64-setup.exe`.
2. Если готового релиза ещё нет — соберите установщик из исходников (см. ниже).
3. Запустите установщик и следуйте инструкциям мастера.

> Установщик подписан собственной иконкой и оформлен в стиле приложения. Для работы используется установленный в системе WebView2 (в Windows 10/11 он уже есть).

### Портативная версия

Скачайте `Markdown-Editor-1.1.0-portable.zip` из [Releases](https://github.com/nekto503/Markdown-Editor/releases/tag/v1.1.0), распакуйте в любую папку и запустите `markdown-editor.exe`.

### Сборка из исходников

Понадобятся:

- [Node.js](https://nodejs.org/) LTS;
- [Rust](https://rustup.rs/) (через rustup);
- Microsoft C++ Build Tools для компиляции Rust под Windows.

В терминале в папке проекта выполните:

```powershell
npm install
npm run tauri build -- --bundles nsis
```

Готовый установщик появится в:

```text
src-tauri\target\release\bundle\nsis\
```

Запуск в режиме разработки:

```powershell
npm install
npm run tauri dev
```

## Технологии

| Компонент | Назначение |
| --- | --- |
| [Tauri 2](https://v2.tauri.app/) | Каркас настольного приложения, Rust-бэкенд |
| [CodeMirror 6](https://codemirror.net/) | Редактор Markdown с подсветкой и поиском |
| [marked](https://marked.js.org/) | Преобразование Markdown в HTML |
| [DOMPurify](https://github.com/cure53/DOMPurify) | Безопасная очистка HTML предпросмотра |
| [highlight.js](https://highlightjs.org/) | Подсветка синтаксиса в блоках кода |
| [Vite](https://vite.dev/) | Сборка фронтенда |

## Структура проекта

```text
MarkdownEditor-Tauri/
├── src/                    # Фронтенд (HTML, CSS, JavaScript)
│   ├── index.html          # Разметка интерфейса
│   ├── main.js             # Логика приложения
│   ├── md.js               # Рендер Markdown (подгружается по требованию)
│   ├── live.js             # Подсветка в редакторе
│   ├── fold.js             # Сворачивание списков
│   ├── settings.js         # Окно настроек и конфигурация
│   └── style.css           # Стили и темы
├── src-tauri/              # Бэкенд на Rust
│   ├── src/main.rs         # Команды Tauri
│   ├── capabilities/       # Разрешения
│   ├── icons/              # Иконки и ресурсы установщика
│   └── tauri.conf.json     # Конфигурация приложения
├── docs/                   # Скриншоты и изображения для README
└── vite.config.js
```

## Горячие клавиши

| Действие | По умолчанию |
| --- | --- |
| Новый документ | `Ctrl+N` |
| Новая вкладка | `Ctrl+T` |
| Открыть файл | `Ctrl+O` |
| Сохранить | `Ctrl+S` |
| Сохранить как | `Ctrl+Shift+S` |
| Печать | `Ctrl+P` |
| Найти | `Ctrl+F` |
| Заменить | `Ctrl+H` |
| Чтение / редактирование | `Ctrl+Shift+P` |
| Жирный / курсив | `Ctrl+B` / `Ctrl+I` |

Все сочетания можно изменить в **Настройки → Горячие клавиши**.

## Участие в разработке

Issues и pull requests приветствуются. Если нашли ошибку или хотите предложить улучшение — откройте issue в репозитории.

## Лицензия

Проект распространяется под лицензией MIT. Подробности — в файле [LICENSE](LICENSE).

<p align="center"><i>Сделано для тех, кто любит писать в Markdown</i></p>
