# Makes the tour and Guide page screenshots in public/tour/ from a local build.
# Run after big page changes:  npx astro build && (cd dist && python3 -m http.server 4321 &) && python3 scripts/tour-shots.py
import asyncio, io, os
from PIL import Image
from playwright.async_api import async_playwright

BASE = os.environ.get('TOUR_BASE', 'http://localhost:4321')
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'tour')
PAGES = {'welcome': '/', 'players': '/players/virat-kohli/', 'value': '/players/', 'teams': '/teams/mumbai-indians/',
         'compare': '/compare/?p=virat-kohli,rohit-sharma', 'auctions': '/auctions/2027/', 'builder': '/squad-builder/mi/', 'wall': '/squad-builder/mi/'}
DEMO = "localStorage.setItem('innings:sb:mi', JSON.stringify({picks:[25,26,23,44],name:'My MI for 2027',finished:false})); localStorage.setItem('innings:tour', JSON.stringify({v:1,done:true}))"

FULL = "localStorage.setItem('innings:sb:mi', JSON.stringify({picks:[25,26,23,44,69,112,147,39,41],name:'Pathirana or bust',finished:true}))"

def save(png, name, box, size):
    im = Image.open(io.BytesIO(png)).convert('RGB').crop(box).resize(size, Image.LANCZOS)
    im.save(os.path.join(OUT, name), 'WEBP', quality=80, method=6)

async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch()
        d = await b.new_page(viewport={'width': 1100, 'height': 1060}, device_scale_factor=1.5)
        m = await b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
        for pg in (d, m):
            await pg.goto(BASE + '/squad-builder/mi/'); await pg.evaluate(DEMO)
        for k, u in PAGES.items():
            for pg, box, size, tag in ((d, (0, 90, 1650, 1590), (880, 800), 'd'), (m, (0, 110, 780, 1010), (440, 508), 'm')):
                await pg.goto(BASE + u); await pg.wait_for_timeout(900)
                if k == 'wall':  # the share screen, where a finished squad is posted to the Wall
                    await pg.evaluate(FULL); await pg.reload(); await pg.wait_for_timeout(1200)
                    await pg.click('.sb-done [data-share]'); await pg.wait_for_timeout(1500)
                    box = (0, 0, box[2], box[3] - box[1])
                await pg.evaluate("document.getElementById('sb-toast') && (document.getElementById('sb-toast').hidden = true)")
                save(await pg.screenshot(), f'{k}-{tag}.webp', box, size)
        await b.close()
    print('tour shots written to', os.path.abspath(OUT))

asyncio.run(main())
