# RTU Estudijas — Auto English

A lightweight Manifest V3 browser extension for **Google Chrome**, **Microsoft Edge**, and **Brave** that automatically switches [https://estudijas.rtu.lv/](https://estudijas.rtu.lv/) to **English** whenever a page loads in Latvian (or another non-English language) after login.

No more clicking the **Valoda** menu every time you sign in!

---

## Installation

### Microsoft Edge (Recommended — 1-click install)

- **[Install from Microsoft Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/rtu-estudijas-%E2%80%94-auto-engl/pgbbccdmphlmfgldkcggambbclpdmefg)** — no Developer mode required, automatic updates included.

### Google Chrome / Brave (Manual install from GitHub Release)

*(If you use Microsoft Edge, use the 1-click store link above instead.)*

1. Open the **Releases** section on the right side of this GitHub repository and download **`rtu-estudijas-auto-english-v1.0.0.zip`**.
2. **Extract (unzip)** the downloaded archive into a **permanent folder** on your computer (for example inside `Documents/rtu-estudijas-auto-english`).
   > **Important:** Do not delete or move this folder afterward — your browser loads the extension directly from it.
3. Open your browser's extensions page:
   - **Chrome:** `chrome://extensions`
   - **Brave:** `brave://extensions`
4. Turn on **Developer mode** (toggle in the top-right corner).
5. Click **Load unpacked** and select the extracted folder (the one that directly contains `manifest.json`).
6. Visit [https://estudijas.rtu.lv/](https://estudijas.rtu.lv/) and sign in — the interface will automatically switch to English.

---

## How It Works

- **Automatic switch on login & navigation:** Whenever a page on `estudijas.rtu.lv` renders in Latvian (`lang="lv"` or another non-English language), the extension appends `?lang=en` to the current URL to switch your Moodle session to English, then cleanly removes `?lang=en` from the address bar via `history.replaceState`.
- **Redirect-loop protection:** If a specific course forces Latvian at the course level or if the server ignores `?lang=en`, the extension detects it immediately and stops trying on that path so the page never reloads in a loop.
- **Manual changes respected:** If you intentionally switch back to Latvian using Moodle's **Valoda** menu, the extension remembers your choice for the current tab session and will not override it.
- **Quick toggle:** Click the **EN** icon in your browser toolbar at any time to enable or disable the extension.

---

## Privacy & Permissions

- **Scoped to one site:** Only runs on `https://estudijas.rtu.lv/*`.
- **Minimal permission:** Uses only the `storage` permission to remember whether the extension is enabled or disabled.
- **Zero tracking:** Collects no personal data, sends no analytics, and makes no external network requests. See the full [Privacy Policy](PRIVACY.md).

---

## Troubleshooting

- **Browser says `"Manifest file is missing or unreadable"`:** Make sure you **extracted** the `.zip` file first (do not select the `.zip` file itself), and make sure you selected the folder that directly contains `manifest.json` (not an outer wrapper folder).
- **Still seeing Latvian on a specific course?** Some courses have **Force language** set to Latvian by the instructor in Moodle, which overrides user/session language settings.
- **Bonus Moodle profile tip:** Once logged in, you can also check your Moodle profile preference: **Profile icon → Preferences → User account → Preferred language → English (en)** (though university SSO logins may still reset session language on fresh sign-in, which this extension handles automatically).

---

## License

[MIT](LICENSE)
