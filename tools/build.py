"""Build everything made from the English pages: Chinese (/zh/), Singapore (/sg/) and Malaysia (/my/).

Run from the project folder after changing any page, regions/ or i18n/zh.json:
  python tools/build.py
"""
import subprocess
import sys
from pathlib import Path

for script in ('build_zh.py', 'build_regions.py'):
    subprocess.run([sys.executable, '-I', str(Path(__file__).parent / script), 'build'], check=True)
