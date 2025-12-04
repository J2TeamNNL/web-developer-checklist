# 🐛 Hướng Dẫn Debug Extension

## 📋 Cách Xem Logs

### 1. **Console Logs (Real-time)**

#### A. Popup Console
1. Mở extension popup (click icon hoặc `Ctrl+Shift+D`)
2. **Right-click** trên popup → chọn **"Inspect"**
3. Tab **Console** sẽ hiện logs của popup
4. Logs có emoji để phân biệt:
   - ℹ️ Info
   - ⚠️ Warning  
   - ❌ Error
   - 🐛 Debug

#### B. Background Service Worker Console
1. Vào `chrome://extensions/`
2. Tìm extension "Web Developer Checklist"
3. Click **"service worker"** (màu xanh) hoặc **"Inspect views: service worker"**
4. Console sẽ hiển thị logs từ background script

#### C. Content Script Console
1. Mở website bất kỳ
2. Press **F12** để mở DevTools
3. Tab **Console** sẽ hiện logs từ content script khi chạy checks
4. Filter bằng `[content-script]` để chỉ xem logs của extension

---

### 2. **Storage Logs (Persistent)**

Extension tự động lưu tất cả logs vào `chrome.storage.local` (giữ 100 logs gần nhất).

#### Xem Logs Đã Lưu:
```javascript
// Mở Console (bất kỳ đâu trong extension)
// Chạy lệnh:
window.extensionLogger.exportLogs().then(logs => console.log(logs))
```

#### Download Logs Ra File:
```javascript
// Mở Popup Console, chạy:
window.extensionLogger.downloadLogs()
// File JSON sẽ tự động download: extension-logs-YYYY-MM-DD.json
```

#### Xóa Logs:
```javascript
window.extensionLogger.clearLogs()
```

---

### 3. **Chrome Storage Viewer**

Xem trực tiếp storage:
1. Vào `chrome://extensions/`
2. Tìm extension → Click **"Details"**
3. Scroll xuống → Click **"Inspect views: service worker"**
4. Tab **Application** → **Storage** → **Local Storage**
5. Tìm key `debugLogs` để xem array logs

---

## 🔧 Các Lệnh Debug Hữu Ích

### Console Commands

```javascript
// 1. Bật/tắt debug mode
window.extensionLogger.setDebugMode(true)   // Bật
window.extensionLogger.setDebugMode(false)  // Tắt

// 2. Log thủ công
window.extensionLogger.info('Test message', { data: 'example' })
window.extensionLogger.warn('Warning!')
window.extensionLogger.error('Error occurred', new Error('test'))
window.extensionLogger.debug('Debug info', { state: 'active' })

// 3. Export logs
const logs = await window.extensionLogger.exportLogs()
console.log(JSON.parse(logs))

// 4. Download logs
window.extensionLogger.downloadLogs()

// 5. Clear logs
window.extensionLogger.clearLogs()
```

---

## 📊 Log Format

Mỗi log entry có cấu trúc:

```json
{
  "timestamp": 1698401234567,
  "level": "info",
  "message": "Starting checks...",
  "data": { "url": "https://example.com" },
  "source": "content-script"
}
```

**Sources:**
- `content-script` - Logs từ content script (chạy checks)
- `background` - Logs từ background service worker
- `popup` - Logs từ popup UI
- `app` - Logs chung

---

## 🐞 Troubleshooting Common Issues

### Lỗi: "Could not load file: 'src/content/index.js'"

**Nguyên nhân:** Build chưa tạo file content script đúng.

**Giải pháp:**
```bash
# Rebuild extension
npm run build

# Reload extension trong Chrome:
# chrome://extensions/ → Click 🔄 (reload)
```

**Kiểm tra:** File phải tồn tại:
- `dist/src/content/index.js` ✅
- `dist/src/background/index.js` ✅

---

### Lỗi: Extension không chạy checks

**Debug steps:**

1. **Kiểm tra Content Script Console:**
   - F12 trên trang web
   - Filter logs: `[content-script]`
   - Xem có log "Starting checks..." không?

2. **Kiểm tra Permissions:**
   - Extension cần quyền `activeTab`, `scripting`, `storage`
   - Check trong `chrome://extensions/` → Details

3. **Xem Logs:**
   ```javascript
   // Trong Popup Console:
   window.extensionLogger.exportLogs().then(logs => {
     const parsed = JSON.parse(logs);
     const errors = parsed.filter(l => l.level === 'error');
     console.log('Errors:', errors);
   })
   ```

---

### Lỗi: Popup không hiển thị

1. **Check popup console errors:**
   - Right-click popup → Inspect
   - Xem tab Console có lỗi gì không

2. **Reload extension:**
   - `chrome://extensions/` → 🔄

3. **Check manifest:**
   ```bash
   cat dist/manifest.json
   # Verify "default_popup" path đúng
   ```

---

### Lỗi: Theme/Language không đổi

1. **Clear storage:**
   ```javascript
   chrome.storage.sync.clear()
   chrome.storage.local.clear()
   ```

2. **Reload extension & page**

3. **Check logs:**
   ```javascript
   window.extensionLogger.exportLogs().then(logs => {
     console.log(JSON.parse(logs).filter(l => 
       l.message.includes('theme') || l.message.includes('language')
     ));
   })
   ```

---

## 📁 Debug Log Files

Sau khi download logs, file JSON có thể mở bằng:
- VS Code
- Online JSON viewer: https://jsonformatter.org/
- Browser console: `JSON.parse()`

### Phân Tích Logs:

```javascript
// Load file vào console
const logs = [...]; // paste nội dung file

// Filter by source
const contentLogs = logs.filter(l => l.source === 'content-script');

// Filter by level
const errors = logs.filter(l => l.level === 'error');

// Filter by time range
const recent = logs.filter(l => 
  l.timestamp > Date.now() - 5 * 60 * 1000 // Last 5 minutes
);

// Count by level
const counts = logs.reduce((acc, l) => {
  acc[l.level] = (acc[l.level] || 0) + 1;
  return acc;
}, {});
console.log(counts);
```

---

## 💡 Tips Debug

1. **Luôn bật DevTools** khi develop
2. **Reload extension** sau mỗi code change
3. **Clear cache** nếu CSS/assets không update
4. **Check Network tab** để xem requests
5. **Sử dụng `debugger;`** statement để breakpoint
6. **Export logs** trước khi báo bug

---

## 🚀 Performance Debug

```javascript
// Đo thời gian chạy checks
console.time('checks');
// ... run checks ...
console.timeEnd('checks');

// Memory usage
console.log(performance.memory);
```

---

## 📞 Nếu Cần Hỗ Trợ

Khi báo lỗi, hãy gửi kèm:
1. ✅ Downloaded log file (JSON)
2. ✅ Console screenshot
3. ✅ Extension version
4. ✅ Chrome version
5. ✅ URL đang test (nếu có)
6. ✅ Steps to reproduce

---

**Debug Mode:** Mặc định BẬT (có thể tắt bằng `setDebugMode(false)`)  
**Log Retention:** 100 logs gần nhất  
**Storage:** chrome.storage.local
# 🚀 Installation Guide - Web Developer Checklist

## ✨ Quick Install (No Build Required)

### Method 1: Download Pre-built Version from GitHub (Recommended)

1. **Download the extension**
   - Go to: https://github.com/j2teamnnl/web-developer-checklist
   - Click green **"Code"** button
   - Select **"Download ZIP"**
   - Extract the ZIP file

2. **Install in Chrome**
   - Open Chrome browser
   - Go to `chrome://extensions/`
   - Enable **"Developer mode"** (toggle in top-right)
   - Click **"Load unpacked"**
   - Select the `dist/` folder from extracted files
   - Done! 🎉

3. **Using the extension**
   - Click the extension icon in toolbar
   - Extension opens in a new tab
   - Start analyzing websites!

---

## 📦 Method 2: Install from Chrome Web Store

Coming soon! Extension is pending review.

Once published, you can install directly from:
- https://chrome.google.com/webstore/

---

## 🛠️ Method 3: Build from Source (For Developers)

If you want to modify the code or build yourself:

1. **Prerequisites**
   - Node.js 18+ installed
   - npm or yarn

2. **Clone repository**
```bash
git clone https://github.com/j2teamnnl/web-developer-checklist.git
cd web-developer-checklist
```

3. **Install dependencies**
```bash
npm install
```

4. **Build the extension**
```bash
npm run build
```

5. **Load in Chrome**
   - Go to `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the `dist/` folder
   - Done!

---

## 🔄 Update Extension

### If installed from ZIP:
1. Download latest ZIP from GitHub
2. Extract to new folder
3. Go to `chrome://extensions/`
4. Find "Web Developer Checklist"
5. Click **"Remove"**
6. Load the new `dist/` folder

### If installed from Chrome Web Store:
- Updates are automatic! ✨

---

## 🌍 Language Support

The extension supports:
- 🇬🇧 **English** (default)
- 🇻🇳 **Tiếng Việt**

Switch languages using the language selector in the toolbar.

---

## ❓ Troubleshooting

### Extension not loading?
- Make sure you selected the `dist/` folder, not the root folder
- Check that all files are present in `dist/`
- Try disabling and re-enabling the extension

### Extension not working on some websites?
- Some websites block extensions (chrome://, chrome-extension://)
- Try on regular websites (http:// or https://)

### Language not switching?
- Extension uses browser's default language on first install
- Use the language switcher (🇻🇳 VI / 🇬🇧 EN) in the toolbar
- Changes are instant, no reload needed

### Checks not running?
- Refresh the page you want to analyze
- Click the extension icon again
- Check browser console for errors (F12)

---

## 🐛 Report Issues

Found a bug or have a suggestion?
- GitHub Issues: https://github.com/j2teamnnl/web-developer-checklist/issues
- Messenger: https://www.messenger.com/t/j2teamnnl/

---

## ⭐ Support the Project

If you find this extension useful:
- ⭐ Star the repo on GitHub
- 📢 Share with other developers
- 💬 Leave a review on Chrome Web Store
- 🐛 Report bugs or suggest features

---

## 📝 License

MIT License - Free to use and modify

---

Made with ❤️ by [J2TeamNNL](https://github.com/j2teamnnl)
# 🚀 Web Developer Checklist v3.2.3 - Publish Checklist

## ✅ Pre-Publish Verification

### 1. Code Quality
- [x] ✅ Build successful (no TypeScript errors)
- [x] ✅ All hardcoded strings converted to i18n
- [x] ✅ Version bumped to 3.2.3 in both `manifest.json` and `package.json`
- [x] ✅ All imports working correctly
- [x] ✅ No console errors in production build

### 2. i18n Coverage
- [x] ✅ English (en) - Complete
- [x] ✅ Vietnamese (vi) - Complete
- [x] ✅ All UI elements translated
- [x] ✅ All check messages translated
- [x] ✅ All check descriptions translated (25+ descriptions)
- [x] ✅ Toast notifications translated
- [x] ✅ Button labels translated
- [x] ✅ Error messages translated

### 3. Functionality Testing

#### Core Features
- [ ] Extension icon opens full-page app in new tab
- [ ] Language switcher (VI/EN) works instantly without reload
- [ ] Theme switcher (Light/Dark/Auto) persists across sessions
- [ ] Filter dropdown (All/Incomplete Only) works correctly
- [ ] Export report generates correct list
- [ ] Copy to clipboard works
- [ ] Report Bug button opens Messenger link

#### Checks Testing (36 checks)
Test on multiple websites to verify:
- [ ] SEO checks (9): Structured Data, Meta Description, Canonical, etc.
- [ ] Mobile checks (4): Viewport, Media Queries, Touch Targets, Text Size
- [ ] Usability checks (2): Favicon, Friendly URLs
- [ ] Accessibility checks (5): Alt Text, Landmarks, ARIA, Labels, Contrast
- [ ] Social checks (2): OpenGraph, iOS Integration
- [ ] Performance checks (4): DOM Size, Images, Fonts, Resource Hints
- [ ] Security checks (3): HTTPS, CSP, Mixed Content
- [ ] Analytics checks (3): Google Analytics, GTM, Facebook Pixel
- [ ] Quality checks (2): Console Errors, Broken Links
- [ ] Privacy checks (2): Cookie Consent, Privacy Policy

#### Language Switching
- [ ] Switch EN → VI: All text changes instantly
- [ ] Switch VI → EN: All text changes instantly
- [ ] Check names translated
- [ ] Check messages translated
- [ ] Check descriptions translated
- [ ] Toast messages translated
- [ ] UI buttons translated

### 4. Build Verification
```bash
npm run build
# ✅ Output: 180.09 KB │ gzip: 57.99 KB
# ✅ No errors
```

### 5. Documentation Links
All updated to latest 2024/2025 resources:
- [x] ✅ `favicon.io` (replaced xiconeditor.com)
- [x] ✅ W3C WAI ARIA (replaced old NCSU)
- [x] ✅ W3C Tutorials (replaced PSU)
- [x] ✅ MDN Docs (replaced cssmediaqueries.com)
- [x] ✅ Google Search Central (replaced techterms)
- [x] ✅ Apple HIG (updated iOS docs)

### 6. Manifest V3 Compliance
- [x] ✅ Manifest version 3
- [x] ✅ Service worker (not background page)
- [x] ✅ Permissions: activeTab, scripting, storage
- [x] ✅ Host permissions configured
- [x] ✅ Content scripts configured
- [x] ✅ Icons (16, 32, 48, 128) included

### 7. Chrome Web Store Assets

#### Required
- [ ] Extension icon 128x128 (PNG)
- [ ] Small promo tile 440x280 (PNG/JPEG)
- [ ] Large promo tile 920x680 (PNG/JPEG) - Optional but recommended
- [ ] Marquee promo tile 1400x560 (PNG/JPEG) - Optional
- [ ] Screenshots (1-5 images, 1280x800 or 640x400)

#### Screenshots to Include
1. Main interface with checks in progress (both EN & VI)
2. Expanded check details showing descriptions
3. Export panel with report
4. Dark mode showcase
5. Mobile responsive checks

#### Store Listing
- [ ] **Title**: Web Developer Checklist (max 45 chars)
- [ ] **Short description**: Analyze websites for best practices - SEO, Accessibility, Performance & more (max 132 chars)
- [ ] **Detailed description**: 
  ```
  🔍 Web Developer Checklist - Your Complete Website Quality Analyzer
  
  Instantly analyze any website for 36 essential web development best practices across 10 categories:
  
  ✨ Key Features:
  • 🌍 Bilingual Support (English & Vietnamese)
  • 🎨 Dark Mode & Light Mode
  • 📊 Export Reports to Clipboard
  • 🔄 Real-time Analysis
  • ♿ WCAG Accessibility Checks
  • 🔒 Security & Privacy Audits
  
  📋 What We Check:
  • SEO (9 checks): Meta tags, Schema.org, XML Sitemap, Twitter Cards
  • Mobile (4 checks): Responsive design, Touch targets, Viewport
  • Accessibility (5 checks): ARIA, Alt text, Color contrast, Form labels
  • Performance (4 checks): DOM size, Image optimization, Fonts
  • Security (3 checks): HTTPS, CSP, Mixed content
  • Social Media (2 checks): OpenGraph, iOS integration
  • Analytics (3 checks): GA, GTM, Facebook Pixel
  • Code Quality (2 checks): Console errors, Broken links
  • Privacy (2 checks): Cookie consent, Privacy policy
  • Usability (2 checks): Favicon, Friendly URLs
  
  🎯 Perfect For:
  • Web developers & designers
  • SEO specialists
  • QA testers
  • Digital agencies
  • Website owners
  
  🚀 Modern Tech Stack:
  • Manifest V3 compliant
  • Built with React + TypeScript
  • Lightning fast analysis
  • Privacy-first (no data collection)
  
  💡 Open Source:
  GitHub: github.com/j2teamnnl/web-developer-checklist
  
  Inspired by Toptal's Web Developer Checklist, rebuilt with modern web standards.
  ```
- [ ] **Category**: Developer Tools
- [ ] **Language**: English (primary), Vietnamese (secondary)
- [ ] **Privacy policy**: Required if collecting data (we don't, so can skip or link to repo)

### 8. Testing Environments

Test on:
- [ ] Chrome (latest) - Windows
- [ ] Chrome (latest) - Mac
- [ ] Chrome (latest) - Linux
- [ ] Edge (Chromium-based)

Test websites:
- [ ] https://example.com (basic)
- [ ] https://github.com (complex SPA)
- [ ] https://stackoverflow.com (heavy content)
- [ ] Your own website
- [ ] HTTP site (to test HTTPS warning)

### 9. Known Limitations (Document These)
- Extension analyzes client-side only (no server-side checks)
- Some checks require page reload for accuracy
- CORS may prevent checking external stylesheets
- Results are snapshot at time of analysis

### 10. Release Notes

**Version 3.2.3 - Language & UX Improvements**

🌍 **Full Internationalization**
- Complete bilingual support (English & Vietnamese)
- Instant language switching without reload
- All 36 checks fully translated
- Descriptions, messages, and UI elements localized

🎨 **Enhanced Dark Mode**
- Improved footer contrast and readability
- Better color schemes for all UI elements

🔗 **Updated Documentation**
- Replaced outdated resource links (6 updates)
- All links now point to 2024/2025 documentation
- Modern tools and references

🐛 **Bug Fixes**
- Fixed language switching requiring page reload
- Fixed hardcoded English strings in UI
- Improved content script injection reliability

⚡ **Technical**
- Manifest V3 compliant
- TypeScript strict mode
- React 18 + Vite build
- 180KB total size (58KB gzipped)

---

## 📦 Publishing Steps

### Chrome Web Store

1. **Build Production Package**
```bash
npm run build
cd dist
zip -r web-developer-checklist-v3.2.3.zip .
```

2. **Upload to Chrome Web Store**
   - Go to: https://chrome.google.com/webstore/devconsole
   - Click "New Item"
   - Upload `web-developer-checklist-v3.2.3.zip`
   - Fill in all store listing information
   - Upload screenshots and promotional images
   - Submit for review

3. **Review Timeline**
   - Initial review: 1-3 business days
   - Updates: Usually faster (few hours to 1 day)

4. **Post-Publication**
   - Monitor reviews and ratings
   - Respond to user feedback
   - Track installation metrics
   - Prepare for next update

### GitHub Release

1. **Create Release Tag**
```bash
git tag -a v3.2.3 -m "Release v3.2.3 - Full i18n support"
git push origin v3.2.3
```

2. **Create GitHub Release**
   - Go to: https://github.com/j2teamnnl/web-developer-checklist/releases
   - Click "Draft a new release"
   - Select tag v3.2.3
   - Copy release notes from above
   - Attach `web-developer-checklist-v3.2.3.zip`
   - Publish release

---

## ✅ Final Checklist Before Submit

- [ ] All tests passed
- [ ] Build successful
- [ ] Version numbers updated everywhere
- [ ] README.md updated with new version info
- [ ] CHANGELOG.md updated
- [ ] Screenshots taken and prepared
- [ ] Store listing text proofread
- [ ] Privacy policy reviewed (if needed)
- [ ] Tested on multiple websites
- [ ] Tested language switching thoroughly
- [ ] No console errors in production
- [ ] Extension size acceptable (<200KB)
- [ ] All links working (especially Report Bug)
- [ ] GitHub repo up to date
- [ ] Clean git history (no sensitive data)

---

## 🎉 You're Ready to Publish!

Good luck with your Chrome Web Store submission! 🚀

Made with ❤️ by J2TeamNNL
# ⚡ Quick Publish Guide

## Step 1: Commit All Changes ✅

```bash
# Add all files including dist/
git add .

# Commit with message
git commit -m "Release v3.2.3 - Full i18n + Pre-built dist"
```

## Step 2: Push to GitHub 🚀

```bash
git push origin main
```

## Step 3: Test Installation 🧪

1. Go to your GitHub repo
2. Click **"Code"** → **"Download ZIP"**
3. Extract the ZIP
4. Open Chrome → `chrome://extensions/`
5. Enable **"Developer mode"**
6. Click **"Load unpacked"**
7. Select the `dist/` folder
8. Test the extension! ✨

## That's It! 🎉

Now anyone can:
- Download your repo ZIP
- Extract it
- Load `dist/` folder in Chrome
- Use the extension immediately!

**No build tools needed!** 🔥

---

## What You Just Did

✅ Committed pre-built `dist/` folder
✅ Users can install without Node.js/npm
✅ Zero compilation required
✅ Professional distribution method

---

## Tell Your Users

Add this to your repo description:

```
🚀 Quick Install: Download ZIP → Extract → Load dist/ in chrome://extensions/
No build required!
```

Share the install link:
```
https://github.com/j2teamnnl/web-developer-checklist/archive/refs/heads/main.zip
```

---

## Next Steps (Optional)

### Create GitHub Release
1. Go to: https://github.com/j2teamnnl/web-developer-checklist/releases/new
2. Tag: `v3.2.3`
3. Title: `v3.2.3 - Full Internationalization`
4. Copy description from CHANGELOG.md
5. Publish!

### Submit to Chrome Web Store
- See [PUBLISH_CHECKLIST.md](PUBLISH_CHECKLIST.md) for detailed steps
- Current build size: 180KB (58KB gzipped) ✅

---

Made with ❤️ by J2TeamNNL
# 🚀 Release Process - Pre-built Distribution

## Why Commit dist/?

Committing the `dist/` folder allows users to:
- ✅ Download ZIP from GitHub and install directly
- ✅ No need for Node.js, npm, or build tools
- ✅ No compilation required
- ✅ Just extract and load in Chrome!

## Release Workflow

### 1. Make Your Changes

Edit source files in `src/`:
```bash
# Make changes to code
# Test locally with npm run dev
```

### 2. Build for Production

```bash
npm run build
```

This creates/updates the `dist/` folder with compiled files.

### 3. Test the Build

```bash
# Load dist/ in chrome://extensions/
# Test all features work correctly
```

### 4. Commit dist/ Folder

```bash
# Add dist folder to git
git add dist/

# Commit with version number
git commit -m "chore: update dist for v3.2.3"

# Or use the helper script
./scripts/prepare-release.sh
```

### 5. Push to GitHub

```bash
git push origin main
```

Now anyone can:
1. Go to: https://github.com/j2teamnnl/web-developer-checklist
2. Click "Code" → "Download ZIP"
3. Extract → Load `dist/` folder in Chrome
4. Done! 🎉

## Quick Release Script

Use the included script:

```bash
./scripts/prepare-release.sh
```

This will:
- Build the extension
- Show you the commit command
- Provide next steps

## Creating GitHub Releases

For major versions, create a GitHub Release:

1. Go to: https://github.com/j2teamnnl/web-developer-checklist/releases
2. Click "Create a new release"
3. Tag: `v3.2.3`
4. Title: `v3.2.3 - Full Internationalization`
5. Description: Copy from CHANGELOG.md
6. Attach `web-developer-checklist-v3.2.3.zip` (optional)
7. Publish!

## Gitignore Setup

The `.gitignore` file is configured to **allow** the `dist/` folder:

```gitignore
# dist/ - COMMENTED OUT: We commit dist/ for easy installation
```

This is intentional for easy user installation.

## File Size Considerations

Current dist size: ~180KB (58KB gzipped)
- Small enough for GitHub
- Fast to download
- No bloat concerns

## User Installation Steps

Once you push `dist/`, users can:

### Method 1: Direct Download
```
1. Download: github.com/j2teamnnl/web-developer-checklist/archive/refs/heads/main.zip
2. Extract ZIP
3. Chrome → chrome://extensions/
4. Enable "Developer mode"
5. "Load unpacked" → Select dist/ folder
6. Done!
```

### Method 2: Git Clone
```bash
git clone https://github.com/j2teamnnl/web-developer-checklist.git
cd web-developer-checklist
# Load dist/ in chrome://extensions/
# No build needed!
```

## Benefits

✅ **Zero Setup** - No Node.js required
✅ **Instant Install** - Download and use
✅ **Always Updated** - dist/ matches latest code
✅ **Less Support** - No build issues from users
✅ **Professional** - Like commercial extensions

## Comparison

| Method | Setup Time | User Requirements | Ease |
|--------|-----------|-------------------|------|
| **Pre-built (dist/)** | 2 minutes | Just Chrome | ⭐⭐⭐⭐⭐ |
| Build from source | 10+ minutes | Node.js, npm, build tools | ⭐⭐ |
| Chrome Web Store | 1 minute | Just Chrome | ⭐⭐⭐⭐⭐ |

Pre-built `dist/` gives Chrome Web Store experience before approval!

---

Made with ❤️ by J2TeamNNL
# 🎉 Web Developer Checklist v3.0 - Release Notes

**Release Date:** November 2, 2025  
**Build:** Production Ready ✅  
**Bundle Size:** 147KB (gzipped: 47KB)

---

## 🚀 What's New in v3.0

### ✨ Major Features
- **Manifest V3** - Migrated from V2 to V3 (modern Chrome Extension standard)
- **TypeScript + React 18** - Complete rewrite with modern stack
- **Vite Build System** - Fast HMR and optimized production builds
- **27 Check Rules** - Comprehensive website analysis across 8 categories
- **Progress Tracking** - Real-time progress bar with check names
- **Debug System** - Logger with chrome.storage persistence

### 🎨 UI/UX Improvements
- **3 Theme Modes:** Light, Dark, Auto (system preference)
- **Auto Language Detection:** Vietnamese (default), English, Auto
- **Progress Bar:** Real-time updates (0% → 100%)
- **Better Contrast:** Fixed "Learn more" link color for dark mode
- **Responsive Design:** Optimized for popup size
- **Smooth Animations:** Category expand/collapse

### 🌍 Internationalization
- **Vietnamese** - Mặc định (175+ keys translated)
- **English** - Full support
- **Auto Detection** - Browser language detection
- **Easy to Extend** - Add new languages easily

### 🔧 Technical Improvements
- **Message-based Architecture** - Content scripts communicate via messages
- **Path Aliases** - Clean imports with `@/` prefix
- **Logger System** - Debug with exportable logs
- **TypeScript Strict Mode** - Type safety throughout
- **ESLint + Prettier** - Code quality tools

---

## 📊 27 Checks Breakdown

### 🔍 SEO (6 checks)
1. ✅ Structured Data for Google Search
2. ✅ Meta Description
3. ✅ Canonical URL
4. ✅ Robots Meta Tag
5. ✅ Page Title (length validation)
6. ✅ Headings Hierarchy (H1-H6)

### 📱 Mobile (4 checks)
1. ✅ Viewport Meta Tag
2. ✅ CSS Media Queries
3. ✅ Touch Target Size (44px minimum)
4. ✅ Text Readability (font size)

### 👤 Usability (2 checks)
1. ✅ Favicon
2. ✅ Friendly URLs (no query params)

### ♿ Accessibility (5 checks)
1. ✅ Image Alt Attributes
2. ✅ WAI-ARIA Landmarks
3. ✅ ARIA Roles & Labels
4. ✅ Form Labels
5. ✅ Color Contrast

### 📱 Social Media (2 checks)
1. ✅ OpenGraph Protocol
2. ✅ Apple iOS Integration

### ⚡ Performance (4 checks)
1. ✅ DOM Size (< 2000 elements)
2. ✅ Image Optimization (lazy loading)
3. ✅ Fonts Loading Strategy (font-display)
4. ✅ Resource Hints (preload/prefetch)

### 🔒 Security (1 check)
1. ✅ HTTPS Usage

### 📊 Analytics (3 checks) 🆕
1. ✅ Google Analytics Detection (GA4)
2. ✅ Google Tag Manager
3. ✅ Facebook Pixel

---

## 🎯 Key Features

### Progress Tracking
```
Analyzing website...
[████████░░░░░░░░░░] 45%
12/27 - Image Optimization
```

### Debug Logs
```javascript
// Console logs with emoji
📊 Starting SEO checks...
🐛 [1/27] Structured Data { progress: 4 }
✅ Checks completed { elapsed: "1234ms" }

// Export logs
window.extensionLogger.downloadLogs()
```

### Theme Switching
- Click 🌙/☀️/🔄 icon to cycle: Light → Dark → Auto
- Auto mode follows system preference (`prefers-color-scheme`)

### Keyboard Shortcut
- **Windows/Linux:** `Ctrl+Shift+D`
- **Mac:** `Command+Shift+D`

---

## 📦 Installation

### For Testing (Developer Mode)
1. Go to `chrome://extensions/`
2. Enable **Developer mode**
3. Click **Load unpacked**
4. Select the `dist/` folder
5. Done! ✅

### For Production (Chrome Web Store)
- Coming soon in Phase 5

---

## 🔧 Technical Stack

```json
{
  "Framework": "React 18.2.0",
  "Language": "TypeScript 5.x",
  "Build": "Vite 5.4.21",
  "Extension": "@crxjs/vite-plugin",
  "Manifest": "V3",
  "Total Bundle": "147KB (gzipped: 47KB)",
  "Content Script": "23KB",
  "Background": "0.6KB",
  "Logger": "2KB"
}
```

---

## 📁 Project Structure

```
src/
├── manifest.json              # Extension config (V3)
├── background/index.ts        # Service worker
├── content/index.ts           # Content script (27 checks)
├── popup/
│   ├── App.tsx               # Main React component
│   ├── components/           # 5 React components
│   ├── hooks/                # 3 custom hooks
│   └── styles/               # CSS with themes
└── shared/
    ├── types/                # TypeScript types
    ├── constants/            # Categories config
    ├── rules/                # 27 check functions
    └── utils/                # Logger system

public/
├── _locales/                 # i18n (en, vi)
└── icons/                    # Extension icons

dist/                         # Production build
```

---

## 🐛 Debug Guide

### View Console Logs
- **Popup:** Right-click popup → Inspect → Console
- **Background:** chrome://extensions/ → "service worker"
- **Content Script:** F12 on website → Console → Filter `[content-script]`

### Export Debug Logs
```javascript
// In any extension console
window.extensionLogger.exportLogs().then(console.log)
window.extensionLogger.downloadLogs()  // Download JSON
window.extensionLogger.clearLogs()     // Clear all
```

### Common Issues
- **Reload extension:** chrome://extensions/ → 🔄
- **Content script not running:** Check console for errors
- **No progress bar:** Check message passing

---

## 📈 Performance

| Metric | Value |
|--------|-------|
| Bundle Size | 147KB |
| Gzipped | 47KB |
| Build Time | ~300ms |
| Checks Runtime | ~1-2s |
| Memory Usage | ~20MB |
| Categories | 8 |
| Total Checks | 27 |

---

## 🔮 Future Plans (v3.1+)

### Phase 3: Security & Performance
- [ ] Content Security Policy check
- [ ] Core Web Vitals (LCP, FID, CLS, INP)
- [ ] WebP/AVIF images detection
- [ ] HTTP/2 protocol check
- [ ] Mixed content detection

### Phase 4: Advanced SEO & Social
- [ ] XML Sitemap validation
- [ ] Twitter Cards
- [ ] Hreflang tags
- [ ] JSON-LD validation
- [ ] Breadcrumbs schema

### Phase 5: PWA & Modern Web
- [ ] Web App Manifest
- [ ] Service Worker detection
- [ ] Add to Home Screen criteria
- [ ] Offline support check

### Phase 6: Code Quality
- [ ] HTML5/CSS validation
- [ ] Broken links checker
- [ ] JavaScript error detection
- [ ] Deprecated APIs check

**Target:** 100+ checks by v4.0

---

## 🙏 Credits

- **Original Extension:** [Toptal Web Developer Checklist](https://www.toptal.com/developers/webdevchecklist)
- **Manifest V3 Migration:** Complete rewrite
- **Modern Stack:** TypeScript + React + Vite
- **Version:** 3.0.0
- **License:** MIT

---

## 📞 Support

- **Debug Guide:** See `DEBUG_GUIDE.md`
- **TODO List:** See `WEB_DEVELOPER_CHECKLIST_TODO.md`
- **GitHub Issues:** Coming soon

---

**Built with ❤️ using modern web technologies**

**Status:** ✅ Production Ready  
**Last Updated:** November 2, 2025  
**Bundle:** dist/ folder (load in Chrome)
# 🚀 Web Developer Checklist v3.1 - Release Notes

**Release Date:** November 2, 2025  
**Build:** Production Ready ✅  
**Bundle Size:** 147KB (gzipped: 47KB)  
**Content Script:** 32KB (gzipped: 9.6KB)

---

## 🎉 What's New in v3.1

### ✨ New Features: +9 Checks Added!

**Total Checks:** 36 (was 27 in v3.0)  
**New Categories:** 2 (Code Quality, Privacy)  
**Total Categories:** 10

---

## 📊 New Checks Breakdown

### 🔍 SEO - 3 New Checks
1. ✅ **XML Sitemap** - Detect sitemap.xml links
2. ✅ **Twitter Cards** - Twitter metadata validation
3. ✅ **Hreflang Tags** - Multi-language SEO support

### 🔒 Security - 2 New Checks  
4. ✅ **Content Security Policy (CSP)** - XSS protection
5. ✅ **Mixed Content** - HTTP resources on HTTPS pages

### 🧩 Code Quality - 2 New Checks (NEW CATEGORY!)
6. ✅ **JavaScript Errors** - Console error detection
7. ✅ **Broken Links** - Detect suspicious/placeholder links

### 🔐 Privacy - 2 New Checks (NEW CATEGORY!)
8. ✅ **Cookie Consent** - GDPR compliance check
9. ✅ **Privacy Policy** - Privacy policy link detection

---

## 📈 Complete Checklist (36 Checks)

### 🔍 SEO (9 checks) - **+3 new**
1. Structured Data
2. Meta Description
3. Canonical URL
4. Robots Meta Tag
5. Page Title
6. Headings Hierarchy
7. **XML Sitemap** 🆕
8. **Twitter Cards** 🆕
9. **Hreflang Tags** 🆕

### 📱 Mobile (4 checks)
1. Viewport Meta Tag
2. CSS Media Queries
3. Touch Target Size
4. Text Readability

### 👤 Usability (2 checks)
1. Favicon
2. Friendly URLs

### ♿ Accessibility (5 checks)
1. Image Alt Attributes
2. WAI-ARIA Landmarks
3. ARIA Roles & Labels
4. Form Labels
5. Color Contrast

### 📱 Social Media (2 checks)
1. OpenGraph Protocol
2. Apple iOS Integration

### ⚡ Performance (4 checks)
1. DOM Size
2. Image Optimization
3. Fonts Loading Strategy
4. Resource Hints

### 🔒 Security (3 checks) - **+2 new**
1. HTTPS Usage
2. **Content Security Policy** 🆕
3. **Mixed Content Detection** 🆕

### 📊 Analytics (3 checks)
1. Google Analytics (GA4)
2. Google Tag Manager
3. Facebook Pixel

### 🧩 Code Quality (2 checks) - **NEW CATEGORY** 🆕
1. **JavaScript Errors** 🆕
2. **Broken Links** 🆕

### 🔐 Privacy (2 checks) - **NEW CATEGORY** 🆕
1. **Cookie Consent (GDPR)** 🆕
2. **Privacy Policy** 🆕

---

## 🎨 UI/UX Improvements

- ✅ **Updated Progress Bar** - Now shows X/36 instead of X/27
- ✅ **2 New Category Icons** - 🧩 (Quality), 🔐 (Privacy)
- ✅ **Better Link Contrast** - Learn more links more visible in dark mode
- ✅ **Improved Logging** - More detailed category-by-category logs

---

## 🌍 Internationalization

- ✅ **English** - 11 new translation keys added
- ✅ **Vietnamese** - 11 new translation keys added
- ✅ **Total i18n keys:** ~250 keys (was ~175)

---

## 🔧 Technical Improvements

### New Rule Files
```
src/shared/rules/
├── seo/
│   ├── xmlSitemap.ts        🆕
│   ├── twitterCards.ts      🆕
│   └── hreflang.ts          🆕
├── security/
│   ├── csp.ts               🆕
│   └── mixedContent.ts      🆕
├── quality/                 🆕 NEW FOLDER
│   ├── consoleErrors.ts     🆕
│   └── brokenLinks.ts       🆕
└── privacy/                 🆕 NEW FOLDER
    ├── cookieConsent.ts     🆕
    └── privacyPolicy.ts     🆕
```

### Updated Files
- ✅ `src/content/index.ts` - +9 check calls
- ✅ `src/shared/constants/categories.ts` - +2 categories
- ✅ `public/_locales/en/messages.json` - +11 keys
- ✅ `public/_locales/vi/messages.json` - +11 keys

---

## 📦 Build Stats

| Metric | v3.0 | v3.1 | Change |
|--------|------|------|--------|
| Total Checks | 27 | 36 | +9 (+33%) |
| Categories | 8 | 10 | +2 |
| Content Script | 23KB | 32KB | +9KB |
| Total Bundle | 147KB | 147KB | Same |
| i18n Keys | ~175 | ~250 | +75 |
| Build Time | ~300ms | ~300ms | Same |

---

## 🎯 Priority Checks Added

All new checks are **HIGH** or **MEDIUM** priority according to 2025 web best practices:

- **HIGH Priority:** CSP, Mixed Content, XML Sitemap, Twitter Cards
- **MEDIUM Priority:** Broken Links, Console Errors, Cookie Consent, Privacy Policy

---

## 🚀 How to Update

### From v3.0 to v3.1
1. Pull latest code
2. Run `npm run build`
3. Reload extension in Chrome (`chrome://extensions/` → 🔄)
4. Done! Extension will now show 36 checks instead of 27

### First Time Installation
1. Go to `chrome://extensions/`
2. Enable Developer Mode
3. Click "Load unpacked"
4. Select `dist/` folder
5. Press `Ctrl+Shift+D` to use!

---

## 🐛 Bug Fixes

- ✅ Fixed unused variables in consoleErrors.ts
- ✅ Fixed JSON syntax in vi/messages.json
- ✅ Improved Learn more link contrast in dark mode

---

## 📊 Comparison with Legacy Extension

**Original Extension (v2.0.3):**
- ~100+ checks (many manual)
- Manifest V2
- No real-time progress
- No dark mode

**This Extension (v3.1):**
- ✅ 36 automated checks
- ✅ Manifest V3
- ✅ Real-time progress tracking
- ✅ 3 theme modes (Light/Dark/Auto)
- ✅ 2 languages + Auto detection
- ✅ Debug logger system
- ✅ Modern React + TypeScript

---

## 🔮 What's Next (v3.2+)

From `WEB_DEVELOPER_CHECKLIST_TODO.md`, still ~60+ checks to add:

### High Priority (Next Sprint)
- [ ] **Core Web Vitals** - LCP, FID, CLS, INP, TTFB
- [ ] **WebP/AVIF Images** - Modern image format detection
- [ ] **Compression** - gzip/brotli encoding
- [ ] **HSTS** - HTTP Strict Transport Security
- [ ] **X-Frame-Options** - Clickjacking protection

### Medium Priority
- [ ] **PWA Manifest** - Progressive Web App support
- [ ] **Service Worker** - Offline capability
- [ ] **HTML5/CSS Validation** - W3C validators
- [ ] **Keyboard Navigation** - A11y improvements
- [ ] **Dark Mode Support** - prefers-color-scheme

**Goal:** 60+ checks by v4.0

---

## 🙏 Credits

- **v3.0 Foundation** - 27 checks, 8 categories
- **v3.1 Additions** - 9 checks, 2 categories
- **Modern Stack** - TypeScript + React 18 + Vite 5
- **Manifest V3** - Latest Chrome Extension standard

---

## 📞 Support

- **Debug Guide:** `DEBUG_GUIDE.md`
- **TODO List:** `WEB_DEVELOPER_CHECKLIST_TODO.md`
- **v3.0 Notes:** `RELEASE_NOTES_v3.0.md`

---

**Built with ❤️ using modern web technologies**

**Status:** ✅ Production Ready  
**Version:** 3.1.0  
**Last Updated:** November 2, 2025  
**Bundle:** dist/ folder (load in Chrome)
# Web Developer Checklist - TODO Phát Triển Lại (Modern Version)

## 🎯 Mục Tiêu
Phát triển lại tiện ích Chrome Extension **Web Developer Checklist** phân tích các trang web để kiểm tra tuân thủ best practices với công nghệ hiện đại nhất.

## 📊 Thông Tin Extension Gốc
- **Tên**: Web Developer Checklist
- **Phiên bản gốc**: 2.0.3
- **Tác giả gốc**: Toptal
- **Manifest Version gốc**: 2 → **Nâng cấp lên V3**
- **Mô tả**: Phân tích website để phát hiện vi phạm best practices

## ✨ Tính Năng Mới (So Với Bản Gốc)
- 🌍 **Đa ngôn ngữ (i18n)** - Hỗ trợ nhiều ngôn ngữ
- 🎨 **Theme switching** - Light mode & Dark mode
- 📱 **Responsive design** - Tối ưu cho nhiều kích thước
- ♿ **Accessibility** - WCAG 2.1 compliant
- ⚡ **Performance** - Fast & lightweight
- 🔒 **Privacy-first** - Không thu thập dữ liệu người dùng
- 🎭 **Modern UI/UX** - Clean, intuitive interface

---

## 📋 DANH SÁCH CÔNG VIỆC ĐÃ HOÀN THÀNH ✅

### Phase 1 & 2: Core Development (COMPLETED)
- ✅ **Project Setup với TypeScript + Vite**
- ✅ **Manifest V3 configuration** 
- ✅ **27 Check Rules đã implement:**
  - SEO (6): Structured Data, Meta Description, Canonical URL, Robots Meta, Page Title, Headings
  - Mobile (4): Viewport, Media Queries, Touch Target Size, Text Readability
  - Usability (2): Favicon, Friendly URLs
  - Accessibility (5): Image Alt, Landmarks, ARIA Roles, Form Labels, Color Contrast
  - Social (2): OpenGraph, iOS Integration
  - Performance (4): DOM Size, Image Optimization, Fonts Loading, Resource Hints
  - Security (1): HTTPS
  - Analytics (3): Google Analytics, GTM, Facebook Pixel
- ✅ **Theme System** (Light/Dark/Auto)
- ✅ **i18n Support** (Vietnamese default, English, Auto detection)
- ✅ **Progress Tracking** với realtime updates
- ✅ **Debug Logger System** với chrome.storage
- ✅ **Message-based Architecture** (content scripts)
- ✅ **Production Build** (~147KB)

---

## 🆕 CHECKS CẦN BỔ SUNG (Best Practices 2025)

### 1. 🔒 Security (Priority: HIGH)
- [ ] **Content Security Policy (CSP)** - Check for CSP headers
- [ ] **X-Frame-Options** - Clickjacking protection
- [ ] **X-Content-Type-Options** - MIME type sniffing protection
- [ ] **HTTP Strict Transport Security (HSTS)** - Force HTTPS
- [ ] **Subresource Integrity (SRI)** - Check for SRI on external scripts
- [ ] **Permissions Policy** - Control browser features
- [ ] **Mixed Content** - Check for HTTP resources on HTTPS pages

### 2. ⚡ Performance (Priority: HIGH)
- [ ] **Core Web Vitals** - LCP, FID, CLS, INP, TTFB
- [ ] **WebP/AVIF Images** - Modern image formats
- [ ] **Compression** - Check gzip/brotli encoding
- [ ] **HTTP/2 or HTTP/3** - Modern protocols
- [ ] **Service Worker** - Offline support
- [ ] **Resource Bundling** - JS/CSS optimization
- [ ] **Critical CSS** - Inline critical path CSS
- [ ] **Render-blocking Resources** - Detect blocking scripts/styles

### 3. 📱 PWA & Modern Web (Priority: MEDIUM)
- [ ] **Web App Manifest** - PWA support
- [ ] **Service Worker Registration**
- [ ] **Offline Page** - Fallback for offline
- [ ] **Push Notifications Support**
- [ ] **Add to Home Screen** - A2HS criteria
- [ ] **Theme Color** - Browser chrome customization

### 4. 🔍 SEO & Crawlability (Priority: HIGH) 
- [ ] **XML Sitemap** - Check for sitemap.xml
- [ ] **Schema.org Validation** - Validate structured data
- [ ] **Hreflang Tags** - Multi-language SEO
- [ ] **Pagination Tags** - rel="prev"/"next"
- [ ] **Twitter Cards** - Twitter metadata
- [ ] **JSON-LD** - Structured data format
- [ ] **Breadcrumbs** - Navigation schema

### 5. ♿ Advanced Accessibility (Priority: HIGH)
- [ ] **Keyboard Navigation** - Tab order & focus management
- [ ] **Screen Reader Testing** - NVDA/JAWS compatibility
- [ ] **Focus Indicators** - Visible focus states
- [ ] **Skip Links** - Skip to main content
- [ ] **Reduced Motion** - prefers-reduced-motion support
- [ ] **High Contrast Mode** - Windows high contrast
- [ ] **Text Spacing** - WCAG 2.1 1.4.12

### 6. 🌐 Code Quality & Validation (Priority: MEDIUM)
- [ ] **HTML5 Validation** - W3C validator
- [ ] **CSS Validation** - CSS validator
- [ ] **JavaScript Errors** - Console error detection
- [ ] **Broken Links** - 404 detection
- [ ] **Deprecated APIs** - Check for deprecated features
- [ ] **ES Module Support** - Modern JS modules

### 7. 🎯 Modern Web APIs (Priority: LOW)
- [ ] **Web Share API** - Native sharing
- [ ] **Payment Request API** - Web payments
- [ ] **Web Authentication** - WebAuthn/Passkeys
- [ ] **Permissions API** - Permission states
- [ ] **Battery Status** - Battery API usage
- [ ] **Network Information** - Connection type

### 8. 📊 Analytics & Privacy (Priority: MEDIUM)
- [ ] **Cookie Consent** - GDPR compliance
- [ ] **Privacy Policy Link** - Check for privacy page
- [ ] **Third-party Scripts** - List all trackers
- [ ] **DNS Prefetching** - Privacy implications
- [ ] **Referrer Policy** - Control referrer info

### 9. 🎨 UI/UX Best Practices (Priority: MEDIUM)
- [ ] **Dark Mode Support** - prefers-color-scheme
- [ ] **Custom 404 Page** - Error page exists
- [ ] **Search Functionality** - Site search
- [ ] **Print Stylesheet** - Print-friendly CSS
- [ ] **Loading States** - Skeleton screens/spinners
- [ ] **Error Handling** - User-friendly errors

### 10. 🔧 DevOps & Monitoring (Priority: LOW)
- [ ] **robots.txt Validation** - Proper format
- [ ] **humans.txt** - Team credits
- [ ] **Security.txt** - Security contact info
- [ ] **Status Page Link** - Service status
- [ ] **Version Headers** - X-Version headers

---

## 📊 SUMMARY

### Đã Hoàn Thành
- ✅ **27/27 checks cơ bản** từ Phase 1 & 2
- ✅ **8/8 categories** đã implement
- ✅ **All core features** hoạt động

### Cần Bổ Sung (Theo Best Practices 2025)
- 🔴 **~70+ checks mới** cần thêm
- 🔴 **Core Web Vitals** - Quan trọng cho SEO
- 🔴 **Security headers** - Bảo mật hiện đại
- 🔴 **PWA support** - Progressive Web Apps
- 🔴 **Advanced accessibility** - WCAG 2.1 AA

### Priority Order
1. **Security & CSP checks** (Bảo mật)
2. **Core Web Vitals** (Performance)
3. **Advanced SEO** (XML Sitemap, Twitter Cards)
4. **Accessibility WCAG 2.1** (Keyboard, Screen readers)
5. **PWA & Modern APIs** (Optional)

---

## 🎯 V3.2 - FULL-PAGE APP UX OVERHAUL (In Progress)

### Major Changes
- [x] **Bỏ Popup** - Chuyển sang Full-Page App ✅
- [x] **Language Switcher** - Toggle VI/EN/Auto với notification ✅ (Fixed dynamic switching)
- [x] **Filter Button** - Show All / Incomplete Only ✅
- [x] **Export to List** - Simple bullet list với Copy button ✅
- [x] **Toast Notifications** - User feedback cho mọi actions ✅

### Recent Fixes (v3.2.3)
- ✅ **i18n Dynamic Switching** - Tạo custom i18n system không phụ thuộc Chrome API
- ✅ **Footer Dark Mode** - Cải thiện contrast và màu sắc trong dark mode
- ✅ **Check Descriptions i18n** - Mô tả từng check giờ hỗ trợ đa ngôn ngữ (EN/VI)
- ✅ **Check Messages i18n** - Messages hardcode giờ tự động dịch theo ngôn ngữ
- ✅ **LanguageContext** - Global state management cho language switching
- ✅ **Instant Language Switch** - Đổi ngôn ngữ không cần reload trang
- ✅ **Updated Documentation Links** - Thay thế links cũ/hỏng bằng tài liệu mới nhất:
  - `xiconeditor.com` → `favicon.io`
  - `accessibility.oit.ncsu.edu` → `w3.org/WAI`
  - `accessibility.psu.edu` → `w3.org/WAI/tutorials`
  - `cssmediaqueries.com` → `MDN`
  - `techterms.com` → `Google Search Central`
  - `developer.apple.com/library/ios` → Modern HIG docs

### UI/UX Features
- [x] Click extension icon → Mở tab mới (không còn popup nhỏ) ✅
- [x] Full-width layout (max-width: 1200px, centered) ✅
- [x] Toolbar: Theme + Language + Filter + Export buttons ✅
- [x] Giữ dropdown categories layout hiện tại ✅
- [x] Toast notifications: top-right, auto-dismiss 3s ✅

### New Components
- [x] LanguageSwitcher.tsx - Toggle ngôn ngữ ✅
- [x] FilterDropdown.tsx - Toggle filter ✅
- [x] ExportPanel.tsx - Export danh sách + Copy ✅
- [x] Toast.tsx - Notification system ✅

### New Hooks
- [x] useFilter.ts - Filter logic (hide PASS checks) ✅
- [x] useExport.ts - Export to bullet list + Copy ✅
- [x] useI18n.ts - Custom i18n with dynamic language switching ✅

### Export Format
```
- Meta Description (FAIL)
- Page Title (NA)
- XML Sitemap (FAIL)
```

### i18n Keys
- [x] language_switcher, filter_all, filter_incomplete ✅
- [x] export_button, copy_button ✅
- [x] toast_copied, toast_language_changed, toast_filter_toggled ✅

**Estimate:** 5-6 hours  
**Status:** ✅ **COMPLETED** (with dynamic language switching fix)  
**Version:** v3.2.3 - Ready for Chrome Web Store! 🚀
  ├── content/
  ├── popup/
  ├── shared/
  │   ├── components/
  │   ├── hooks/
  │   ├── utils/
  │   ├── types/
  │   ├── constants/
  │   └── i18n/
  ├── styles/
  │   ├── themes/
  │   └── variables/
  └── assets/
  ```

#### 1.2 Manifest V3 Configuration
- [ ] **Tạo manifest.json với Manifest V3**
  - `manifest_version: 3`
  - Metadata: name, version, description với i18n support
  - Icons cho nhiều sizes (16, 32, 48, 128)
  
- [ ] **Permissions configuration**
  - `activeTab` - truy cập tab hiện tại
  - `scripting` - inject scripts động
  - `storage` - lưu settings (theme, language)
  - Host permissions: `"https://*/"`, `"http://*/"`
  
- [ ] **Action (browser_action thay thế)**
  - Default popup: `popup.html`
  - Default icon với theme variants
  - Default title với i18n
  
- [ ] **Background Service Worker**
  - Thay thế background scripts bằng service worker
  - Type: "module" để dùng ES modules
  
- [ ] **Commands & Keyboard Shortcuts**
  - Default: `Alt+W` (Windows/Linux) / `Command+W` (Mac)
  - Configurable trong extension settings
  
- [ ] **i18n configuration**
  - `default_locale`: "en"
  - Tạo `_locales/` folder structure

#### 1.3 Build System & Development Tools
- [ ] **Build tool setup (Vite hoặc Webpack 5)**
  - Chọn Vite cho speed và modern features
  - Config cho multiple entry points (popup, content, background)
  - Asset handling (images, fonts, SVG)
  - CSS preprocessing (SCSS hoặc PostCSS)
  
- [ ] **TypeScript configuration**
  - Strict mode enabled
  - Type definitions cho Chrome Extension API
  - Path mapping cho clean imports
  
- [ ] **Hot Module Replacement (HMR)**
  - Setup HMR cho development
  - Auto-reload extension khi code thay đổi
  - Preserve extension state khi reload
  
- [ ] **Build scripts**
  - `npm run dev` - development với watch mode
  - `npm run build` - production build với minification
  - `npm run build:zip` - tạo zip file cho Chrome Web Store
  
- [ ] **Code Quality Tools**
  - ESLint với config hiện đại (Airbnb hoặc Standard)
  - Prettier cho code formatting
  - Husky + lint-staged cho pre-commit hooks
  - TypeScript strict checks

#### 1.4 State Management & Data Flow
- [ ] **Storage Strategy**
  - Sử dụng `chrome.storage.sync` cho user preferences
  - Sử dụng `chrome.storage.local` cho cache
  - Implement storage wrapper với TypeScript types
  
- [ ] **State Management**
  - Context API (nếu dùng React) hoặc Vuex/Pinia (nếu dùng Vue)
  - Global state cho: theme, language, user settings
  - Local state cho: check results, UI state
  
- [ ] **Message Passing Architecture**
  - Define message types với TypeScript interfaces
  - Content Script ↔ Service Worker ↔ Popup
  - Error handling cho failed messages

---

### 2. 🎨 UI/UX Design & Components

#### 2.1 Theme System Implementation
- [ ] **Design Token System**
  - Tạo CSS variables cho colors, spacing, typography
  - Light theme color palette:
    - Background: whites & light grays
    - Primary: blues
    - Success: greens
    - Error: reds
    - Text: dark grays
  - Dark theme color palette (based on code gốc):
    - Background: `#262d3d`, `#455065`
    - Primary: `#204ecf`
    - Success: `#00cc83`
    - Error: `#d42551`
    - Text: whites & light grays
  
- [ ] **Theme Switching Mechanism**
  - Toggle button trong popup header
  - Lưu preference vào `chrome.storage.sync`
  - Apply theme ngay lập tức (không reload)
  - Smooth transition animation giữa themes
  - Icon: 🌙 (dark mode) / ☀️ (light mode)
  
- [ ] **Theme Files Structure**
  - `themes/light.css` - Light mode variables
  - `themes/dark.css` - Dark mode variables
  - `themes/base.css` - Common styles
  - Dynamic theme loading logic

#### 2.2 Internationalization (i18n) Setup
- [ ] **i18n Framework**
  - Sử dụng Chrome Extension i18n API: `chrome.i18n`
  - Hoặc library: `i18next` cho advanced features
  - React: `react-i18next` / Vue: `vue-i18n`
  
- [ ] **Language Files Structure**
  ```
  _locales/
  ├── en/
  │   └── messages.json
  ├── vi/
  │   └── messages.json
  ├── ja/
  │   └── messages.json
  └── zh_CN/
      └── messages.json
  ```
  
- [ ] **Translation Keys Organization**
  - UI labels: `ui_*`
  - Check categories: `category_*`
  - Check items: `check_*`
  - Descriptions: `desc_*`
  - Error messages: `error_*`
  
- [ ] **Language Switcher**
  - Dropdown menu trong popup (có thể trong settings)
  - Ngôn ngữ hỗ trợ ban đầu:
    - 🇺🇸 English (en)
    - 🇻🇳 Tiếng Việt (vi)
    - 🇯🇵 日本語 (ja)
    - 🇨🇳 简体中文 (zh_CN)
  - Auto-detect browser language làm default
  - Lưu preference vào storage

#### 2.3 Popup Interface Components
- [ ] **Header Component**
  - Logo (responsive size)
  - Title (i18n: `__MSG_extensionName__`)
  - Theme toggle button
  - Language selector button/dropdown
  - Minimize/expand animation
  
- [ ] **Settings Bar (Optional)**
  - Quick access settings
  - Export results button
  - Refresh/re-check button
  
- [ ] **Results Display Area**
  - Scrollable container (max-height: ~420px)
  - Smooth scroll behavior
  - Custom scrollbar styling (per theme)
  
- [ ] **Category Sections**
  - Collapsible category headers
  - Category icons/emojis:
    - 🔍 SEO
    - 📱 Mobile
    - 👤 Usability
    - ♿ Accessibility
    - 📱 Social Media
    - ⚡ Performance
  - Category summary: X/Y checks passed
  
- [ ] **Check Items**
  - 3 states với visual indicators:
    - ✅ Pass - green/`#00cc83`
    - ❌ Fail - red/`#d42551`
    - ❓ N/A - orange/`#e59c01`
  - Click to expand/collapse details
  - Smooth expand animation
  - Icons: check, cross, question mark (SVG)
  
- [ ] **Check Item Details**
  - Description text (i18n)
  - "Learn more" link
  - Code gốc: OpenGraph có visual breakdown
  - Copy button cho technical info
  
- [ ] **Progress Bar Component**
  - Animated width transition
  - Color changes based on percentage:
    - 0-50%: red
    - 51-80%: orange
    - 81-100%: green
  - Text: "Checks passed: X/Y" (i18n)
  - Percentage text display
  
- [ ] **Footer Component**
  - "More info" link (i18n)
  - Extension version
  - Optional: GitHub/feedback link

#### 2.4 Modern UI Enhancements
- [ ] **Microinteractions**
  - Hover effects trên clickable elements
  - Ripple effect khi click
  - Loading states với skeleton screens
  - Success/error toast notifications
  
- [ ] **Animations**
  - Fade in khi popup opens
  - Slide/expand cho collapsible items
  - Progress bar fill animation
  - Theme transition animation
  
- [ ] **Responsive Design**
  - Min width: 320px, Max width: 400px
  - Flexible height based on content
  - Touch-friendly (44px min touch targets)
  
- [ ] **Icons & Assets**
  - SVG icons cho scalability
  - Icons cần thiết:
    - check.svg, cross.svg, question.svg
    - arrow-right.svg, chevron-down.svg
    - sun.svg (light theme), moon.svg (dark theme)
    - globe.svg (language selector)
    - refresh.svg, export.svg
    - category icons
  - Logo variants cho light/dark themes
  
- [ ] **Typography**
  - System font stack cho performance
  - Fallback: `-apple-system, BlinkMacSystemFont, "Segoe UI", ...`
  - Hoặc web font: Inter, Roboto (load optimized)
  - Font sizes: responsive scale
  - Line heights cho readability

---

### 3. 🔍 Rules Engine & Checking Logic

#### 3.1 Core Rules Architecture
- [ ] **Rule Definition System**
  - Interface cho mỗi rule: `RuleDefinition<T>`
  - Properties: id, category, name, description, check function
  - Return type: `CheckResult` với status, message, details
  - TypeScript types cho type safety
  
- [ ] **Rule Categories Organization**
  - Enum hoặc constants cho categories
  - Category metadata: name (i18n), icon, color
  - Group rules by category
  
- [ ] **Rule Execution Engine**
  - Run all rules parallel khi có thể
  - Sequential cho rules có dependencies
  - Timeout mechanism (max 5s per rule)
  - Error handling không block other rules
  - Progress tracking khi rules execute
  
- [ ] **Caching Strategy**
  - Cache results trong session
  - Invalidate khi URL changes
  - Cache external requests (robots.txt, etc.)

#### 3.2 SEO Checks (🔍)
- [ ] **Structured Data (Schema.org)**
  - Kiểm tra microdata: `document.querySelector("[itemscope]")`
  - Kiểm tra JSON-LD: `script[type='application/ld+json']`
  - Parse và validate schema types
  - Hiển thị schema types found
  - Link: http://schema.org/
  
- [ ] **Meta Description**
  - Check: `head > meta[name="description"]`
  - Validate content không empty
  - Check length: 150-160 characters (optimal)
  - Show preview của description
  - Link: https://moz.com/learn/seo/meta-description
  
- [ ] **Page Title**
  - Check `<title>` tag exists
  - Validate length: 50-60 characters
  - Không duplicate với description
  
- [ ] **Robots.txt**
  - Fetch: `${origin}/robots.txt`
  - Check status code 200
  - Parse và show basic info (user-agents, directives)
  - Link: http://tools.seobook.com/robots-txt/
  
- [ ] **XML Sitemap**
  - Check trong robots.txt
  - Hoặc try fetch: `/sitemap.xml`
  - Validate format nếu found
  
- [ ] **Canonical URL**
  - Check: `link[rel="canonical"]`
  - Validate URL format
  - Check không self-referencing incorrectly

#### 3.3 Mobile Checks (📱)
- [ ] **Viewport Meta Tag**
  - Check: `meta[name="viewport"]`
  - Validate content có `width=device-width`
  - Check `initial-scale=1`
  - Link: https://developer.mozilla.org/en-US/docs/Mozilla/Mobile/Viewport_meta_tag
  
- [ ] **CSS Media Queries**
  - Check inline `<style>` tags cho `@media`
  - Check `<link media="...">` attributes (not just "screen")
  - Fetch external stylesheets và parse
  - Check `CSSMediaRule` trong styleSheets
  - Báo responsive breakpoints found
  - Link: http://cssmediaqueries.com/
  
- [ ] **Touch Icons (Mobile)**
  - Apple: `link[rel="apple-touch-icon"]`
  - Android: check manifest.json có icons
  - Microsoft: `meta[name="msapplication-TileImage"]`
  
- [ ] **Mobile-Friendly Text Size**
  - Check font-size không quá nhỏ (<12px)
  - Scan computed styles của text elements

#### 3.4 Usability Checks (👤)
- [ ] **Favicon**
  - Check: `link[rel="icon"]` hoặc `link[rel="shortcut icon"]`
  - Check: `meta[itemprop="image"]`
  - Fallback: fetch `/favicon.ico` (AJAX)
  - Validate image format (ico, png, svg)
  - Link: http://www.xiconeditor.com/
  
- [ ] **Friendly URLs**
  - Check URL structure
  - Avoid query params `?` (code gốc rule)
  - Prefer dashes over underscores
  - No excessive parameters
  - Link: http://www.techterms.com/definition/friendly_url
  
- [ ] **HTML Validation**
  - Call W3C validator API: `validator.nu`
  - Parse JSON response
  - Count errors vs warnings
  - Show error count badge
  - Link to full report
  - Link: http://validator.nu/
  
- [ ] **404 Error Page**
  - Detect nếu đang ở 404 page
  - Check custom 404 vs default
  
- [ ] **Language Declaration**
  - Check: `<html lang="...">` attribute
  - Validate language code format

#### 3.5 Accessibility Checks (♿)
- [ ] **WAI-ARIA Landmarks**
  - Check roles: `[role]` attributes
  - Check semantic HTML5: `main`, `header`, `footer`, `nav`, `aside`, `section`, `article`
  - Count landmarks found
  - Recommend missing landmarks
  - Link: http://accessibility.oit.ncsu.edu/blog/2011/06/30/using-aria-landmarks-a-demonstration/
  
- [ ] **Image Alt Attributes**
  - Query: `img:not([alt])`
  - Count images without alt
  - List problematic images (src preview)
  - Check alt không empty string
  - Link: http://accessibility.psu.edu/images
  
- [ ] **Form Labels**
  - Check all `<input>` có associated `<label>`
  - Check via `for` attribute hoặc wrapping
  - Aria-label as alternative
  
- [ ] **Heading Hierarchy**
  - Check h1-h6 structure
  - Warn nếu skip levels (h1 → h3)
  - Recommend chỉ 1 h1 per page
  
- [ ] **Color Contrast**
  - Sample text elements
  - Check contrast ratio (WCAG AA: 4.5:1)
  - Use computed styles
  
- [ ] **Keyboard Navigation**
  - Check interactive elements có `tabindex`
  - Warn về `tabindex` > 0
  - Check focus styles not disabled

#### 3.6 Social Media Integration (📱)
- [ ] **OpenGraph Protocol**
  - Required tags check:
    - `meta[property="og:title"]`
    - `meta[property="og:type"]`
    - `meta[property="og:image"]`
    - `meta[property="og:url"]`
  - Optional: description, site_name
  - Visual breakdown (như code gốc)
  - Show content previews
  - Link: http://ogp.me/
  
- [ ] **Twitter Cards**
  - Check: `meta[name="twitter:card"]`
  - Types: summary, summary_large_image, etc.
  - Related tags: title, description, image
  - Link: https://developer.twitter.com/en/docs/twitter-for-websites/cards
  
- [ ] **Apple iOS Integration**
  - Check: `link[rel^="apple-"]`
  - apple-touch-icon
  - apple-mobile-web-app-capable
  - apple-mobile-web-app-status-bar-style
  - Link: Apple Developer docs

#### 3.7 Performance Checks (⚡)
- [ ] **DOM Elements Count**
  - Count: `document.getElementsByTagName("*").length`
  - Threshold: < 2000 (pass), 2000-3000 (warning), > 3000 (fail)
  - Show exact count
  - Link: https://web.dev/dom-size/
  
- [ ] **Images without Dimensions**
  - Check `<img>` tags missing width/height
  - Cause layout shifts (CLS)
  
- [ ] **Inline Scripts/Styles**
  - Count `<script>` và `<style>` inline tags
  - Recommend externalize cho caching
  
- [ ] **Resources over HTTPS**
  - Check mixed content warnings
  - Scan resources (img, script, link src/href)
  
- [ ] **Compression Check**
  - Check response headers cho gzip/brotli
  - Requires background script to check

#### 3.8 Security Checks (🔒) - NEW
- [ ] **HTTPS Usage**
  - Check protocol is https://
  - Warn nếu http://
  
- [ ] **Content Security Policy**
  - Check: `meta[http-equiv="Content-Security-Policy"]`
  - Or check HTTP headers (via background)
  
- [ ] **X-Frame-Options**
  - Check headers để prevent clickjacking
  
- [ ] **Secure Cookies**
  - Check cookies có Secure flag (requires background)

---

### 4. ⚙️ Technical Implementation

#### 4.1 Content Script Architecture
- [ ] **Script Injection Strategy**
  - Inject via `chrome.scripting.executeScript` (Manifest V3)
  - Run at `document_end` hoặc `document_idle`
  - Isolated world execution
  
- [ ] **Rules Execution Flow**
  - Load rule definitions
  - Execute synchronous checks first
  - Queue asynchronous checks (API calls)
  - Send progressive updates về popup
  - Final aggregated results
  
- [ ] **DOM Analysis Module**
  - Query selectors cho các checks
  - Traverse DOM efficiently
  - Extract meta information
  - Parse structured data
  
- [ ] **Result Data Structure** (TypeScript)
  ```typescript
  interface CheckResults {
    url: string;
    currentPage: string;
    timestamp: number;
    categories: {
      [key: string]: CategoryResults;
    }
  }
  
  interface CategoryResults {
    name: string;
    icon: string;
    checks: CheckResult[];
    summary: {
      total: number;
      passed: number;
      failed: number;
      na: number;
    }
  }
  
  interface CheckResult {
    id: string;
    name: string;
    status: 'pass' | 'fail' | 'na' | 'loading';
    message?: string;
    details?: any;
    link?: string;
    description?: string;
  }
  ```

- [ ] **Message Passing**
  - Send results với type: `CHECK_COMPLETE`
  - Progressive updates: `CHECK_PROGRESS`
  - Error handling: `CHECK_ERROR`
  - Request re-check: `RE_CHECK`

#### 4.2 Popup Application Logic
- [ ] **Framework Choice**
  - Option 1: **React** với hooks
    - Fast, component-based
    - Good ecosystem
    - react-i18next cho i18n
  - Option 2: **Vue 3** với Composition API
    - Lightweight, reactive
    - vue-i18n built-in support
  - Option 3: **Vanilla JS** với Web Components
    - Zero dependencies
    - Native performance
  
- [ ] **Popup Initialization**
  - Load saved preferences (theme, language)
  - Apply theme immediately
  - Setup i18n
  - Query active tab
  - Inject content script
  - Show loading state
  
- [ ] **State Management**
  - Global state:
    - User preferences (theme, language)
    - Current check results
    - UI state (expanded items)
  - Local component state
  - Persist preferences to storage
  
- [ ] **Event Handlers**
  - Theme toggle:
    - Update CSS variables
    - Save to storage
    - Animate transition
  - Language change:
    - Update i18n locale
    - Re-render text
    - Save to storage
  - Check item click:
    - Toggle expand/collapse
    - Smooth animation
  - Link clicks:
    - Open in new tab
    - Track click (optional)
  - Refresh button:
    - Re-run checks
    - Show loading state
  
- [ ] **Progressive Rendering**
  - Render categories as data arrives
  - Update progress bar in real-time
  - Skeleton loading states
  - Smooth transitions
  
- [ ] **Export Functionality**
  - Export results as JSON
  - Export as PDF report
  - Copy to clipboard
  - Share via URL (optional)

#### 4.3 Background Service Worker
- [ ] **Service Worker Setup (MV3)**
  - Event-driven architecture
  - No persistent background page
  - Handle extension lifecycle
  
- [ ] **Message Router**
  - Route messages giữa content script ↔ popup
  - Handle multiple tabs
  - Queue messages nếu popup closed
  
- [ ] **Network Requests Handler**
  - Fetch robots.txt, favicon, etc.
  - Handle CORS issues
  - Cache responses
  - Add request headers
  
- [ ] **Storage Manager**
  - Wrapper cho `chrome.storage.sync` và `local`
  - Default values
  - Migration logic cho version updates
  - Clear old data
  
- [ ] **Browser Compatibility Layer**
  - Polyfill cho Firefox: `browser` API
  - Feature detection
  - Fallback strategies

#### 4.4 HTTP Request Module
- [ ] **Fetch Wrapper với TypeScript**
  - Generic fetch function với timeout
  - Error handling
  - Retry logic
  - Cache mechanism
  
- [ ] **External API Calls**
  - **Robots.txt**: `GET ${origin}/robots.txt`
  - **Favicon fallback**: `GET ${origin}/favicon.ico`
  - **W3C Validator**: `https://validator.nu?out=json&doc=${url}`
  - **Remote CSS files**: Parse cho media queries
  
- [ ] **Request Queue**
  - Limit concurrent requests (max 3-5)
  - Priority queue
  - Cancel pending on page change
  
- [ ] **Response Parser**
  - Parse robots.txt format
  - Parse HTML validator JSON
  - Extract CSS rules
  - Handle malformed responses

#### 4.5 Storage & Settings Module
- [ ] **Settings Schema**
  ```typescript
  interface UserSettings {
    theme: 'light' | 'dark' | 'auto';
    language: string;
    autoCheck: boolean;
    showNotifications: boolean;
    enabledChecks: string[];
  }
  ```
  
- [ ] **Storage API Wrapper**
  - `getSettings()`: Load từ chrome.storage
  - `updateSettings()`: Save changes
  - `resetSettings()`: Restore defaults
  - Type-safe với TypeScript
  
- [ ] **Settings Sync**
  - Sync across devices với `chrome.storage.sync`
  - Fallback to local nếu sync fails
  - Conflict resolution
  
- [ ] **Settings UI (Optional)**
  - Separate settings page hoặc modal
  - Checkboxes để enable/disable checks
  - Theme preview
  - Language selector
  - Export/import settings

---

### 5. ✅ Testing & Quality Assurance

#### 5.1 Unit Testing Setup
- [ ] **Test Framework**
  - Jest cho unit tests
  - Testing Library cho component tests
  - TypeScript support
  
- [ ] **Test Coverage**
  - Rule functions: 100% coverage goal
  - Utility functions
  - Storage wrapper
  - Message handlers
  
- [ ] **Mock System**
  - Mock Chrome Extension APIs
  - Mock DOM environment (JSDOM)
  - Mock fetch requests
  - Mock storage

#### 5.2 Rule Testing
- [ ] **Individual Rule Tests**
  - Test mỗi rule với sample DOM
  - Test edge cases
  - Test error handling
  - Mock external API responses
  
- [ ] **Test Data Sets**
  - Valid HTML samples
  - Invalid HTML samples
  - Edge case scenarios
  - Real-world website snapshots

#### 5.3 Integration Testing
- [ ] **End-to-End Tests**
  - Puppeteer hoặc Playwright
  - Load extension trong browser
  - Navigate to test pages
  - Verify check results
  
- [ ] **Test Websites**
  - Static HTML site
  - React SPA
  - Vue app
  - WordPress blog
  - E-commerce site
  - News site
  
- [ ] **Cross-browser Testing**
  - Chrome (latest + 2 previous versions)
  - Edge
  - Firefox (with polyfills)
  - Safari (nếu support)

#### 5.4 Performance Testing
- [ ] **Metrics to Track**
  - Execution time per rule
  - Total check time
  - Memory usage
  - DOM query performance
  
- [ ] **Performance Benchmarks**
  - Test với large DOMs (5000+ elements)
  - Test với slow network
  - Test với heavy stylesheets
  - Memory leak detection

#### 5.5 Accessibility Testing
- [ ] **Extension UI Accessibility**
  - Screen reader compatible
  - Keyboard navigation
  - Color contrast
  - ARIA labels
  
- [ ] **axe-core Integration**
  - Test popup accessibility
  - Automated a11y checks

#### 5.6 Visual Regression Testing
- [ ] **Screenshot Comparison**
  - Percy hoặc Chromatic
  - Test both themes (light/dark)
  - Test different languages
  - Test different screen sizes

---

### 6. 📖 Documentation

#### 6.1 User Documentation
- [ ] **README.md**
  - Project overview
  - Features list với screenshots
  - Installation guide
  - Usage instructions
  - Keyboard shortcuts
  - Supported browsers
  - Changelog
  
- [ ] **User Guide** (Wiki hoặc docs site)
  - What each check means
  - How to fix issues
  - Best practices explained
  - Troubleshooting
  
- [ ] **FAQ**
  - Common questions
  - Known issues
  - Performance tips

#### 6.2 Developer Documentation
- [ ] **CONTRIBUTING.md**
  - How to contribute
  - Code style guide
  - Commit message convention
  - PR process
  - Development setup
  
- [ ] **ARCHITECTURE.md**
  - System overview diagram
  - Data flow
  - File structure explanation
  - Design decisions
  
- [ ] **API Documentation**
  - Rule definition API
  - Message types
  - Storage schema
  - TypeScript interfaces
  
- [ ] **Inline Code Documentation**
  - JSDoc comments cho functions
  - Complex logic explanations
  - TODO/FIXME notes
  - Type annotations

#### 6.3 Translation Guide
- [ ] **i18n Contributing Guide**
  - How to add new language
  - Translation keys structure
  - Testing translations
  - RTL support (nếu cần)

---

### 7. 🚀 Build & Deployment

#### 7.1 Build Configuration
- [ ] **Production Build**
  - Minification
  - Tree shaking
  - Source maps (separate)
  - Asset optimization
  - Bundle size analysis
  
- [ ] **Development Build**
  - Fast rebuild
  - Source maps inline
  - No minification
  - Debug mode enabled
  
- [ ] **Environment Variables**
  - `NODE_ENV`: development/production
  - API endpoints
  - Feature flags

#### 7.2 Chrome Web Store Publishing
- [ ] **Store Listing Preparation**
  - Extension name (i18n)
  - Short description (132 chars)
  - Detailed description
  - Category selection
  - Keywords/tags
  
- [ ] **Visual Assets**
  - Icons: 16x16, 32x32, 48x48, 128x128
  - Screenshots: 1280x800 hoặc 640x400 (5 images)
  - Promotional images:
    - Marquee: 1400x560
    - Small tile: 440x280
  - Video trailer (optional)
  
- [ ] **Privacy & Compliance**
  - Privacy policy page
  - Data usage disclosure
  - Permissions justification
  - Terms of service
  
- [ ] **Submission Package**
  - Zip file từ `dist/`
  - Version number
  - Release notes
  - Test accounts (nếu cần)

#### 7.3 Versioning & Releases
- [ ] **Semantic Versioning**
  - MAJOR.MINOR.PATCH
  - Beta/alpha channels
  - Update manifest.json version
  
- [ ] **Release Process**
  - Git tags cho releases
  - GitHub Releases với notes
  - Automated release notes generation
  
- [ ] **Changelog Management**
  - Keep CHANGELOG.md updated
  - Format: date, version, changes
  - Link to commits/PRs

#### 7.4 CI/CD Pipeline
- [ ] **GitHub Actions Setup**
  - Run tests on PR
  - Lint check
  - Build verification
  - Auto-deploy to Chrome Web Store (với approval)
  
- [ ] **Pre-commit Hooks**
  - Lint-staged
  - Type check
  - Format code
  - Run quick tests

---

### 8. 🌟 Advanced Features & Future Enhancements

#### 8.1 Additional Checks (Phase 2)
- [ ] **SEO Advanced**
  - Meta keywords (historical)
  - hreflang tags
  - Structured breadcrumbs
  - Canonical chains
  
- [ ] **Performance Advanced**
  - Lazy loading images
  - Font loading strategies
  - Critical CSS
  - Resource hints (preload, prefetch)
  - Core Web Vitals estimate
  
- [ ] **Security Advanced**
  - Subresource Integrity (SRI)
  - Permission Policy
  - CORS configuration
  - Cookie attributes (SameSite)
  
- [ ] **Accessibility Advanced**
  - Skip links
  - Focus indicators
  - Reduced motion support
  - High contrast mode

#### 8.2 Premium Features Ideas
- [ ] **Historical Tracking**
  - Save check history
  - Compare over time
  - Trend charts
  - Improvement tracking
  
- [ ] **Batch Checking**
  - Check multiple URLs
  - Sitemap crawler
  - CSV import/export
  - Scheduled checks
  
- [ ] **Custom Rules**
  - User-defined checks
  - Rule templates
  - Share rules với team
  - Import/export rules
  
- [ ] **Team Features**
  - Shared results
  - Comments/notes
  - Assignment workflow
  - Slack/Discord integration

#### 8.3 Reporting & Export
- [ ] **Export Formats**
  - JSON (raw data)
  - PDF report (formatted)
  - CSV (tabular)
  - HTML (standalone)
  - Markdown
  
- [ ] **Report Customization**
  - Select checks to include
  - Company branding
  - Custom notes
  - Executive summary
  
- [ ] **Share & Collaborate**
  - Generate shareable link
  - Embed results
  - Public/private reports

#### 8.4 Developer Tools Integration
- [ ] **DevTools Panel**
  - Live checking while developing
  - Persistent sidebar
  - Auto-refresh on changes
  
- [ ] **CLI Tool**
  - Run checks from terminal
  - CI/CD integration
  - Puppeteer-based
  - JSON output
  
- [ ] **VSCode Extension**
  - Inline hints
  - Quick fixes
  - Real-time validation

#### 8.5 AI-Powered Features
- [ ] **Smart Suggestions**
  - AI-generated fixes
  - Context-aware recommendations
  - Code snippets
  
- [ ] **Content Analysis**
  - Readability score
  - SEO content optimization
  - Accessibility insights

---

### 9. 🎯 Implementation Roadmap

#### Phase 1: MVP (4-6 weeks)
- [x] Project setup & architecture
- [x] Manifest V3 configuration
- [x] Core UI components
- [x] Theme system (light/dark)
- [x] i18n framework setup
- [x] All original checks implemented
- [x] Basic testing
- [x] Chrome Web Store submission

#### Phase 2: Enhanced Features (2-3 weeks)
- [ ] Additional checks (Security, Advanced A11y)
- [ ] Export functionality
- [ ] Settings page
- [ ] Comprehensive testing
- [ ] Performance optimizations
- [ ] Documentation complete

#### Phase 3: Advanced Features (3-4 weeks)
- [ ] Historical tracking
- [ ] Custom rules
- [ ] Reporting system
- [ ] Cross-browser support
- [ ] Beta testing
- [ ] Community feedback

#### Phase 4: Polish & Growth (Ongoing)
- [ ] User feedback implementation
- [ ] Bug fixes
- [ ] Performance tuning
- [ ] Marketing
- [ ] Premium features consideration

---

## 🛠 Tech Stack Đề Xuất (Modern 2024+)

### Core Technologies
- **TypeScript 5.x** - Type safety, better DX
- **HTML5** - Semantic markup
- **CSS3** - Modern styling với CSS Variables
- **Chrome Extension API (Manifest V3)** - Latest standard

### Frontend Framework (Choose One)
**Option A: React + Ecosystem** ⭐ Recommended
- React 18+ với Hooks
- react-i18next cho i18n
- Zustand hoặc Context API cho state
- Framer Motion cho animations (optional)

**Option B: Vue 3 + Ecosystem**
- Vue 3 với Composition API
- vue-i18n built-in
- Pinia cho state management
- Lightweight và reactive

**Option C: Vanilla TypeScript**
- No framework overhead
- Web Components
- Lit (optional, cho components)
- Best performance

### Build & Development
- **Vite 5.x** - Lightning fast builds, native ES modules
- **CRXJS Vite Plugin** - Chrome extension HMR support
- **PostCSS** - CSS processing với autoprefixer
- **Rollup** - Code splitting và optimization

### Code Quality
- **ESLint 8.x** - Linting với TypeScript support
- **Prettier 3.x** - Code formatting
- **Husky 8.x** - Git hooks
- **lint-staged** - Pre-commit linting
- **TypeScript ESLint** - TS-specific rules

### Testing
- **Vitest** - Fast unit tests (Vite-powered)
- **Testing Library** - Component testing (@testing-library/react hoặc vue)
- **Playwright** - E2E testing, cross-browser
- **MSW (Mock Service Worker)** - API mocking
- **@types/chrome** - TypeScript definitions

### i18n & Localization
- **Chrome i18n API** - Native extension i18n
- **react-i18next / vue-i18n** - Framework integration
- **i18next** - Powerful i18n framework
- **Format.js** - Advanced formatting (optional)

### Styling Solutions (Choose One)
**Option A: CSS Modules + CSS Variables**
- Scoped styles
- Theme switching via variables
- No runtime overhead

**Option B: Tailwind CSS 3.x**
- Utility-first
- JIT compilation
- Dark mode built-in
- Smaller bundle với purge

**Option C: Styled Components / Emotion**
- CSS-in-JS
- Dynamic theming
- Component scoped

### Package Manager
- **pnpm** - Fast, efficient, saves disk space
- or **npm 10.x** - Standard, reliable

### Version Control & CI/CD
- **Git** - Version control
- **GitHub Actions** - CI/CD automation
- **Conventional Commits** - Standardized commit messages
- **semantic-release** - Automated versioning

### Developer Tools
- **Chrome DevTools** - Debugging
- **Redux DevTools** (nếu dùng Redux)
- **Vue DevTools** (nếu dùng Vue)
- **Extension Reloader** - Dev workflow

### Additional Libraries
- **axios / fetch wrapper** - HTTP requests
- **zod** - Schema validation
- **date-fns** - Date utilities (lightweight)
- **clsx** - Conditional classNames
- **nanoid** - Unique IDs generation

---

## 📁 Cấu Trúc Thư Mục Modern

```
web-developer-checklist/
├── .github/
│   ├── workflows/
│   │   ├── ci.yml
│   │   ├── release.yml
│   │   └── test.yml
│   └── ISSUE_TEMPLATE/
├── public/
│   ├── _locales/
│   │   ├── en/
│   │   │   └── messages.json
│   │   ├── vi/
│   │   │   └── messages.json
│   │   ├── ja/
│   │   │   └── messages.json
│   │   └── zh_CN/
│   │       └── messages.json
│   ├── icons/
│   │   ├── icon-16.png
│   │   ├── icon-32.png
│   │   ├── icon-48.png
│   │   └── icon-128.png
│   └── manifest.json
├── src/
│   ├── background/
│   │   ├── index.ts                 # Service worker entry
│   │   ├── messageHandler.ts
│   │   ├── storageManager.ts
│   │   └── networkHandler.ts
│   ├── content/
│   │   ├── index.ts                 # Content script entry
│   │   ├── rulesEngine.ts
│   │   └── domAnalyzer.ts
│   ├── popup/
│   │   ├── index.html
│   │   ├── index.tsx / index.ts     # App entry
│   │   ├── App.tsx / App.vue
│   │   ├── components/
│   │   │   ├── Header.tsx
│   │   │   ├── ThemeToggle.tsx
│   │   │   ├── LanguageSelector.tsx
│   │   │   ├── CategorySection.tsx
│   │   │   ├── CheckItem.tsx
│   │   │   ├── ProgressBar.tsx
│   │   │   └── Footer.tsx
│   │   ├── hooks/                   # Custom hooks (React)
│   │   │   ├── useTheme.ts
│   │   │   ├── useI18n.ts
│   │   │   ├── useStorage.ts
│   │   │   └── useCheckResults.ts
│   │   └── styles/
│   │       ├── global.css
│   │       ├── variables.css
│   │       ├── themes/
│   │       │   ├── light.css
│   │       │   └── dark.css
│   │       └── components/          # Component styles
│   ├── shared/
│   │   ├── types/
│   │   │   ├── index.ts
│   │   │   ├── rules.ts
│   │   │   ├── messages.ts
│   │   │   └── storage.ts
│   │   ├── constants/
│   │   │   ├── categories.ts
│   │   │   ├── rules.ts
│   │   │   └── config.ts
│   │   ├── utils/
│   │   │   ├── dom.ts
│   │   │   ├── http.ts
│   │   │   ├── parser.ts
│   │   │   └── helpers.ts
│   │   ├── rules/
│   │   │   ├── index.ts
│   │   │   ├── seo/
│   │   │   │   ├── structuredData.ts
│   │   │   │   ├── metaDescription.ts
│   │   │   │   └── robotsTxt.ts
│   │   │   ├── mobile/
│   │   │   │   ├── viewport.ts
│   │   │   │   └── mediaQueries.ts
│   │   │   ├── usability/
│   │   │   │   ├── favicon.ts
│   │   │   │   ├── friendlyUrls.ts
│   │   │   │   └── htmlValidation.ts
│   │   │   ├── accessibility/
│   │   │   │   ├── landmarks.ts
│   │   │   │   └── imageAlt.ts
│   │   │   ├── social/
│   │   │   │   ├── opengraph.ts
│   │   │   │   └── twitterCards.ts
│   │   │   ├── performance/
│   │   │   │   └── domSize.ts
│   │   │   └── security/
│   │   │       └── https.ts
│   │   └── i18n/
│   │       ├── index.ts
│   │       ├── config.ts
│   │       └── translations/        # Backup translations
│   └── assets/
│       ├── icons/
│       │   ├── check.svg
│       │   ├── cross.svg
│       │   ├── question.svg
│       │   ├── sun.svg
│       │   ├── moon.svg
│       │   └── globe.svg
│       └── images/
│           └── logo.svg
├── tests/
│   ├── unit/
│   │   ├── rules/
│   │   ├── utils/
│   │   └── components/
│   ├── integration/
│   │   └── extension.spec.ts
│   ├── e2e/
│   │   └── playwright.spec.ts
│   ├── fixtures/
│   │   ├── sample-pages/
│   │   └── mock-data/
│   └── setup.ts
├── dist/                            # Build output (gitignored)
├── docs/                            # Documentation
│   ├── ARCHITECTURE.md
│   ├── CONTRIBUTING.md
│   └── API.md
├── scripts/
│   ├── build.ts
│   ├── zip.ts
│   └── i18n-check.ts
├── .gitignore
├── .eslintrc.cjs
├── .prettierrc
├── tsconfig.json
├── tsconfig.node.json
├── vite.config.ts
├── package.json
├── pnpm-lock.yaml
├── README.md
├── CHANGELOG.md
└── LICENSE
```

---

## 📦 Package.json Scripts Example

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "test": "vitest",
    "test:e2e": "playwright test",
    "lint": "eslint . --ext ts,tsx --report-unused-disable-directives",
    "lint:fix": "eslint . --ext ts,tsx --fix",
    "format": "prettier --write \"src/**/*.{ts,tsx,css,json}\"",
    "type-check": "tsc --noEmit",
    "zip": "node scripts/zip.ts",
    "release": "semantic-release",
    "prepare": "husky install"
  }
}
```

---

## 🎯 Quick Start Development Flow

### 1. Initial Setup
```bash
# Create project
pnpm create vite web-developer-checklist --template react-ts

# Install dependencies
pnpm install

# Install Chrome extension specific packages
pnpm add @crxjs/vite-plugin @types/chrome -D
pnpm add zustand react-i18next i18next
```

### 2. Development
```bash
# Start dev server with HMR
pnpm dev

# Load unpacked extension từ dist/ folder
# Extension tự reload khi code changes
```

### 3. Testing
```bash
# Run unit tests
pnpm test

# Run E2E tests
pnpm test:e2e
```

### 4. Build & Deploy
```bash
# Build cho production
pnpm build

# Create zip file
pnpm zip

# Upload to Chrome Web Store
```

---

## 📚 Key Resources & References

### Official Documentation
- [Chrome Extension Manifest V3](https://developer.chrome.com/docs/extensions/mv3/)
- [Chrome Extension API Reference](https://developer.chrome.com/docs/extensions/reference/)
- [Chrome i18n Guide](https://developer.chrome.com/docs/extensions/reference/i18n/)
- [Chrome Storage API](https://developer.chrome.com/docs/extensions/reference/storage/)

### Build Tools
- [Vite Documentation](https://vitejs.dev/)
- [CRXJS Vite Plugin](https://crxjs.dev/vite-plugin/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

### Testing
- [Vitest Guide](https://vitest.dev/)
- [Playwright Documentation](https://playwright.dev/)
- [Testing Library](https://testing-library.com/)

### Web Standards & Best Practices
- [Schema.org Documentation](http://schema.org/)
- [OpenGraph Protocol](http://ogp.me/)
- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)
- [MDN Web Docs](https://developer.mozilla.org/)
- [web.dev](https://web.dev/) - Performance & Best Practices

### Code Inspiration
- [Chrome Extension Samples](https://github.com/GoogleChrome/chrome-extensions-samples)
- [Web Developer Checklist Original](https://www.toptal.com/developers/webdevchecklist)
- [Awesome Chrome Extensions](https://github.com/fregante/Awesome-WebExtensions)

### Design Resources
- [Chrome Web Store Assets Guide](https://developer.chrome.com/docs/webstore/images/)
- [Heroicons](https://heroicons.com/) - SVG icons
- [Lucide Icons](https://lucide.dev/) - Beautiful icons
- [Coolors](https://coolors.co/) - Color palette generator

---

## 💡 Tips & Best Practices

### Performance
- Lazy load rules để giảm initial load time
- Use Web Workers cho heavy computations
- Debounce DOM queries
- Cache external requests
- Minimize bundle size (tree shaking)

### Security
- Never use `eval()` hoặc inline scripts
- Validate tất cả user inputs
- Use CSP (Content Security Policy)
- Sanitize HTML nếu render user content

### UX/UI
- Show loading states cho async operations
- Provide meaningful error messages (i18n)
- Keyboard shortcuts cho power users
- Smooth transitions giữa states
- Responsive feedback cho user actions

### Accessibility
- Semantic HTML
- ARIA labels cho screen readers
- Keyboard navigation support
- High contrast mode support
- Focus indicators visible

### i18n
- Never hardcode strings
- Use pluralization rules correctly
- Support RTL languages (nếu cần)
- Date/number formatting per locale
- Test với multiple languages

### Code Organization
- Single Responsibility Principle
- DRY (Don't Repeat Yourself)
- Typed everything (TypeScript)
- Meaningful variable names
- Comments cho complex logic

---

## 🚦 Getting Started

### Recommended First Steps:
1. ✅ Fork/clone extension gốc để reference
2. ✅ Setup project với TypeScript + Vite + React/Vue
3. ✅ Implement core infrastructure (manifest, folders)
4. ✅ Create theme system với CSS variables
5. ✅ Setup i18n với initial languages (en, vi)
6. ✅ Implement 2-3 simple rules để test workflow
7. ✅ Build UI components (header, check item, progress)
8. ✅ Complete all rules từ version gốc
9. ✅ Add tests
10. ✅ Deploy to Chrome Web Store

---

**Document Version**: 3.0  
**Last Updated**: 2024  
**Status**: Ready for Development  
**Next Action**: Begin Phase 1 Implementation 🚀
