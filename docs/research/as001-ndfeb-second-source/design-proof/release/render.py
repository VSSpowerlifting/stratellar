import subprocess, sys, tempfile, shutil, os
html, pdf = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2])
chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
prof = tempfile.mkdtemp(prefix='chr', dir=os.path.dirname(pdf))
try:
    subprocess.run([chrome, '--headless', '--disable-gpu', '--no-pdf-header-footer', '--no-first-run', f'--user-data-dir={prof}',
                    '--virtual-time-budget=15000', f'--print-to-pdf={pdf}', 'file://' + html], check=True, capture_output=True)
finally:
    shutil.rmtree(prof, ignore_errors=True)
