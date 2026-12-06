import os
import zipfile

cwd = os.getcwd()
dist_dir = os.path.join(cwd, 'dist')
standalone_html = os.path.join(dist_dir, 'index-standalone.html')
output_zip = os.path.join(cwd, 'public', 'agenda-hp-offline.zip')

if not os.path.exists(dist_dir):
    print("dist_dir does not exist")
    exit(1)

if not os.path.exists(standalone_html):
    print("dist/index-standalone.html not found, run generate_standalone_html.py first.")
    exit(1)

# Package offline ZIP with standalone single-file HTML as root index.html so APK builders (AppMint / htmltoapk) work immediately
with zipfile.ZipFile(output_zip, 'w', zipfile.ZIP_DEFLATED) as zipf:
    # Always write standalone HTML as root index.html inside the ZIP
    zipf.write(standalone_html, 'index.html')

    for root, dirs, files in os.walk(dist_dir):
        rel_root = os.path.relpath(root, dist_dir)
        if rel_root.startswith(os.path.join('assets', 'aistudio')):
            continue
        for file in files:
            if file.endswith('.zip'):
                continue
            if file in ('index.html', 'index-standalone.html', 'agenda-hp-completo.html'):
                continue
            file_path = os.path.join(root, file)
            arcname = os.path.relpath(file_path, dist_dir)
            zipf.write(file_path, arcname)

print(f"Created {output_zip} successfully! Size: {os.path.getsize(output_zip)} bytes")
