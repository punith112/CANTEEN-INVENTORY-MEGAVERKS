# Megaverks Canteen v1.6.0

A mobile-first canteen inventory, meal-cost and menu-display application for National School of Business. The static frontend can run on GitHub Pages; Google Apps Script, Google Sheets and private Google Drive storage provide the shared production backend.

## What this release includes

- Admin, Storekeeper and Viewer access enforced by Apps Script.
- Shared user IDs and salted password hashes in the `Users` tab, self-service password changes, Admin resets and immediate invalidation of old sessions after a password change.
- One organisation-wide Apps Script URL through hosted `config.js`; fresh devices need no repeated URL entry, and hosted configuration overrides stale device-only settings.
- Performance-focused multi-user sync: one Sheet open and one read per tab on a cold bootstrap, chunked shared revision caching, compact no-change responses, duplicate-read coalescing and stale-response protection.
- Immediate cache invalidation after confirmed writes; fast private account stamps revoke old sessions after password, role, name or active-status changes.
- One required `SHEET_ID` and one required private `DRIVE_FOLDER_ID` for every operation. Normal use never creates another spreadsheet; only explicit scheduled/manual backups create dated copies in that same folder.
- Breakfast, Regular Brunch, Lunch, Evening Snacks and Dinner.
- Plate counts, direct stock issue, favourites, search, quantity steppers and Repeat Yesterday.
- Bill / invoice scan review, manual purchases, physical counts and wastage.
- Easy kg, gram, litre, ml, piece, dozen and configured bag/bundle/tray conversions.
- Permanent inward, issue and adjustment history with reversing corrections.
- Recorded issue rates and values for meal-wise/day-wise material cost per plate.
- Admin normal ranges for key-item quantity per plate, including brunch.
- Suppliers, rate-increase alerts, expiry dates, monthly statements, CSV and print/PDF.
- Daily/weekly menu publishing, dish photos, editable tagline, fullscreen board, PNG, editable PowerPoint and printable PDF output.
- Prefilled fixed-menu database: all **77 dishes** from the NSB weekly mess menu with extracted dish photos, each priced **₹75 per plate inclusive of 5% GST** (₹71.43 base + ₹3.57 GST), plus the full Monday–Sunday breakfast/lunch/snacks/dinner plan. Everything stays editable, and a one-tap loader restores the sample week.
- Live per-meal selection counters that include previously saved dishes, immediate fifth-dish prevention and meal-specific correction messages.
- A searchable reference guide with 163 dishes, 1,632 ingredient rows, plate portions, batch calculations and two-week menu patterns from the supplied references.
- Offline queueing, one-minute automatic refresh, visible sync states and daily spreadsheet-backup automation.
- Megaverks Technologies branding, an always-visible Help button and illustrated guidance.

Menu planning and the recipe reference never deduct stock. Actual issue, purchase, count and wastage entries remain separate confirmed ledger actions.

## 1. Create the private Google backend

1. Sign in to the Google account that will own the canteen records.
2. Create a blank private Google Sheet named **Megaverks Canteen Database**. Staff should use the app, not edit ledger tabs directly.
3. In Google Drive, create a private folder named **Canteen Bill and Dish Photos**. Copy its folder ID from the URL.
4. Open **Extensions → Apps Script** in the Sheet.
5. Use either of these methods:
   - Create `Units.gs`, `Seed.gs` and `Code.gs`, then paste the matching files from `backend/`; or
   - Replace the contents of `Code.gs` with the combined `backend/Canteen-Apps-Script.txt` (Units + Seed + Code).
6. In **Project Settings → Script Properties**, add:
   - `SHEET_ID`: **required** spreadsheet ID from its URL. Every user and device opens this same spreadsheet; the backend never falls back to an arbitrary active spreadsheet.
   - `DRIVE_FOLDER_ID`: **required** private folder ID. Bills, item photos, dish photos and dated backup copies use this same folder.
   - `INSTITUTION_NAME`: `National School of Business Canteen` or the approved name.
   - `GEMINI_API_KEY`: private Gemini API key.
   - `GEMINI_MODEL`: a currently available vision-capable Flash model. The code default is `gemini-2.5-flash`; confirm availability in the owner’s Google AI Studio account.
   - `ADMIN_USERNAME`: first Admin username.
   - `ADMIN_PASSWORD`: temporary password of at least 10 characters.
   - Optional: `RATE_ALERT_PERCENT`; the default rate-increase alert threshold is 5%.
7. Save, select `setupCanteen`, and click **Run**. Approve Sheets, Drive, external-request and trigger permissions. Setup creates the schema, loads masters, creates the first Admin, installs the daily backup trigger and removes the temporary Admin password property.
8. Verify these twelve tabs inside that **one** spreadsheet: **Items, Inward, Issue, Plates, Dishes, Adjust, Staff, Users, Log, MenuPlans, Settings, Suppliers**. They are worksheets, not twelve separate spreadsheets. Do not rename their headers.
9. Select **Deploy → New deployment → Web app**:
   - Execute as: **Me**.
   - Who has access: **Anyone**.
   - Deploy and copy the URL ending in `/exec`.
10. Open `/exec?action=ping`. A successful response contains `"ok":true` and the backend version.

“Anyone” allows the public static page to reach the endpoint. Application login, session validation and server-side role checks protect the data actions.

> **Existing installation:** paste the new backend, run `upgradeCanteen` once, and then deploy. Upgrade adds missing tabs/columns and masters, prepares the fast private account stamps and preserves existing transaction rows. Existing sessions must sign in again after this security/performance upgrade. Then use **Deploy → Manage deployments → Edit → Version: New version → Deploy** on the **same `/exec` deployment**. Editing code without a New version deployment leaves the live app running old code.

## 2. Publish the static frontend

1. Create a GitHub repository, for example `megaverks-canteen`.
2. Upload the frontend files to the repository root: `index.html`, `app.js`, `styles.css`, `config.js`, `units.js`, `seed-data.js`, `menu-reference.js`, `demo-api.js`, `manifest.webmanifest`, `sw.js`, `404.html`, `assets/` and `vendor/`.
3. The included `.github/workflows/pages.yml` can deploy from `main`. Alternatively choose **Settings → Pages → Deploy from a branch → main / root**.
4. On the owner’s first device, open the GitHub Pages URL and choose **Connect Google Sheets**. Paste only the Apps Script `/exec` URL and use **Test connection**. The test performs an actual request and reports the deployed backend version.
5. Choose **Download shared config.js**. Replace the repository-root `config.js` with this downloaded file, then commit/publish that one change. Alternatively, manually place only the `/exec` URL in the existing `appsScriptUrl` field.
6. After that one hosted update, every user and every fresh device automatically uses the same Apps Script service. The login page does not ask for the URL again. Hosted organisation configuration takes precedence over any stale device-only URL.
7. Sign in using the Admin account created by Apps Script. Add Storekeeper and Viewer users under **Settings → Users**. Device-only URL storage remains available only for initial setup and testing before shared `config.js` is published.

GitHub Pages cannot authenticate staff by itself. Password hashing, sessions and role checks run in Apps Script. A static public page cannot safely rewrite its own GitHub-hosted configuration, which is why the owner performs the one `config.js` replacement.

## 3. User IDs and shared passwords

- **Local demo:** the user ID is **`demo-admin`** and there is **no password**. Choose **Explore the working local demo**. Demo data stays only in that browser and never changes the Google Sheet.
- **Live Admin:** the first user ID is the owner-chosen `ADMIN_USERNAME` Script Property used during setup. Its initial password is the temporary `ADMIN_PASSWORD`; setup removes that readable property after creating the salted hash. Add more user IDs through **Settings → Users**. These are application accounts, not necessarily Gmail addresses.
- Every live role can open **Settings → Change password**. The current password is required, and the new password must be entered twice.
- After a successful change, another device using that **same user ID** signs in with the **new password**. The old password and old sessions stop working; the current device receives a fresh session. Other user IDs keep their own passwords.
- The `Users` worksheet stores a new random salt and a salted SHA-256 hash, never a readable password. Password hashes and salts are not returned to the browser.
- Password changes require internet and are never placed in the offline inventory queue.

## 4. Configure NSB before live use

1. **Item master:** verify item names, Kannada names, aliases, issue units, purchase units, conversions, minimum levels and opening quantities.
2. **Conversions:** enter the real bag, tin, tray and bundle conversions. The app never guesses package weights.
3. **Per-plate norms:** agree meal-wise minimum/maximum key-item quantities with the manager and kitchen team.
4. **Suppliers and staff:** add supplier details and the receivers who accept stock issues.
5. **Dishes:** the fixed-menu library opens prefilled with all 77 NSB dishes, photos and the ₹75/plate GST-inclusive price. Edit any name, photo, meal suitability or price under **Settings → Staff & dishes → Edit**. The dish editor’s price field always means the final per-plate price inclusive of 5% GST.
6. **Menus:** the demo and the sample loader fill the current week from the fixed NSB weekly menu. On a live install, sign in as Admin, open **Menu → Manager planner** and choose **Load NSB fixed menu** to publish the displayed week (Monday–Sunday, 28 meal plans). Adjust any day with **Edit day**. Select up to four dishes per meal, add service notes, and optionally apply the five meal selections to all seven displayed days.
7. **Reference guide:** open **Menu & recipe reference** to search supplied portions, ingredients and weekly menu ideas. Change the plate count to calculate batch quantities. “Add to dish library” only pre-fills the normal dish form; the manager reviews and saves it.
8. **Opening stock:** use **Add Stock → Physical count**. Enter zero where shelves are empty. Only differences are posted.
9. **Display:** choose **Menu → Display board**, set the tagline and use Full screen on the display device. Export PNG, editable PowerPoint or Print / PDF when required.

The supplied Alliance page and mess/recipe workbook are planning references, not NSB-approved menus, diets or purchase instructions. Confirm recipe portions through kitchen trials. Vegetable trimming, frying-oil and other assumptions are shown in the guide’s **Assumptions & sources** tab.

## 4a. Fixed-menu sample data and safe deletion

- **What is prefilled:** 77 dishes (photo, meal suitability, ₹75/plate incl. 5% GST) and the Monday–Sunday menu from the supplied NSB weekly mess menu PDF.
- **Local demo:** opens with the current week already populated — suitable for immediate presentation. **Reset demo data** returns to this prefilled state.
- **Live install:** `setupCanteen`/`upgradeCanteen` inserts the 77-dish library (never duplicating existing dish IDs). Menu plans are only written when an Admin chooses **Load NSB fixed menu** for the displayed week; existing plans for that week are replaced after confirmation.
- **Four-dish display limit:** the board shows up to four headline dishes per meal. Remaining fixed-menu items (sambar, rasam, curd, appalam, pickles, beverages and similar accompaniments) stay visible in the meal’s service note.
- **Deleting dishes:** Admin uses **Settings → Staff & dishes → Delete**. A dish used in any published menu plan is **deactivated** (kept for history, hidden from new selections); an unused dish is fully deleted. The manager can also deactivate a dish with the Active checkbox instead of deleting it.
- **Photos:** seeded dish photos are served from the app’s own `assets/dishes/` folder, so they work identically in the demo and on the live GitHub Pages site without Drive setup. Replacing a photo in the dish editor uploads the new file to the private Drive folder as before.

## 5. Daily operating flow

1. **Add Stock:** review a supplier bill or enter a manual purchase. AI suggestions require human confirmation before posting.
2. **Today:** select the meal, enter plates, choose items and units, select the receiver and confirm stock issue.
3. **Physical count:** record the actual shelf balance when checking stock.
4. **Wastage:** record confirmed spoilage or kitchen waste separately from meal issue.
5. **Reports:** review meal cost, item-per-plate exceptions, supplier rates, purchases, wastage, expiry and monthly statements.
6. **Menu:** the manager updates and publishes the display each day or plans the week in advance.
7. **Corrections:** Admin adds a reversing entry; original ledger history is never deleted.

New issues store the item rate and value at transaction time. Later supplier-price changes therefore do not rewrite historical issue costs. Legacy rows without a stored value are clearly identified when current-rate estimates are used.

## 6. Sync, offline use, Excel and backups

- The app refreshes automatically every minute while signed in. An open display refreshes with it; successful authenticated activity extends the session.
- Each browser sends its current `dataRevision`. If no user has changed shared data, Apps Script returns a compact no-change response instead of another full register. If data changed, the next request receives the fresh revision immediately.
- A 45-second revision cache is shared only inside the private backend and is chunked to fit Apps Script limits. Every confirmed inventory, master, menu, settings or user write advances the revision. Missing/expired cache chunks safely fall back to fresh Sheet reads; cached data is never treated as authoritative after a write.
- Identical in-flight reads in one browser share one request. Writes are never merged. A response from before a newer write cannot overwrite current browser data.
- **Green:** synced. **Blue:** syncing. **Yellow:** changes waiting in the device queue. **Red:** offline or sync attention. **Grey:** unavailable/not connected.
- Offline writes wait only in the current browser. Sync before clearing site data or changing devices. Scanning and cloud login require internet.
- The local demo stores sample data only in that browser and honestly reports that no Google backup occurred.
- Production data syncs app ↔ Google Sheets. CSV exports open in Excel. There is no separate direct desktop-Excel add-in or two-way desktop Excel integration in this release.
- `scheduledCanteenBackup` creates a dated spreadsheet copy through a daily Apps Script trigger, normally at 23:00 in the script project’s timezone. The owner must authorise triggers.
- Every backup copy is moved into the required private `DRIVE_FOLDER_ID`. Normal operations never create spreadsheet copies; only these explicit scheduled/manual backups do.
- `LAST_BACKUP_AT` records the last completed backup. Admin can also create a manual backup from Settings.
- Keep the owner Google account and recovery access available. Periodically confirm that backup copies can actually be opened and restored.

## 7. Security requirements

**Never put the Gemini API key, the Sheet ID, or any password in the front-end files. They live only in Apps Script (Script Properties). The front end knows only the Apps Script web-app URL.**

- Sessions are cached for up to six hours and refreshed on successful authenticated activity. Authentication checks use private per-user stamps in Script Properties instead of rereading the Users worksheet on every request. A password change, Admin reset, role/name edit or active-status change updates the stamp, so existing sessions for that account become invalid immediately.
- Five failed sign-ins lock the account for 15 minutes.
- Passwords are checked against the shared `Users` worksheet. Password hashes and salts are never returned to the browser.
- Original bills, item reference photos and dish photos remain in private Drive storage and are retrieved through authenticated backend routes.
- This is appropriate for a small controlled canteen register, not bank-grade identity. Use managed identity if stronger assurance is required.
- Stock = opening + inward + adjustments − issues. The backend uses write locks and client IDs to prevent duplicate offline retries.

## 8. Verification completed for v1.6.0

Local/mock verification completed before packaging:

- **390 total local/mock/browser/offline assertions** passed across twelve regression suites.
- **154 backend assertions** with mocked Google services: schema, safe upgrades, authentication, salted hashes, cross-device password changes, session invalidation, roles, units, stock, historical cost, norms, menus, photos, wastage, suppliers, one fixed Sheet, same-folder backups and trigger deduplication. Performance coverage includes 20 additional accounts, 100 cache-hit refreshes with zero Sheet reads, 100 compact no-change syncs, one read per tab on cold bootstrap, immediate cross-user write visibility and role-change revocation.
- **36 core browser assertions** covering daily work, stock, purchases, reports, offline queueing, roles and mobile layouts.
- **48 final acceptance assertions** covering photo confirmation, unmatched bill rows, Admin overrides, corrections, users, CSV/print, real browser `text/plain` request formatting and 375/430/768/1024/1440 px layouts.
- **16 Help/unit assertions**, including gram, millilitre, dozen and configured bundle conversions and live purchase previews.
- **36 Revision 2/menu assertions**, including brunch norms, daily/weekly publishing, dish photos, tagline, PNG, editable PowerPoint, print, fullscreen, reconnect and Viewer restrictions.
- **17 reference-guide assertions**, including all supplied recipe rows, two-week patterns, batch math, manager-confirmed dish addition and zero stock mutation.
- **15 menu-selection regression assertions**, including four-dish mobile and desktop saves, visible preselected counts, immediate fifth-dish prevention, exact-meal errors and zero invalid save requests.
- **15 shared-password browser assertions**, including user-ID display, wrong-current-password rejection, one shared credential update, fresh sessions, second-device login, old-password rejection and zero offline password queueing.
- **19 shared-connection browser assertions**, including two fresh device contexts, no repeated URL prompt, hosted URL precedence over stale device storage, read-only shared settings, real browser connection tests and safe four-field `config.js` generation.
- **5 offline PWA assertions**, including the v1.6.0 application shell, cached reference data, illustrated Help, cached PowerPoint exporter and offline reload.
- **19 fixed-menu assertions**, including the 77-dish preload, ₹75/plate GST-inclusive pricing on the board and in the library, photo rendering from hosted assets, price editing, safe delete/deactivate behaviour and the one-tap weekly sample loader.
- **10 performance/browser assertions**, including eight concurrent users under simulated 70/80 ms delays, three identical reads coalesced into one request per device, independent writes, stale-response rejection, post-write refresh separation, compact no-change sync and zero browser errors.
- Static checks passed for local assets, service-worker shell entries, JavaScript syntax, version consistency, combined backend byte consistency, absence of spreadsheet-creation/active-spreadsheet fallbacks and accidental public secrets.
- Generated menu PNG verified at 1920×1080. Generated menu PowerPoint passed ZIP/OOXML CRC integrity checks with branding, text and embedded dish media.
- Tested workflows reported zero browser console errors and zero missing assets.

## 9. Client acceptance still required

These are organisational acceptance gates, not completed software tests:

1. Owner deploys GitHub Pages and Apps Script using their own logins.
2. Owner smoke-tests the live Sheet, Drive, Gemini account, session login and daily trigger from their Google account.
3. Review **20 real NSB supplier bills** and correct aliases, conversions and scan-review procedures.
4. Run a **two-week NSB pilot alongside the paper register**, comparing purchases, issues, balances, plates and cost reports.
5. Confirm backup/recovery access and approve the final opening balances, users, dish photos (replace the two “photo awaited” dishes: Pongal/Upuma and Bhelpuri), menus and per-plate norms before sign-off.
6. Run a live multi-user smoke test on NSB’s actual Wi-Fi with at least 10 staff accounts. Measure sign-in, unchanged sync, post-save refresh and photo loading, and review Apps Script execution/quota usage. Sandbox mock tests cannot guarantee zero internet or Google-service latency.

No live GitHub Pages deployment, live Google integration, Gemini scan, multi-user Google load test or NSB pilot has been performed from the sandbox. Final upload, deployment and authorisation clicks require the owner’s accounts.
