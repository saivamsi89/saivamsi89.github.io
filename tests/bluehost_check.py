import subprocess, urllib.request, urllib.error
from playwright.sync_api import sync_playwright, expect
B = 'http://localhost:8719'
IMG = 'src/assets/hero/pcb-assembly.jpg'
results = []
def check(name, cond):
    results.append(bool(cond)); print(('PASS ' if cond else 'FAIL ') + name)
def status(path, data=None, headers={}):
    try: return urllib.request.urlopen(urllib.request.Request(B + path, data=data, headers=headers)).status
    except urllib.error.HTTPError as e: return e.code
def mail(): return subprocess.run(['docker','exec','nf-bluehost','sh','-c','cat /tmp/mail.txt 2>/dev/null'],capture_output=True,text=True,errors='replace').stdout

with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome')
    errs = []
    adm = br.new_page(viewport={'width':1280,'height':900}); adm.on('pageerror', lambda e: errs.append(str(e)))
    adm.goto(B + '/admin/')
    adm.fill('[name=setup_key]','wrong'); adm.fill('[name=password]','correct-horse-battery'); adm.fill('[name=password2]','correct-horse-battery'); adm.click('button.primary')
    check('setup rejects a wrong key', 'not correct' in adm.inner_text('.msg'))
    adm.fill('[name=setup_key]','test-setup-key-123'); adm.fill('[name=password]','correct-horse-battery'); adm.fill('[name=password2]','correct-horse-battery'); adm.click('button.primary')
    adm.fill('[name=password]','nope'); adm.click('button.primary'); check('wrong password rejected', 'Wrong password' in adm.inner_text('.msg'))
    adm.fill('[name=password]','correct-horse-battery'); adm.click('button.primary'); adm.wait_for_selector('nav'); check('signed in', adm.is_visible('nav'))
    adm.goto(B+'/admin/?tab=settings'); adm.fill('[name=notify_email]','owner@example.com'); adm.locator('button', has_text='Save').first.click()
    check('notify email saved', 'Saved' in adm.inner_text('.msg'))

    def banner_form(n): return adm.locator('form:has([value=builtin_slide])').nth(n)
    adm.goto(B+'/admin/?tab=banners')
    check('dashboard lists the 5 original banners with their titles', adm.locator('form:has([value=builtin_slide])').count()==5 and 'Multilayer PCBs' in adm.inner_text('body') and 'Banner 3 of 5'.upper() in adm.inner_text('body').upper())
    check('no add-a-new-banner form any more', 'Add a new banner' not in adm.inner_text('body'))
    f=banner_form(0); f.locator('[name=image]').set_input_files({'name':'x.jpg','mimeType':'image/jpeg','buffer':b'<?php echo 1; ?>'}); f.locator('button.primary').click()
    check('fake image rejected', 'JPG, PNG or WebP' in adm.inner_text('.msg'))
    adm.goto(B+'/admin/?tab=banners'); f=banner_form(2); f.locator('[name=image]').set_input_files(IMG); f.locator('button.primary').click()
    check('banner 3 photo replaced', 'New photo saved' in adm.inner_text('.msg'))
    adm.goto(B+'/admin/?tab=video')
    f=adm.locator('form:has([value=video_save])'); f.locator('[name=video]').set_input_files({'name':'x.mp4','mimeType':'video/mp4','buffer':b'<?php echo 1; ?>'}); f.locator('[name=title]').fill('Fake'); f.locator('button.primary').click()
    check('fake video rejected', 'MP4 or WebM' in adm.inner_text('.msg'))
    adm.goto(B+'/admin/?tab=video'); f=adm.locator('form:has([value=video_save])')
    f.locator('[name=video]').set_input_files({'name':'v.mp4','mimeType':'video/mp4','buffer':b'\x00\x00\x00\x18ftypmp42\x00\x00\x00\x00mp42isom'+b'\x00'*64})
    f.locator('[name=title]').fill('Inside our line <b>x</b>'); f.locator('[name=label]').fill('Our process'); f.locator('[name=button]').fill('Watch now'); f.locator('[name=text]').fill('First paragraph.\n\nSecond <img src=x onerror=alert(1)>'); f.locator('button.primary').click()
    check('video saved', 'Saved' in adm.inner_text('.msg'))
    adm.goto(B+'/admin/?tab=products'); f=adm.locator('form.grid').first
    f.locator('[name=image]').set_input_files(IMG); f.locator('[name=name]').fill('NF Sensor Node'); f.locator('[name=category]').fill('IoT'); f.locator('[name=description]').fill('Battery powered node.'); f.locator('button.primary').click()
    check('product added', 'Saved' in adm.inner_text('.msg'))

    pg = br.new_page(viewport={'width':1440,'height':800}); pg.on('pageerror', lambda e: errs.append(str(e)))
    dialogs=[]; pg.on('dialog', lambda d:(dialogs.append(d.message), d.dismiss()))
    pg.goto(B+'/', wait_until='networkidle')
    check('five original banners still rotate', pg.locator('.slide:not([data-clone])').count()==5 and pg.locator('.hero-tab').count()==5)
    pimg = pg.locator('.slide[data-id=pcb] .slide-photo img')
    check('banner 3 shows the uploaded photo', (pimg.get_attribute('src') or '').startswith('/uploads/') and pimg.evaluate('i=>i.complete && i.naturalWidth>0'))
    pg.wait_for_function("document.querySelector('#showreel .sr-title').textContent.startsWith('Inside')")
    check('showreel shows dashboard heading, label, button and paragraphs as plain text', pg.locator('#showreel .sr-title').text_content()=='Inside our line <b>x</b>' and pg.locator('#showreel .sr-eyebrow').text_content()=='Our process' and pg.locator('#showreel .sr-btn').text_content()=='Watch now' and pg.locator('#showreel .sr-text p').count()==2 and pg.locator('#showreel .sr-text img').count()==0 and not dialogs)
    check('showreel video is the uploaded file', all((v.get_attribute('src') or '').startswith('/uploads/') for v in pg.locator('#showreel video').all()))
    check('cookie banner shown with optional email', pg.is_visible('#consent-email'))
    pg.fill('#consent-email','bad'); pg.click('[data-consent=granted]'); check('invalid email blocked', pg.is_visible('.consent-error'))
    pg.fill('#consent-email','visitor@example.com'); pg.click('[data-consent=granted]'); pg.wait_for_timeout(1200)
    check('exactly one h1', pg.locator('h1').count()==1)
    pg.screenshot(path='/tmp/nf-bh-home.png')
    pg.goto(B+'/products/', wait_until='networkidle')
    check('product shown with name and image', pg.locator('#dyn-products h3').inner_text()=='NF Sensor Node' and pg.locator('#dyn-products img').evaluate('i=>i.naturalWidth>0'))
    pg.locator('#dyn-products').screenshot(path='/tmp/nf-bh-products.png')
    pg.locator('#dyn-products a.p-cta').click(); pg.wait_for_load_state('networkidle')
    check('enquiry pre-filled', 'NF Sensor Node' in pg.input_value('textarea[name=message]'))
    pg.fill('input[name=name]','Test Buyer'); pg.fill('input[name=email]','buyer@example.com'); pg.fill('input[name=country]','India')
    pg.set_input_files('input[type=file]', {'name':'bom.csv','mimeType':'text/csv','buffer':b'part,qty\nR1,2\n'}); pg.check('input[name=consent]'); pg.locator('.enquiry-form button[type=submit]').click()
    expect(pg.locator('.form-status')).to_contain_text('received'); check('contact form delivered', True)
    m = mail()
    check('email notifications sent for visitor and enquiry', 'owner@example.com' in m and 'Reply-To: visitor@example.com' in m and 'Reply-To: buyer@example.com' in m and 'filename="bom.csv"' in m)
    adm.goto(B+'/admin/?tab=enquiries'); t=adm.inner_text('main')
    check('dashboard lists visitor and buyer emails', 'visitor@example.com' in t and 'buyer@example.com' in t)
    with adm.expect_download() as d: adm.click('text=Download bom.csv')
    check('attachment downloads', open(d.value.path(),'rb').read().startswith(b'part,qty'))
    dl = adm.locator('a[href^="?download="]').get_attribute('href')
    adm.screenshot(path='/tmp/nf-bh-admin.png', full_page=True)

    check('private folder blocked', status('/private/data/admin.json')==403 and status('/private/config.php')==403 and status('/private/data/submissions.json')==403)
    anon = br.new_context().new_page(); anon.goto(B+'/admin/'+dl); check('download needs sign-in', 'Sign in' in anon.inner_text('body'))
    check('post without CSRF token changes nothing', status('/admin/', b'action=builtin', {'Content-Type':'application/x-www-form-urlencoded'}) in (200,302) and pg.request.get(B+'/api/content.php').json()['showBuiltinSlides'] is True)
    check('foreign origin refused', status('/api/submit.php', b'form=Contact+Enquiry', {'Origin':'https://evil.example','Content-Type':'application/x-www-form-urlencoded'})==403)
    subprocess.run(['docker','exec','nf-bluehost','sh','-c','echo "<?php echo 1;" > /var/www/html/uploads/x.php'],check=True)
    check('scripts in uploads blocked', status('/uploads/x.php')==403)
    check('missing page is 404', status('/nope')==404)
    adm.goto(B+'/admin/?tab=banners'); fm=banner_form(4); fm.locator('[name=show]').uncheck(); fm.locator('button.primary').click()
    pg.goto(B+'/', wait_until='networkidle'); check('a banner can be switched off', pg.locator('.slide:not([data-clone])').count()==4)
    for n in range(4):
        adm.goto(B+'/admin/?tab=banners'); fm=banner_form(n); fm.locator('[name=show]').uncheck(); fm.locator('button.primary').click()
    pg.goto(B+'/', wait_until='networkidle'); check('hiding every banner never empties the hero', pg.locator('.slide:not([data-clone])').count()==5)
    adm.goto(B+'/admin/?tab=banners'); fm=banner_form(2); fm.locator('button', has_text='Restore original').click()
    check('original photo restored', 'restored' in adm.inner_text('.msg'))
    adm.goto(B+'/admin/?tab=video'); adm.locator('summary', has_text='Remove video').click(); adm.click('text=Yes, remove it')
    pg.goto(B+'/', wait_until='networkidle'); check('removing the video brings back the built-in showreel', pg.locator('#showreel .sr-title').text_content()=='Engineering you can see.')
    check('no script errors', not errs); 
    if errs: print(errs)
    br.close()
print(f'{sum(results)}/{len(results)} checks passed'); raise SystemExit(0 if all(results) else 1)
