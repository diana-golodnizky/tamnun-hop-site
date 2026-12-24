#!/usr/bin/env python3
"""Run after every CSS or JS change: python3 tools/version.py

Browsers keep files for ten minutes, so a new page could meet an old stylesheet.
This stamps every local CSS and JS link with a hash of the file, so a page always
gets the version it was built with. Modules that other files import stay as they
are: two addresses would load them twice.
"""
import hashlib, pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent
pages = [p for p in [root/'index.html', *root.glob('*/index.html')] if p.parent.name != 'laundry']
imported = {name for js in [*root.glob('*.js'), *root.glob('about/*.js')]
            for name in re.findall(r"""(?:from|import)\s*\(?\s*['"][./]+([\w-]+\.js)""", js.read_text('utf-8'))}
link = re.compile(r'''((?:href|src)="|@import url\(")((?!https?:|//)[^"?]+\.(?:css|js))(?:\?v=\w+)?(")''')
for page in pages:
    def stamp(m):
        file = (page.parent/m[2]).resolve()
        if file.name in imported:
            return m[1] + m[2] + m[3]
        return f'{m[1]}{m[2]}?v={hashlib.sha1(file.read_bytes()).hexdigest()[:8]}{m[3]}'
    old = page.read_bytes().decode('utf-8')
    new = link.sub(stamp, old)
    if new != old:
        page.write_bytes(new.encode('utf-8'))
        print('updated', page.relative_to(root))
print('not stamped (imported by other files):', ', '.join(sorted(imported)))
