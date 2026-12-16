# Markdown Editor — Tauri 2

Лёгкий и быстрый редактор Markdown-файлов для Windows на Tauri 2 + JavaScript/HTML/CSS.

## Возможности

- Вкладки и несколько окон
- Редактирование Markdown с подсветкой синтаксиса (CodeMirror 6)
- Живой предпросмотр (marked + DOMPurify + highlight.js)
- Режимы: редактирование, чтение, редактор и просмотр рядом
- Открытие / сохранение / «Сохранить как» через нативные диалоги
- Экспорт в PDF, HTML, TXT
- 9 тем оформления (светлая, тёмная, сепия, роза, чёрная, норд, лес, слива, «как в Windows»)
- Настраиваемые акцентный цвет, шрифт, отступы, плотность
- Автосохранение, восстановление вкладок, горячие клавиши
- Перетаскивание файлов в окно

## Сборка Windows Setup EXE

Требуется установленный Node.js LTS, Rust (rustup), а также Microsoft C++ Build Tools для компиляции Rust под Windows. Открой PowerShell или терминал в папке проекта и выполни последовательно:

```powershell
npm install
npm run tauri build -- --bundles nsis
```

Готовый установщик NSIS появится в:

```text
src-tauri\target\release\bundle\nsis\
```

Это обычный Setup EXE. Tauri NSIS installer предоставляет установочный процесс с выбором каталога, ярлыками и записью для деинсталляции в Windows.

## Запуск приложения в режиме разработки

```powershell
npm install
npm run tauri dev
```

## Репозиторий

GitHub: https://github.com/nekto503/Markdown-Editor (кнопка «GitHub» в приложении открывает этот репозиторий).