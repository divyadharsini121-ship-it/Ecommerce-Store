from django.db.models import Q
from django.http import Http404, HttpResponse
from django.shortcuts import render

from .models import Product

_PRODUCT_ARTWORK_SVGS = {
    'wireless-headphones': """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" role="img" aria-label="Studio Wireless Headphones">
  <defs>
    <linearGradient id="bg-hp" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#eef2ff"/>
      <stop offset="100%" stop-color="#e0e7ff"/>
    </linearGradient>
    <linearGradient id="accent-hp" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#312e81"/>
      <stop offset="100%" stop-color="#4f46e5"/>
    </linearGradient>
  </defs>
  <rect width="400" height="300" fill="url(#bg-hp)"/>
  <circle cx="200" cy="150" r="95" fill="#ffffff" opacity="0.65"/>
  <path d="M126 164v-20a74 74 0 0 1 148 0v20" fill="none" stroke="url(#accent-hp)" stroke-width="14" stroke-linecap="round"/>
  <rect x="110" y="148" width="32" height="62" rx="14" fill="#1e1b4b"/>
  <rect x="258" y="148" width="32" height="62" rx="14" fill="#1e1b4b"/>
  <rect x="136" y="156" width="12" height="46" rx="6" fill="#6366f1"/>
  <rect x="252" y="156" width="12" height="46" rx="6" fill="#6366f1"/>
</svg>""",
    'smart-watch': """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" role="img" aria-label="ChronoFit Smart Watch">
  <defs>
    <linearGradient id="bg-sw" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#ecfeff"/>
      <stop offset="100%" stop-color="#cffafe"/>
    </linearGradient>
  </defs>
  <rect width="400" height="300" fill="url(#bg-sw)"/>
  <circle cx="200" cy="150" r="92" fill="#ffffff" opacity="0.7"/>
  <rect x="172" y="48" width="56" height="52" rx="10" fill="#0f172a"/>
  <rect x="172" y="200" width="56" height="52" rx="10" fill="#0f172a"/>
  <rect x="150" y="90" width="100" height="120" rx="24" fill="#1e293b" stroke="#475569" stroke-width="4"/>
  <rect x="160" y="100" width="80" height="100" rx="16" fill="#0f172a"/>
  <circle cx="200" cy="148" r="28" fill="none" stroke="#06b6d4" stroke-width="6" stroke-dasharray="130 46" stroke-linecap="round"/>
  <path d="M188 148h8l5-10 6 18 5-8h10" fill="none" stroke="#22d3ee" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
</svg>""",
    'mechanical-keyboard': """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" role="img" aria-label="Tactile Mechanical Keyboard">
  <defs>
    <linearGradient id="bg-kb" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#f8fafc"/>
      <stop offset="100%" stop-color="#e2e8f0"/>
    </linearGradient>
  </defs>
  <rect width="400" height="300" fill="url(#bg-kb)"/>
  <rect x="64" y="96" width="272" height="114" rx="14" fill="#1e293b"/>
  <rect x="76" y="108" width="248" height="90" rx="8" fill="#334155"/>
  <g fill="#f8fafc">
    <rect x="86" y="116" width="24" height="18" rx="3"/>
    <rect x="115" y="116" width="24" height="18" rx="3"/>
    <rect x="144" y="116" width="24" height="18" rx="3"/>
    <rect x="173" y="116" width="24" height="18" rx="3"/>
    <rect x="202" y="116" width="24" height="18" rx="3"/>
    <rect x="231" y="116" width="24" height="18" rx="3"/>
    <rect x="260" y="116" width="24" height="18" rx="3"/>
    <rect x="289" y="116" width="25" height="18" rx="3" fill="#f97316"/>
    <rect x="86" y="140" width="32" height="18" rx="3"/>
    <rect x="123" y="140" width="24" height="18" rx="3"/>
    <rect x="152" y="140" width="24" height="18" rx="3"/>
    <rect x="181" y="140" width="24" height="18" rx="3"/>
    <rect x="210" y="140" width="24" height="18" rx="3"/>
    <rect x="239" y="140" width="24" height="18" rx="3"/>
    <rect x="268" y="140" width="46" height="18" rx="3" fill="#38bdf8"/>
    <rect x="86" y="164" width="36" height="18" rx="3"/>
    <rect x="128" y="164" width="128" height="18" rx="3"/>
    <rect x="262" y="164" width="52" height="18" rx="3"/>
  </g>
</svg>""",
    'ceramic-pour-over': """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" role="img" aria-label="Artisan Ceramic Pour-Over Set">
  <defs>
    <linearGradient id="bg-po" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fef3c7"/>
      <stop offset="100%" stop-color="#fde68a"/>
    </linearGradient>
  </defs>
  <rect width="400" height="300" fill="url(#bg-po)"/>
  <circle cx="200" cy="150" r="92" fill="#ffffff" opacity="0.6"/>
  <path d="M148 82h104l-26 64h-52z" fill="#78350f"/>
  <rect x="166" y="146" width="68" height="10" rx="5" fill="#92400e"/>
  <path d="M158 156h84l14 70a14 14 0 0 1-14 16h-84a14 14 0 0 1-14-16z" fill="#fffbeb" stroke="#78350f" stroke-width="5"/>
  <path d="M244 172h18a16 16 0 0 1 0 32h-13" fill="none" stroke="#78350f" stroke-width="6" stroke-linecap="round"/>
  <path d="M180 62c0-10 8-12 8-20M204 62c0-10 8-12 8-20" fill="none" stroke="#b45309" stroke-width="3" stroke-linecap="round" opacity="0.7"/>
</svg>""",
    'canvas-backpack': """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" role="img" aria-label="Minimalist Canvas and Leather Backpack">
  <defs>
    <linearGradient id="bg-bp" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#f1f5f9"/>
      <stop offset="100%" stop-color="#cbd5e1"/>
    </linearGradient>
  </defs>
  <rect width="400" height="300" fill="url(#bg-bp)"/>
  <circle cx="200" cy="152" r="95" fill="#ffffff" opacity="0.65"/>
  <path d="M178 76a22 22 0 0 1 44 0" fill="none" stroke="#78350f" stroke-width="8" stroke-linecap="round"/>
  <rect x="134" y="84" width="132" height="148" rx="28" fill="#334155"/>
  <path d="M134 114c0-18 14-30 30-30h72c16 0 30 12 30 30v26H134z" fill="#475569"/>
  <rect x="156" y="158" width="88" height="54" rx="12" fill="#1e293b"/>
  <rect x="162" y="128" width="14" height="44" rx="5" fill="#92400e"/>
  <rect x="224" y="128" width="14" height="44" rx="5" fill="#92400e"/>
</svg>""",
}


def home(request):
    """Render the storefront with optional query-parameter search, stock filter, and sorting."""
    q = request.GET.get('q', '').strip()
    stock_filter = request.GET.get('stock', '').strip().lower()
    sort_by = request.GET.get('sort', '').strip().lower()

    products = Product.objects.all()

    if q:
        products = products.filter(Q(name__icontains=q) | Q(description__icontains=q))

    if stock_filter == 'in_stock':
        products = products.filter(stock__gt=0)
    elif stock_filter == 'low_stock':
        products = products.filter(stock__gte=1, stock__lte=5)
    elif stock_filter == 'out_of_stock':
        products = products.filter(stock__lte=0)

    sort_map = {
        'price_asc': ('price', 'id'),
        'price_desc': ('-price', 'id'),
        'name': ('name', 'id'),
    }
    products = products.order_by(*sort_map.get(sort_by, ('id',)))

    return render(
        request,
        'home.html',
        {
            'products': products,
            'search_query': q,
            'stock_filter': stock_filter,
            'sort_by': sort_by,
            'total_products': Product.objects.count(),
        },
    )


def product_artwork(request, slug):
    """Serve crisp local SVG product artwork so seeded cards render offline without broken links."""
    svg = _PRODUCT_ARTWORK_SVGS.get(slug)
    if svg is None:
        raise Http404('Product artwork not found')
    response = HttpResponse(svg, content_type='image/svg+xml; charset=utf-8')
    response['Cache-Control'] = 'public, max-age=86400'
    return response
