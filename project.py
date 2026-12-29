"""The public site inherits the custom domain of the account's GitHub Pages site."""
from pathlib import Path
import re

SITE = Path(__file__).resolve().parent / 'docs'
PREFIX = '/academicweapon/'
PUBLIC_URL = 'https://afnnan.dev' + PREFIX

def project_url(url):
    if url.startswith('/') and not url.startswith('//'):
        return PREFIX + url[1:]
    return url

def project_links(html):
    """Map the templates' site-local attributes, including multi-link controls."""
    def replace(match):
        name, value = match.groups()
        urls = ' '.join(project_url(url) for url in value.split(' '))
        return f'{name}="{urls}"'
    return re.sub(r'\b(href|src|data-links|data-src)="([^"]*)"', replace, html)
