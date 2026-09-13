from pathlib import Path
import base64
root=Path(__file__).resolve().parent
source=(root/'src/index.template.html').read_text(encoding='utf-8')
font=base64.b64encode((root/'assets/Bravura.woff').read_bytes()).decode()
piano=base64.b64encode((root/'assets/piano-C4.mp3').read_bytes()).decode()
runtime=(root/'assets/runtime.js').read_text(encoding='utf-8').replace("document.addEventListener('keydown'", "document.addEventListener('ppt-unused-keydown'")
html=source.replace('__FONT__',font).replace('__PIANO__',piano).replace('__RUNTIME__',runtime)
licenses='\n'.join((root/'docs'/name).read_text(encoding='utf-8') for name in ['HTML-PPT-LICENSE.txt','Bravura-LICENSE.txt','Piano-LICENSE.txt'])
html=html.replace('</body>', '<!--\n'+licenses+'\nPiano source: https://tonejs.github.io/audio/salamander/C4.mp3\nD4, E4, F4 are pitch-shifted from C4.\n-->\n</body>')
(root/'dist').mkdir(exist_ok=True)
(root/'dist/index.html').write_text(html,encoding='utf-8')
print('Built dist/index.html (offline, self-contained)')
