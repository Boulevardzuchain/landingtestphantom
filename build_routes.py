from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent
shell = (ROOT / 'index.html').read_text(encoding='utf-8')
docs_source = (ROOT / 'docs.js').read_text(encoding='utf-8')

# Keep each documented article directly addressable on simple static hosts.
article_slugs = []
for group in re.findall(r"items:\[([^]]+)\]", docs_source):
    article_slugs.extend(re.findall(r"'([^']+)'", group))

routes = [
    'home', 'create-token', 'portfolio', 'faq',
    'workspace/overview', 'workspace/authorities',
    'workspace/airdrop', 'workspace/analytics',
] + [f'faq/{slug}' for slug in article_slugs]

for route in routes:
    destination = ROOT / route / 'index.html'
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_text(shell, encoding='utf-8')

print(f'Created {len(routes)} static route entry pages.')
