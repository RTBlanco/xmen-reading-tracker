from pathlib import Path
import base64, re
assets = Path('dist/assets')
css = next(assets.glob('*.css')).read_text()
for font in assets.glob('*.woff2'):
    css = css.replace('./' + font.name, 'data:font/woff2;base64,' + base64.b64encode(font.read_bytes()).decode())
js = next(assets.glob('*.js')).read_text().replace('</script',r'<\/script')
page = re.sub(r'<script .*?</script>|<link rel="stylesheet".*?>', '', Path('dist/index.html').read_text())
Path('Tracker.html').write_text(page.replace('</html>',f'<style>{css}</style><script type="module">{js}</script></html>'))
