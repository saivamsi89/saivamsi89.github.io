# Putting the website on Bluehost

## 1. Build the upload file (on the development computer)
```bash
nvm use
SITE_URL=https://www.yourdomain.com npm run package                 # hidden preview (search engines blocked)
SITE_URL=https://www.yourdomain.com npm run package -- --production # real launch
```
This creates **nanofab-bluehost.zip**.

## 2. Upload (Bluehost cPanel)
1. Turn on SSL for the domain (Bluehost provides a free certificate).
2. **MultiPHP Manager:** select PHP **8.1 or newer**. Under PHP extensions, `gd` and `mbstring` must be on (they normally are).
3. **File Manager → public_html:** back up anything already there, upload the zip, and **Extract** it into `public_html`.
   Turn on "Show hidden files" and check `.htaccess` is present.

## 3. One-time setup
1. In `public_html/private`, copy `config.sample.php` to `config.php`.
2. Edit it: set `setup_key` to your own long random text, and `from_email` to a mailbox you create in cPanel
   (for example `no-reply@yourdomain.com`).
3. Open `https://www.yourdomain.com/admin/`, enter the setup key and choose a dashboard password.
4. **Settings → Email notifications:** enter the inbox that should receive enquiries and visitor emails.
5. Send a test enquiry from the Contact page. If the email lands in spam, check **Email Deliverability** (SPF/DKIM) in cPanel.

## Using the dashboard (/admin/)
| Tab | What you can do |
|---|---|
| Overview | Stats, a set-up checklist and your latest enquiries |
| Home banners | For each of the 5 home-page banners: replace the photo (auto-cropped to 16:9), add a background video (desktop), edit the headline, bullets and button, or hide it |
| Home video | Upload one MP4/WebM with a label, heading, text and button for the "See how we build" section |
| Products | Add, edit, reorder and delete products (photo, name, category, description) |
| Enquiries | Read contact/BOM submissions and visitor emails, download attachments, export CSV, delete |
| Visitors & Consent | Visitors per day, most-visited pages, cookie choices (Accept/Reject/Customized), and the full consent log (CSV download) |
| Settings | Notification email, password |

### Cookie consent and visit counts
- The banner offers Accept All, Reject All and Customize Preferences (Necessary, Analytics, Functional, Marketing). Optional categories stay off until allowed; the choice is remembered in the visitor's browser.
- Each saved choice is logged on the server (time, choices, policy version, random browser ID, hashed IP) in `private/data/consents.json`, and emailed to the **Settings > notification email** address. No email address is collected from visitors.
- Visits are counted (`api/visit.php`) only for visitors who allowed Analytics, so the numbers are lower than real traffic.
- When you change what cookies the site uses, raise `CONSENT_VERSION` in `src/lib/consent.ts`: every visitor is asked again.
- Account emails: the site has no customer accounts yet. If you add them, set `$_SESSION['customer_email']` on login and `api/consent.php` will attach it automatically.

Changes show on the website immediately. Upload only images and videos you have the right to use. If a large video upload fails, ask Bluehost to raise `upload_max_filesize`/`post_max_size`; `admin/.user.ini` already requests 100 MB.

## Updating the website later
Build a new zip and extract it over `public_html`. Your password, banners, products, enquiries and uploaded images are
**kept**: the zip does not contain `private/config.php`, `private/data/` or uploaded files.

## Backups and privacy
Back up `public_html/private` and `public_html/uploads` regularly (cPanel → Backup). `private/data` holds personal
data from visitors: delete what you no longer need and honour deletion requests.

## Forgotten password
Delete `private/data/admin.json` in File Manager, then run the setup at `/admin/` again with your setup key.
