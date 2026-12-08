#!/bin/bash
# Runs the Bluehost build (website + PHP dashboard) locally in Docker at http://localhost:8720
#   scripts/local-dashboard.sh
# The site lives in ~/nanofab-local-site (NOT in /tmp), so your dashboard password, uploads and
# enquiries survive reboots, and Docker never creates root-owned folders in /tmp.
set -e
cd "$(dirname "$0")/.."
[ -f ~/.nvm/nvm.sh ] && { source ~/.nvm/nvm.sh >/dev/null 2>&1; nvm use >/dev/null 2>&1 || true; }
SITE="${NANOFAB_LOCAL_DIR:-$HOME/nanofab-local-site}"
npm run package
mkdir -p "$SITE"
# update the code, keep the data (password, banners, uploads, enquiries)
rsync -rlt --exclude 'private/config.php' --exclude 'private/data' --exclude 'uploads/*' dist-bluehost/ "$SITE/"
[ -f "$SITE/private/config.php" ] || sed "s/CHANGE-ME/nanofab-local-key-2026/" "$SITE/private/config.sample.php" > "$SITE/private/config.php"
mkdir -p "$SITE/uploads"; cp dist-bluehost/uploads/.htaccess "$SITE/uploads/.htaccess"
chmod 777 "$SITE/uploads" "$SITE/private" 2>/dev/null || true
docker rm -f nf-bluehost-demo >/dev/null 2>&1 || true
docker run -d --name nf-bluehost-demo --restart unless-stopped -p 0.0.0.0:8720:80 -v "$SITE":/var/www/html --entrypoint bash wordpress:php8.2-apache -c '
  a2enmod rewrite headers deflate >/dev/null
  printf "<Directory /var/www/html>\nAllowOverride All\n</Directory>\n" > /etc/apache2/conf-enabled/zz.conf
  printf "upload_max_filesize=100M\npost_max_size=105M\n" > /usr/local/etc/php/conf.d/zz.ini
  exec apache2-foreground' >/dev/null
for i in $(seq 1 30); do curl -s -o /dev/null http://localhost:8720/ && break; sleep 1; done
echo "Website:   http://localhost:8720/"
echo "Dashboard: http://localhost:8720/admin/   (first time: setup key nanofab-local-key-2026)"
