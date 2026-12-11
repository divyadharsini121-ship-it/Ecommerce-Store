from decimal import Decimal
from django.core.management.base import BaseCommand

from store.models import Product

DEFAULT_PRODUCTS = [
    {
        'name': 'Studio Wireless Headphones',
        'description': (
            'Active noise-cancelling over-ear headphones with 40-hour battery life, '
            'plush memory foam earcups, and crisp Hi-Fi Bluetooth 5.3 audio.'
        ),
        'price': Decimal('4999.00'),
        'image': '/products/art/wireless-headphones.svg',
        'stock': 18,
    },
    {
        'name': 'ChronoFit Smart Watch',
        'description': (
            'AMOLED fitness smartwatch with continuous heart-rate tracking, SpO2 monitoring, '
            '5ATM water resistance, and 10-day battery endurance.'
        ),
        'price': Decimal('3499.00'),
        'image': '/products/art/smart-watch.svg',
        'stock': 4,
    },
    {
        'name': 'Tactile Mechanical Keyboard',
        'description': (
            'Compact 75% hot-swappable wireless mechanical keyboard with lubed tactile '
            'switches, PBT keycaps, and subtle warm white backlight.'
        ),
        'price': Decimal('5799.00'),
        'image': '/products/art/mechanical-keyboard.svg',
        'stock': 12,
    },
    {
        'name': 'Artisan Ceramic Pour-Over Set',
        'description': (
            'Hand-glazed stoneware coffee dripper and matching carafe crafted for '
            'clean thermal retention and balanced morning brews.'
        ),
        'price': Decimal('1299.00'),
        'image': '/products/art/ceramic-pour-over.svg',
        'stock': 25,
    },
    {
        'name': 'Minimalist Canvas & Leather Backpack',
        'description': (
            'Weather-resistant 20L commuter backpack featuring a padded 16-inch laptop '
            'sleeve, full-grain leather straps, and hidden security pocket.'
        ),
        'price': Decimal('2899.00'),
        'image': '/products/art/canvas-backpack.svg',
        'stock': 0,
    },
    {
        'name': 'Nordic Warm Desk Lamp',
        'description': (
            'Matte aluminum architectural task lamp with stepless warm-to-cool dimming, '
            'USB-C charging port, and flicker-free eye-care LED.'
        ),
        'price': Decimal('1849.00'),
        'image': '',
        'stock': 9,
    },
]


class Command(BaseCommand):
    help = 'Seed initial Product records into the database if none exist.'

    def add_arguments(self, parser):
        parser.add_argument(
            '--force',
            action='store_true',
            help='Replace existing products with the default catalog.',
        )

    def handle(self, *args, **options):
        if Product.objects.exists() and not options['force']:
            self.stdout.write(
                self.style.NOTICE(
                    f'Skipping seed: {Product.objects.count()} product(s) already exist.'
                )
            )
            return

        if options['force']:
            Product.objects.all().delete()

        created = Product.objects.bulk_create(
            [Product(**item) for item in DEFAULT_PRODUCTS]
        )
        self.stdout.write(
            self.style.SUCCESS(f'Seeded {len(created)} sample products.')
        )
