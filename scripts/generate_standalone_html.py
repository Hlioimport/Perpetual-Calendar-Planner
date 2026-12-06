import os
import re
import base64
import glob

cwd = os.getcwd()
dist_dir = os.path.join(cwd, 'dist')
public_dir = os.path.join(cwd, 'public')

dist_html_path = os.path.join(dist_dir, 'index.html')
if not os.path.exists(dist_html_path):
    print("dist/index.html not found, please run vite build first.")
    exit(1)

with open(dist_html_path, 'r', encoding='utf-8') as f:
    html_content = f.read()

# Collect all JS files (sorted deterministically)
js_files = sorted(glob.glob(os.path.join(dist_dir, 'assets', '*.js')))
if not js_files:
    print("No JS file found in dist/assets/")
    exit(1)

js_parts = []
for jf in js_files:
    with open(jf, 'r', encoding='utf-8') as f:
        js_parts.append(f.read())
js_content = "\n".join(js_parts)

# Collect all CSS files (sorted deterministically)
css_files = sorted(glob.glob(os.path.join(dist_dir, 'assets', '*.css')))
css_parts = []
for cf in css_files:
    with open(cf, 'r', encoding='utf-8') as f:
        css_parts.append(f.read())
css_content = "\n".join(css_parts)

# Helper to convert local image to base64
def file_to_base64(filepath, mime_type):
    if os.path.exists(filepath):
        with open(filepath, 'rb') as f:
            encoded = base64.b64encode(f.read()).decode('utf-8')
            return f"data:{mime_type};base64,{encoded}"
    return None

icon_192 = file_to_base64(os.path.join(public_dir, 'icon-192.png'), 'image/png')
icon_512 = file_to_base64(os.path.join(public_dir, 'icon-512.png'), 'image/png')
favicon_png = file_to_base64(os.path.join(public_dir, 'favicon.png'), 'image/png')

# Replace icon links with data URIs if available
if icon_192:
    html_content = re.sub(r'href="[\./]*icon-192\.png"', f'href="{icon_192}"', html_content)
if icon_512:
    html_content = re.sub(r'href="[\./]*icon-512\.png"', f'href="{icon_512}"', html_content)
if favicon_png:
    html_content = re.sub(r'href="[\./]*favicon\.png"', f'href="{favicon_png}"', html_content)
    html_content = re.sub(r'href="[\./]*favicon\.ico"', f'href="{favicon_png}"', html_content)
    html_content = re.sub(r'href="[\./]*apple-touch-icon\.png"', f'href="{favicon_png}"', html_content)

# Remove external stylesheet, manifest, modulepreload and script module references
html_content = re.sub(r'<link\s+rel="manifest"[^>]*>\s*', '', html_content, flags=re.IGNORECASE)
html_content = re.sub(r'<link\s+rel="modulepreload"[^>]*>\s*', '', html_content, flags=re.IGNORECASE)
html_content = re.sub(r'<script[^>]*src="[\./]*assets/[^"]+\.js"[^>]*></script>\s*', '', html_content, flags=re.IGNORECASE)

# Replace <link rel="stylesheet" ... href="...assets/..."> with inline <style>, or inject before </head>
css_tag = f"<style>\n{css_content}\n</style>"
if re.search(r'<link\s+rel="stylesheet"[^>]*href="[\./]*assets/[^"]+\.css"[^>]*>', html_content, flags=re.IGNORECASE):
    html_content = re.sub(
        r'<link\s+rel="stylesheet"[^>]*href="[\./]*assets/[^"]+\.css"[^>]*>',
        lambda m: css_tag,
        html_content,
        count=1,
        flags=re.IGNORECASE
    )
    # Remove any extra stylesheet links that might remain
    html_content = re.sub(r'<link\s+rel="stylesheet"[^>]*href="[\./]*assets/[^"]+\.css"[^>]*>\s*', '', html_content, flags=re.IGNORECASE)
elif '</head>' in html_content:
    html_content = html_content.replace('</head>', f'{css_tag}\n</head>', 1)

# Preserve clean #root mount target
html_content = re.sub(r'<div id="root">[\s\S]*?</div>\s*(?=<script|</body>)', '<div id="root"></div>\n', html_content)

# Escape </script within JS safely (single backslash is valid in JS strings/regexes and prevents closing the HTML script tag)
safe_js_content = re.sub(r'</script', r'<\/script', js_content, flags=re.IGNORECASE)

bootstrap_tag = """<script>
window.__AGENDA_HP_STANDALONE__ = true;
(function() {
  window.__AGENDA_HP_BOOT_ERROR__ = null;
  window.addEventListener('error', function(ev) {
    if (!window.__AGENDA_HP_MOUNTED__ && !window.__AGENDA_HP_BOOT_ERROR__) {
      window.__AGENDA_HP_BOOT_ERROR__ = (ev && ev.message) || 'Erro de inicialização';
    }
  });
  setTimeout(function() {
    if (!window.__AGENDA_HP_MOUNTED__) {
      var r = document.getElementById('root');
      if (r && !r.children.length) {
        var msg = window.__AGENDA_HP_BOOT_ERROR__ || 'Tempo limite ao iniciar a interface offline.';
        r.innerHTML = '<div style="min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0f172a;color:#f8fafc;font-family:system-ui,sans-serif;padding:24px;text-align:center;"><div style="max-width:420px;width:100%;background:#1e293b;padding:28px;border-radius:20px;border:1px solid #334155;"><h2 style="margin:0 0 8px;font-size:20px;">Agenda HP</h2><p style="margin:0 0 14px;font-size:13px;color:#cbd5e1;">' + String(msg).replace(/</g,'&lt;') + '</p><button onclick="location.reload()" style="padding:12px 18px;background:#4f46e5;color:#fff;border:none;border-radius:12px;font-weight:700;cursor:pointer;">Recarregar</button></div></div>';
      }
    }
  }, 4500);
})();
</script>"""

# Classic script tag (no type="module") so it runs seamlessly in AppMint, WebView, 127.0.0.1 and file:///
js_tag = f"{bootstrap_tag}\n<script>\n{safe_js_content}\n</script>"

# Inject scripts right before </body>
if '</body>' in html_content:
    html_content = html_content.replace('</body>', f'{js_tag}\n</body>')
else:
    html_content += f'\n{js_tag}'

targets = [
    os.path.join(public_dir, 'index-standalone.html'),
    os.path.join(public_dir, 'agenda-hp-completo.html'),
    os.path.join(dist_dir, 'index-standalone.html'),
    os.path.join(dist_dir, 'agenda-hp-completo.html'),
]

for t in targets:
    with open(t, 'w', encoding='utf-8') as f:
        f.write(html_content)

print(f"Standalone HTML generated successfully across {len(targets)} targets!")
print(f"File size: {os.path.getsize(targets[0])} bytes")
