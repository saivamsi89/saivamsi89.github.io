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
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    errs = []
    adm = br.new_page(viewport={'width':1280,'height':900}); adm.on('pageerror', lambda e: errs.append(str(e)))
    adm.goto(B + '/admin/')
    adm.fill('[name=setup_key]','wrong'); adm.fill('[name=password]','correct-horse-battery'); adm.fill('[name=password2]','correct-horse-battery'); adm.click('button.primary')
    check('setup rejects a wrong key', 'not correct' in adm.inner_text('.toast'))
    adm.fill('[name=setup_key]','test-setup-key-123'); adm.fill('[name=password]','correct-horse-battery'); adm.fill('[name=password2]','correct-horse-battery'); adm.click('button.primary')
    adm.fill('[name=password]','nope'); adm.click('button.primary'); check('wrong password rejected', 'Wrong password' in adm.inner_text('.toast'))
    adm.fill('[name=password]','correct-horse-battery'); adm.click('button.primary'); adm.wait_for_selector('nav'); check('signed in', adm.is_visible('nav'))
    adm.goto(B+'/admin/?tab=settings'); adm.fill('[name=notify_email]','owner@example.com'); adm.locator('button', has_text='Save').first.click()
    check('notify email saved', 'Saved' in adm.inner_text('.toast'))

    def banner_form(n): return adm.locator('form:has([value=builtin_slide])').nth(n)
    adm.goto(B+'/admin/?tab=banners')
    check('dashboard lists the 5 original banners with their titles', adm.locator('form:has([value=builtin_slide])').count()==5 and 'Multilayer PCBs' in adm.inner_text('body') and 'Banner 3 of 5'.upper() in adm.inner_text('body').upper())
    check('no add-a-new-banner form any more', 'Add a new banner' not in adm.inner_text('body'))
    f=banner_form(0); f.locator('[name=image]').set_input_files({'name':'x.jpg','mimeType':'image/jpeg','buffer':b'<?php echo 1; ?>'}); f.locator('button.primary').click()
    check('fake image rejected', 'JPG, PNG or WebP' in adm.inner_text('.toast'))
    # ---- live previews before saving ----
    import io as _io
    from PIL import Image as _Im
    def _png(w,h):
        b=_io.BytesIO(); _Im.new('RGB',(w,h),(30,60,160)).save(b,'PNG'); return {'name':'p.png','mimeType':'image/png','buffer':b.getvalue()}
    adm.goto(B+'/admin/?tab=banners'); f=banner_form(2)
    pv=adm.locator('.banner').nth(2)
    f.locator('[name=image]').set_input_files(_png(3000,1000)); expect(pv.locator('.pv-note')).to_contain_text('trimmed')
    check('banner preview shows the chosen photo before saving', (pv.locator('.preview img').get_attribute('src') or '').startswith('blob:') and pv.locator('.pv-tag').is_visible())
    check('preview says how much will be trimmed', 'left/right' in pv.locator('.pv-note').inner_text() and 'not saved yet' in pv.locator('.pv-note').inner_text())
    f.locator('[name=focus]').select_option('r'); check('preview follows "which part to keep"', 'right' in (pv.locator('.preview img').get_attribute('style') or '') or '100%' in (pv.locator('.preview img').get_attribute('style') or ''))
    f.locator('[name=image]').set_input_files(_png(1600,900)); expect(adm.locator('.banner').nth(2).locator('.pv-note')).to_contain_text('perfect fit'); check('16:9 photo reported as a perfect fit', True)
    f.locator('[name=image]').set_input_files(_png(800,400)); expect(adm.locator('.banner').nth(2).locator('.pv-note')).to_contain_text('too small'); check('too-small photo warned in the preview', 'bad' in pv.locator('.pv-note').get_attribute('class'))
    f.locator('[name=image]').set_input_files([]); check('clearing the file removes the preview tag', not pv.locator('.pv-tag').is_visible())
    f.locator('[name=video]').set_input_files({'name':'v.mp4','mimeType':'video/mp4','buffer':b'\x00\x00\x00\x18ftypmp42\x00\x00\x00\x00mp42isom'+b'\x00'*64}); expect(adm.locator('.preview video.pv-video').first).to_be_attached(); check('video preview element appears in the banner preview', adm.locator('.preview video.pv-video').count()>=1)
    adm.goto(B+'/admin/?tab=products')
    if adm.locator('details.card').first.get_attribute('open') is None: adm.locator('details.card summary').first.click()
    adm.locator('details.card [name=image]').first.set_input_files(_png(1200,900)); adm.wait_for_selector('.pv-thumb:not([hidden])'); check('product photo preview appears', adm.locator('.pv-thumb').first.is_visible())
    adm.goto(B+'/admin/?tab=video'); adm.locator('[data-vsection] [name=video]').set_input_files({'name':'v.mp4','mimeType':'video/mp4','buffer':b'\x00\x00\x00\x18ftypmp42\x00\x00\x00\x00mp42isom'+b'\x00'*64}); adm.wait_for_selector('[data-vslot] video'); check('home video preview appears before saving', adm.locator('[data-vslot] video').count()==1)
    # ---- upload progress overlay and saving spinner ----
    import time
    def slow(route):
        if route.request.method=='POST': time.sleep(1.2)
        route.continue_()
    adm.route('**/admin/', slow)
    adm.goto(B+'/admin/?tab=banners'); f=banner_form(3); f.locator('[name=image]').set_input_files(_png(1600,900)); f.locator('button.primary').click()
    expect(adm.locator('.upload-overlay')).to_be_visible(); check('upload shows a loading overlay with a spinner and a progress bar', adm.locator('.upload-overlay .spinner').is_visible() and adm.locator('.upload-overlay .u-bar').is_visible() and 'Uploading' in adm.locator('.upload-overlay .u-title').inner_text())
    adm.wait_for_selector('.toast'); check('after the upload the page reloads with the saved message', 'Banner 4 saved' in adm.inner_text('.toast') and adm.locator('.upload-overlay:visible').count()==0)
    adm.goto(B+'/admin/?tab=banners'); banner_form(3).locator('button', has_text='Restore original photo').click(); adm.wait_for_selector('.toast')
    adm.goto(B+'/admin/?tab=settings'); adm.locator('form:has([value=settings]) button.primary').click(); check('plain save shows a spinner on the button', 'loading' in (adm.locator('form:has([value=settings]) button.primary').get_attribute('class') or '') or adm.locator('.toast').count()>0)
    adm.wait_for_selector('.toast'); adm.unroute('**/admin/')
    adm.goto(B+'/admin/?tab=banners'); f=banner_form(2); f.locator('[name=image]').set_input_files(IMG); f.locator('button.primary').click()
    check('banner 3 photo replaced', 'Banner 3 saved' in adm.inner_text('.toast'))
    import io, json
    from PIL import Image
    def png(w,h):
        b=io.BytesIO(); Image.new('RGB',(w,h),(30,60,160)).save(b,'PNG'); return {'name':'p.png','mimeType':'image/png','buffer':b.getvalue()}
    adm.goto(B+'/admin/?tab=banners'); f=banner_form(1); f.locator('[name=image]').set_input_files(png(800,400)); f.locator('button.primary').click()
    check('banner photo that is too small is rejected with the sizes', 'too small' in adm.inner_text('.toast') and '1280' in adm.inner_text('.toast'))
    def bands(w,h,vertical):
        im=Image.new('RGB',(w,h)); px=im.load()
        for x in range(w):
            for y in range(h):
                t=(y/h if vertical else x/w); px[x,y]=(220,30,30) if t<1/3 else ((30,200,30) if t<2/3 else (30,30,220))
        b=io.BytesIO(); im.save(b,'PNG'); return {'name':'b.png','mimeType':'image/png','buffer':b.getvalue()}
    def saved(focus, file):
        adm.goto(B+'/admin/?tab=banners'); f=banner_form(1); f.locator('[name=image]').set_input_files(file); f.locator('[name=focus]').select_option(focus); f.locator('button.primary').click(); adm.wait_for_selector('.toast')
        c=json.loads(urllib.request.urlopen(B+'/api/content.php').read()); return Image.open(io.BytesIO(urllib.request.urlopen(B+c['builtin']['assembly']['image']).read())).convert('RGB')
    near=lambda p,c: all(abs(p[i]-c[i])<40 for i in range(3))
    R,G,Bl=(220,30,30),(30,200,30),(30,30,220)
    wide=bands(3000,1000,False)   # 3 vertical stripes; 16:9 of height 1000 = 1778 px wide, so left/right gets cut
    im=saved('l',wide); check('wide photo, keep LEFT: left edge red, right edge green', abs(im.width/im.height-16/9)<0.01 and near(im.getpixel((5,im.height//2)),R) and near(im.getpixel((im.width-6,im.height//2)),G))
    im=saved('r',wide); check('wide photo, keep RIGHT: left edge green, right edge blue', near(im.getpixel((5,im.height//2)),G) and near(im.getpixel((im.width-6,im.height//2)),Bl))
    im=saved('c',wide); check('wide photo, keep CENTRE: red at left edge, blue at right edge', near(im.getpixel((5,im.height//2)),R) and near(im.getpixel((im.width-6,im.height//2)),Bl))
    tall=bands(1600,2400,True)    # 3 horizontal stripes; 16:9 of width 1600 = 900 px tall, so top/bottom gets cut
    im=saved('t',tall); check('tall photo, keep TOP: top edge red, bottom edge green', near(im.getpixel((im.width//2,5)),R) and near(im.getpixel((im.width//2,im.height-6)),G))
    im=saved('b',tall); check('tall photo, keep BOTTOM: top edge green, bottom edge blue', near(im.getpixel((im.width//2,5)),G) and near(im.getpixel((im.width//2,im.height-6)),Bl))
    im=saved('br',tall); check('tall photo, keep BOTTOM RIGHT works', near(im.getpixel((im.width//2,im.height-6)),Bl))
    adm.goto(B+'/admin/?tab=banners'); banner_form(1).locator('button', has_text='Restore original').click()
    adm.goto(B+'/admin/?tab=video')
    f=adm.locator('form:has([value=video_save])'); f.locator('[name=video]').set_input_files({'name':'x.mp4','mimeType':'video/mp4','buffer':b'<?php echo 1; ?>'}); f.locator('[name=title]').fill('Fake'); f.locator('button.primary').click()
    check('fake video rejected', 'MP4 or WebM' in adm.inner_text('.toast'))
    adm.goto(B+'/admin/?tab=video'); f=adm.locator('form:has([value=video_save])')
    f.locator('[name=video]').set_input_files({'name':'v.mp4','mimeType':'video/mp4','buffer':b'\x00\x00\x00\x18ftypmp42\x00\x00\x00\x00mp42isom'+b'\x00'*64})
    f.locator('[name=title]').fill('Inside our line <b>x</b>'); f.locator('[name=label]').fill('Our process'); f.locator('[name=button]').fill('Watch now'); f.locator('[name=text]').fill('First paragraph.\n\nSecond <img src=x onerror=alert(1)>'); f.locator('button.primary').click()
    check('video saved', 'Saved' in adm.inner_text('.toast'))
    adm.goto(B+'/admin/?tab=banners'); f=banner_form(2)
    f.locator('details.more summary').click()
    f.locator('[name=title]').fill('Our <i>Custom</i> PCBs'); f.locator('[name=accent]').fill('Built Right'); f.locator('[name=bullets]').fill('Point one\nPoint <b>two</b>')
    f.locator('[name=buttonLabel]').fill('Talk to us'); f.locator('[name=buttonLink]').fill('/contact')
    f.locator('[name=video]').set_input_files({'name':'v.mp4','mimeType':'video/mp4','buffer':b'\x00\x00\x00\x18ftypmp42\x00\x00\x00\x00mp42isom'+b'\x00'*64})
    f.locator('button.primary').click()
    check('banner words and video saved', 'Banner 3 saved' in adm.inner_text('.toast'))
    check('save message links to the live banner', adm.locator('.toast a.toast-link').get_attribute('href')=='/?banner=3')
    _w = br.new_page(viewport={'width':1440,'height':800}); _w.goto(B+'/?banner=3', wait_until='networkidle'); _w.wait_for_timeout(2200); check('?banner=3 opens the home page on banner 3', 'is-active' in (_w.locator('.slide[data-id=pcb]:not([data-clone])').get_attribute('class') or '')); _w.close()
    adm.goto(B+'/admin/?tab=overview'); check('overview shows stats and checklist', adm.locator('.stat').count()==4 and adm.locator('.check li').count()==4)
    adm.goto(B+'/admin/?tab=products'); f=adm.locator('form.grid').first
    f.locator('[name=image]').set_input_files(IMG); f.locator('[name=name]').fill('NF Sensor Node'); f.locator('[name=category]').fill('IoT'); f.locator('[name=description]').fill('Battery powered node.'); f.locator('button.primary').click()
    check('product added', 'Saved' in adm.inner_text('.toast'))

    pg = br.new_page(viewport={'width':1440,'height':800}); pg.on('pageerror', lambda e: errs.append(str(e)))
    dialogs=[]; pg.on('dialog', lambda d:(dialogs.append(d.message), d.dismiss()))
    pg.goto(B+'/', wait_until='networkidle')
    check('five original banners still rotate', pg.locator('.slide:not([data-clone])').count()==5 and pg.locator('.hero-tab').count()==5)
    sl = pg.locator('.slide[data-id=pcb]:not([data-clone])')
    check('banner 3 words edited from the dashboard (as plain text)', 'Our <i>Custom</i> PCBs' in sl.locator('h2').inner_text() and 'Built Right' in sl.locator('.accent').inner_text() and sl.locator('li').count()==2 and sl.locator('li b').count()==0 and sl.locator('a.btn').text_content().strip().startswith('Talk to us') and not dialogs)
    check('banner 3 plays the uploaded video on desktop', (sl.locator('video.hero-video').get_attribute('src') or '').startswith('/uploads/'))
    pimg = pg.locator('.slide[data-id=pcb] .slide-photo img')
    check('banner 3 shows the uploaded photo', (pimg.get_attribute('src') or '').startswith('/uploads/') and pimg.evaluate('i=>i.complete && i.naturalWidth>0'))
    ph = br.new_page(viewport={'width':390,'height':800}); ph.goto(B+'/', wait_until='networkidle'); ph.wait_for_timeout(500)
    check('banner 3 photo also replaces the illustration on phones', ph.locator('.slide[data-id=pcb] .ovr-m img').evaluate('i=>i.getAttribute("src").startsWith("/uploads/") && getComputedStyle(i.parentElement).display!=="none"') and ph.locator('.slide[data-id=pcb] .slide-art:not(.ovr-m)').evaluate('e=>getComputedStyle(e).display')=='none'); ph.close()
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
    with adm.expect_download() as d: adm.click('text=bom.csv')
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
    adm.goto(B+'/admin/?tab=banners'); fm=banner_form(2); fm.locator('button', has_text='Restore original words').click()
    check('original words restored', 'original words restored' in adm.inner_text('.toast'))
    adm.goto(B+'/admin/?tab=banners'); fm=banner_form(2); fm.locator('button', has_text='Remove my video').click()
    check('own banner video removed', 'video was removed' in adm.inner_text('.toast'))
    adm.goto(B+'/admin/?tab=banners'); fm=banner_form(2); fm.locator('[name=image]').set_input_files(IMG); fm.locator('[name=full]').check(); fm.locator('button.primary').click(); adm.wait_for_selector('.toast')
    fw = br.new_page(viewport={'width':1440,'height':800}); fw.goto(B+'/', wait_until='networkidle'); fw.wait_for_timeout(800)
    sl = fw.locator('.slide[data-id=pcb]:not([data-clone])')
    check('finished-banner mode shows the picture as the whole banner and hides the headline', sl.locator('img.slide-full').count()==1 and not sl.locator('.slide-inner').is_visible() and fw.locator('.slide[data-id=iot]:not([data-clone]) .slide-inner').count()==1)
    adm.goto(B+'/admin/?tab=banners'); fm=banner_form(2); fm.locator('[name=full_cta]').check(); fm.locator('button.primary').click(); adm.wait_for_selector('.toast')
    fw.goto(B+'/', wait_until='networkidle'); fw.wait_for_timeout(800); sl = fw.locator('.slide[data-id=pcb]:not([data-clone])')
    check('finished-banner mode can keep just the button', sl.locator('a.btn').is_visible() and not sl.locator('h2').is_visible())
    adm.goto(B+'/admin/?tab=banners'); fm=banner_form(2); fm.locator('[name=full]').uncheck(); fm.locator('[name=full_cta]').uncheck(); fm.locator('button.primary').click(); adm.wait_for_selector('.toast'); fw.close()
    adm.goto(B+'/admin/?tab=banners'); fm=banner_form(2); fm.locator('button', has_text='Restore original photo').click()
    check('original photo restored', 'restored' in adm.inner_text('.toast'))
    adm.goto(B+'/admin/?tab=video'); adm.locator('summary', has_text='Remove this video').click(); adm.click('text=Yes, remove it')
    pg.goto(B+'/', wait_until='networkidle'); check('removing the video brings back the built-in showreel', pg.locator('#showreel .sr-title').text_content()=='Engineering you can see.')
    # ---- the rest of the dashboard controls ----
    # built-in banner video switch (banner 1)
    adm.goto(B+'/admin/?tab=banners'); fm=banner_form(0); fm.locator('[name=video_on]').uncheck(); fm.locator('button.primary').click(); adm.wait_for_selector('.toast')
    pg.goto(B+'/', wait_until='networkidle'); check('built-in banner video can be switched off', pg.locator('.slide[data-id=nanofab] video.hero-video').count()==0)
    adm.goto(B+'/admin/?tab=banners'); fm=banner_form(0); fm.locator('[name=video_on]').check(); fm.locator('button.primary').click(); adm.wait_for_selector('.toast')
    pg.goto(B+'/', wait_until='networkidle')
    check('built-in banner video switched back on', pg.locator('.slide[data-id=nanofab]:not([data-clone]) video.hero-video').count()==1)
    # home video: hide toggle
    adm.goto(B+'/admin/?tab=video'); f=adm.locator('form:has([value=video_save])'); f.locator('[name=video]').set_input_files({'name':'v.mp4','mimeType':'video/mp4','buffer':b'\x00\x00\x00\x18ftypmp42\x00\x00\x00\x00mp42isom'+b'\x00'*64}); f.locator('[name=title]').fill('Temp video'); f.locator('button.primary').click(); adm.wait_for_selector('.toast')
    adm.goto(B+'/admin/?tab=video'); f=adm.locator('form:has([value=video_save])'); f.locator('[name=show]').uncheck(); f.locator('button.primary').click(); adm.wait_for_selector('.toast')
    pg.goto(B+'/', wait_until='networkidle'); check('home video can be hidden without deleting it', pg.locator('#showreel .sr-title').text_content()=='Engineering you can see.')
    adm.goto(B+'/admin/?tab=video'); adm.locator('summary', has_text='Remove this video').click(); adm.click('text=Yes, remove it'); adm.wait_for_selector('.toast')
    # products: add a second, edit, move, delete
    adm.goto(B+'/admin/?tab=products'); adm.locator('details.card summary').first.click(); f=adm.locator('details.card form.grid').first
    f.locator('[name=image]').set_input_files(IMG); f.locator('[name=name]').fill('Second Product'); f.locator('button.primary').click(); adm.wait_for_selector('.toast')
    names=lambda: [x['name'] for x in json.loads(urllib.request.urlopen(B+'/api/content.php').read())['products']]
    check('second product added after the first', names()==['NF Sensor Node','Second Product'])
    adm.goto(B+'/admin/?tab=products'); adm.locator('.pcard').nth(1).locator('button[title="Move earlier"]').click()
    check('product moved earlier', names()==['Second Product','NF Sensor Node'])
    adm.goto(B+'/admin/?tab=products'); c=adm.locator('.pcard').nth(0); c.locator('details.more summary').click(); c.locator('[name=name]').fill('Renamed Product'); c.locator('button.primary').click(); adm.wait_for_selector('.toast')
    check('product edited', names()[0]=='Renamed Product')
    # 3D model on a product
    import struct
    def cube_glb():
        pos=[(-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1),(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)]
        idx=[0,1,2,0,2,3,4,6,5,4,7,6,0,4,5,0,5,1,3,2,6,3,6,7,0,3,7,0,7,4,1,5,6,1,6,2]
        b=b''.join(struct.pack('<fff',*v) for v in pos)+b''.join(struct.pack('<H',i) for i in idx); b+=b'\x00'*((4-len(b)%4)%4)
        js=json.dumps({'asset':{'version':'2.0'},'scene':0,'scenes':[{'nodes':[0]}],'nodes':[{'mesh':0}],'meshes':[{'primitives':[{'attributes':{'POSITION':0},'indices':1,'material':0}]}],
            'materials':[{'pbrMetallicRoughness':{'baseColorFactor':[0.1,0.8,0.2,1],'metallicFactor':0.2}}],
            'accessors':[{'bufferView':0,'componentType':5126,'count':8,'type':'VEC3','min':[-1,-1,-1],'max':[1,1,1]},{'bufferView':1,'componentType':5123,'count':36,'type':'SCALAR'}],
            'bufferViews':[{'buffer':0,'byteOffset':0,'byteLength':96},{'buffer':0,'byteOffset':96,'byteLength':72}],'buffers':[{'byteLength':len(b)}]}).encode(); js+=b' '*((4-len(js)%4)%4)
        total=12+8+len(js)+8+len(b)
        return struct.pack('<III',0x46546C67,2,total)+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(b),0x004E4942)+b
    adm.goto(B+'/admin/?tab=products'); c=adm.locator('.pcard').nth(0); c.locator('details.more summary').click()
    c.locator('[name=model]').set_input_files({'name':'x.glb','mimeType':'application/octet-stream','buffer':b'not a model at all'}); c.locator('button.primary').click()
    check('fake 3D model rejected', '.glb' in adm.inner_text('.toast'))
    adm.goto(B+'/admin/?tab=products'); c=adm.locator('.pcard').nth(0); c.locator('details.more summary').click()
    c.locator('[name=model]').set_input_files({'name':'cube.glb','mimeType':'model/gltf-binary','buffer':cube_glb()}); c.locator('button.primary').click(); adm.wait_for_selector('.toast')
    pm=[x for x in json.loads(urllib.request.urlopen(B+'/api/content.php').read())['products'] if x.get('model')]
    check('3D model saved on the product', len(pm)==1 and pm[0]['model'].endswith('.glb') and status(pm[0]['model'])==200)
    pg.goto(B+'/products/', wait_until='networkidle'); pg.locator('#dyn-products .p-3d:not(.hidden)').first.click(); expect(pg.locator('#model-modal canvas.mv-canvas')).to_be_attached(timeout=15000)
    pg.wait_for_timeout(1500); check('visitor can open the 3D viewer and the model loads', pg.locator('#model-modal .mv-note').is_hidden() and pg.locator('#model-modal canvas.mv-canvas').count()==1)
    pg.keyboard.press('Escape'); expect(pg.locator('#model-modal')).not_to_be_visible()
    adm.goto(B+'/admin/?tab=products'); c=adm.locator('.pcard').nth(0); c.locator('details.more summary').click(); c.locator('[name=remove_model]').check(); c.locator('button.primary').click(); adm.wait_for_selector('.toast')
    check('3D model can be removed', not [x for x in json.loads(urllib.request.urlopen(B+'/api/content.php').read())['products'] if x.get('model')])
    adm.goto(B+'/admin/?tab=products'); c=adm.locator('.pcard').nth(0); c.locator('summary', has_text='Delete').click(); c.locator('button', has_text='Yes, delete').click(); adm.wait_for_selector('.toast')
    check('product deleted', names()==['NF Sensor Node'])
    # Engineering Insights (picture-led technical articles, separate from Blogs)
    BODY='Intro paragraph one.\nstill the same paragraph.\n\n## First section\nText under the section.\n\n- bullet one\n- bullet two <img src=x onerror=alert(1)>\n\n> A highlighted quote\n\n### A subsection\nMore text.'
    adm.goto(B+'/admin/?tab=insights'); f=adm.locator('form:has([value=insight_save])').first
    f.locator('[name=title]').fill('Stencil <b>thickness</b> for fine pitch'); f.locator('[name=tags]').fill('SMT, Stencil, Design, Extra'); f.locator('[name=summary]').fill('How to pick the right stencil.'); f.locator('[name=body]').fill(BODY)
    f.locator('[name=image]').set_input_files(_png(1920,1080)); f.locator('button.primary').click(); adm.wait_for_selector('.toast')
    f=adm.locator('form:has([value=insight_save])').first
    check('insight saved with up to 3 tags', 'Article saved' in adm.inner_text('.toast') and len(json.loads(urllib.request.urlopen(B+'/api/content.php').read())['insights'][0]['tags'])==3)
    adm.goto(B+'/admin/?tab=insights'); adm.locator('details.card summary').first.click(); f=adm.locator('details.card form').first
    f.locator('[name=title]').fill('A draft nobody should see'); f.locator('[name=body]').fill('hidden text'); f.locator('[name=publish]').uncheck(); f.locator('button.primary').click(); adm.wait_for_selector('.toast')
    ins=json.loads(urllib.request.urlopen(B+'/api/content.php').read())['insights']
    check('draft insights are not published', len(ins)==1 and 'Stencil' in ins[0]['title'])
    iw = br.new_page(viewport={'width':1440,'height':900}); errs2=[]; iw.on('pageerror', lambda e: errs2.append(str(e))); iw.on('dialog', lambda d: (errs2.append('dialog'), d.dismiss()))
    iw.goto(B+'/resources/insights/', wait_until='networkidle'); iw.wait_for_selector('#ins-feature:not([hidden])')
    check('insights list shows a picture card with the heading as plain text', iw.locator('#ins-feature h3').text_content()=='Stencil <b>thickness</b> for fine pitch' and iw.locator('#ins-feature img.ins-bg').count()==1 and iw.locator('#ins-empty').is_hidden())
    iw.locator('#ins-feature').click(); iw.wait_for_selector('#ins-article:not([hidden])')
    check('article page: heading, sections, list, quote rendered; typed HTML stays text', iw.locator('h1.ins-title').text_content().startswith('Stencil') and iw.locator('.ins-body h2').count()==1 and iw.locator('.ins-body h3').count()==1 and iw.locator('.ins-body li').count()==2 and iw.locator('.ins-body blockquote').count()==1 and iw.locator('.ins-body img, .ins-body b').count()==0 and not errs2)
    check('article page uses the background picture and a reading time', (iw.locator('.ins-hero-bg').get_attribute('src') or '').startswith('/uploads/') and 'min read' in iw.locator('.ins-meta').text_content())
    iw.goto(B+'/resources/insights/read/?p=nope', wait_until='networkidle'); iw.wait_for_selector('#ins-missing:not([hidden])'); check('unknown article shows a friendly message', iw.locator('#ins-article').is_hidden()); iw.close()
    check('normal Blogs page is unaffected', status('/resources/blog/')==200)
    adm.goto(B+'/admin/?tab=insights')
    for _ in range(2):
        adm.locator('.insight-row').first.locator('summary', has_text='Delete').click(); adm.locator('.insight-row').first.locator('button', has_text='Yes, delete').click(); adm.wait_for_selector('.toast'); adm.goto(B+'/admin/?tab=insights')
    check('insights deleted', not json.loads(urllib.request.urlopen(B+'/api/content.php').read())['insights'])
    # Blogs (normal posts) are a separate list from Engineering Insights
    adm.goto(B+'/admin/?tab=blogs'); fb=adm.locator('form:has([value=blog_save])').first
    fb.locator('[name=title]').fill('Our new <i>SMT</i> line is live'); fb.locator('[name=tags]').fill('News, Update'); fb.locator('[name=summary]').fill('A short company update.'); fb.locator('[name=body]').fill('First paragraph of the update.\n\n## What changed\nSome detail <b>here</b>.\n\n- point one\n- point two')
    fb.locator('[name=image]').set_input_files(_png(1920,1080)); fb.locator('button.primary').click(); adm.wait_for_selector('.toast')
    api=json.loads(urllib.request.urlopen(B+'/api/content.php').read())
    check('blog post saved in its own list (not in Engineering Insights)', 'Blog post saved' in adm.inner_text('.toast') and len(api['blogs'])==1 and len(api['insights'])==0)
    bw = br.new_page(viewport={'width':1440,'height':900}); berr=[]; bw.on('dialog', lambda d:(berr.append('dialog'), d.dismiss()))
    bw.goto(B+'/resources/blog/', wait_until='networkidle'); bw.wait_for_selector('#blog-grid a[href*="/resources/blog/read/"]')
    check('Blogs page shows the dashboard post first, heading as plain text, with its cover picture', bw.locator('#blog-grid a').first.locator('h2').text_content()=='Our new <i>SMT</i> line is live' and bw.locator('#blog-grid a').first.locator('img').count()==1 and bw.locator('#blog-grid a[href^="/resources/blog/"]').count()>=3)
    bw.locator('#blog-grid a').first.click(); bw.wait_for_selector('#bp-article:not([hidden])')
    check('blog post page: normal layout (heading, cover, sections, list), no background-image hero', bw.locator('h1.bp-title').text_content().startswith('Our new') and bw.locator('.bp-body h2').count()==1 and bw.locator('.bp-body li').count()==2 and bw.locator('.bp-body b, .bp-body i').count()==0 and (bw.locator('.bp-cover').get_attribute('src') or '').startswith('/uploads/') and bw.locator('.ins-hero-bg').count()==0 and not berr)
    bw.goto(B+'/', wait_until='networkidle'); bw.wait_for_timeout(600)
    check('home page blog carousel includes the dashboard post first, with a dot for every card', bw.locator('.blog-track .blog-card').count()>=3 and 'Our new' in bw.locator('.blog-track .blog-card').first.locator('h3').text_content() and bw.locator('nav[aria-label="Blog pages"] .blog-page').count()==bw.locator('.blog-track .blog-card').count())
    bw.close()
    adm.goto(B+'/admin/?tab=blogs'); adm.locator('.insight-row').first.locator('summary', has_text='Delete').click(); adm.locator('.insight-row').first.locator('button', has_text='Yes, delete').click(); adm.wait_for_selector('.toast')
    check('blog post deleted', not json.loads(urllib.request.urlopen(B+'/api/content.php').read())['blogs'])
    # enquiries: export + delete
    r=adm.request.get(B+'/admin/?export=1'); check('CSV export works when signed in', r.status==200 and 'text/csv' in r.headers.get('content-type',''))
    adm.goto(B+'/admin/?tab=enquiries'); n=adm.locator('.enq').count(); adm.locator('.enq').first.locator('summary', has_text='Delete').click(); adm.locator('.enq').first.locator('button', has_text='Yes, delete').click(); adm.wait_for_selector('.toast')
    check('enquiry deleted', adm.locator('.enq').count()==n-1)
    # settings: password change, sign out, sign in with the new password
    adm.goto(B+'/admin/?tab=settings'); f=adm.locator('form:has([value=password])'); f.locator('[name=current]').fill('correct-horse-battery'); f.locator('[name=password]').fill('new-horse-battery-1'); f.locator('[name=password2]').fill('new-horse-battery-1'); f.locator('button.primary').click(); adm.wait_for_selector('.toast')
    check('password changed', 'Password changed' in adm.inner_text('.toast'))
    adm.locator('.side .foot button', has_text='Sign out').click(); adm.wait_for_selector('.auth'); check('sign out shows the sign-in screen', adm.locator('input[name=password]').count()==1 and adm.locator('.side').count()==0)
    adm.fill('[name=password]','correct-horse-battery'); adm.click('button.primary'); adm.wait_for_selector('.toast'); check('old password no longer works', 'Wrong password' in adm.inner_text('.toast'))
    adm.fill('[name=password]','new-horse-battery-1'); adm.click('button.primary'); adm.wait_for_selector('.side'); check('new password works', adm.locator('.side').count()==1)
    check('no script errors', not errs); 
    if errs: print(errs)
    br.close()
print(f'{sum(results)}/{len(results)} checks passed'); raise SystemExit(0 if all(results) else 1)
