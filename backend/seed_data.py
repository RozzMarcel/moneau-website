import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv
from pathlib import Path
import uuid

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]


async def seed_products():
    """Seed initial products"""
    
    products = [
        # Domestic Systems
        {
            "id": str(uuid.uuid4()),
            "name": "Système Domestique Compact",
            "category": "domestic",
            "description": "Système de filtration d'eau parfait pour votre maison. Compact et élégant, il s'intègre parfaitement dans votre cuisine.",
            "features": [
                "Eau filtrée et enrichie en minéraux",
                "Température ambiante, fraîche et gazeuse",
                "Design compact et élégant",
                "Installation sous évier",
                "Maintenance incluse"
            ],
            "specifications": {
                "capacity": "50L/h",
                "dimensions": "35cm x 15cm x 45cm",
                "power": "220V",
                "temperature_range": "4-15°C"
            },
            "image_url": "https://www.blupura.com/wp-content/uploads/2023/07/hp-tabs-1.png"
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Système Domestique Premium",
            "category": "domestic",
            "description": "La solution haut de gamme pour votre maison. Technologie avancée de filtration et d'enrichissement.",
            "features": [
                "99.9% des impuretés éliminées",
                "Riche en magnésium et antioxydants",
                "Eau plate, gazeuse, chaude et froide",
                "Écran tactile intuitif",
                "Design premium"
            ],
            "specifications": {
                "capacity": "80L/h",
                "dimensions": "40cm x 20cm x 50cm",
                "power": "220V",
                "temperature_range": "4-95°C"
            },
            "image_url": "https://www.blupura.com/wp-content/uploads/2023/10/rebel_banner_mobile.png"
        },
        # Commercial Systems
        {
            "id": str(uuid.uuid4()),
            "name": "Système Commercial Standard",
            "category": "commercial",
            "description": "Conçu pour les bureaux et espaces de travail. Répond aux besoins de 20 à 50 personnes.",
            "features": [
                "Haute capacité de production",
                "Eau plate et gazeuse",
                "Robuste et fiable",
                "Système de filtration professionnel",
                "Maintenance préventive incluse"
            ],
            "specifications": {
                "capacity": "150L/h",
                "dimensions": "50cm x 25cm x 60cm",
                "power": "220V",
                "users": "20-50 personnes"
            },
            "image_url": "https://www.blupura.com/wp-content/uploads/2023/07/hp-tabs-2.png"
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Système Commercial Pro",
            "category": "commercial",
            "description": "Solution professionnelle pour grands bureaux et entreprises. Capacité élevée et fonctionnalités avancées.",
            "features": [
                "Capacité ultra-élevée",
                "Toutes températures disponibles",
                "Système de filtration multicouches",
                "Interface connectée",
                "Service premium inclus"
            ],
            "specifications": {
                "capacity": "250L/h",
                "dimensions": "60cm x 30cm x 70cm",
                "power": "380V",
                "users": "50-100 personnes"
            },
            "image_url": "https://www.blupura.com/wp-content/uploads/2025/03/T-FLOW-6.jpg"
        },
        # Restaurant Systems
        {
            "id": str(uuid.uuid4()),
            "name": "Système Restaurant Élégance",
            "category": "restaurant",
            "description": "Parfait pour restaurants et hôtels. Design raffiné et performance professionnelle.",
            "features": [
                "Design élégant pour espaces visibles",
                "Eau premium pour vos clients",
                "Production rapide et continue",
                "Parfait pour le café et thé",
                "Installation et formation incluses"
            ],
            "specifications": {
                "capacity": "200L/h",
                "dimensions": "55cm x 28cm x 65cm",
                "power": "220V",
                "service": "100-200 couverts/jour"
            },
            "image_url": "https://www.blupura.com/wp-content/uploads/2023/07/hp-tabs.jpg"
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Système Restaurant Premium",
            "category": "restaurant",
            "description": "La solution ultime pour l'industrie hôtelière haut de gamme. Excellence et performance.",
            "features": [
                "Design luxueux sur mesure",
                "Capacité maximale",
                "Tous types d'eau disponibles",
                "Technologie de pointe",
                "Service dédié 24/7"
            ],
            "specifications": {
                "capacity": "300L/h",
                "dimensions": "70cm x 35cm x 80cm",
                "power": "380V",
                "service": "200+ couverts/jour"
            },
            "image_url": "https://www.blupura.com/wp-content/uploads/2023/07/hp-tabs-3.png"
        }
    ]
    
    # Clear existing products
    await db.products.delete_many({})
    
    # Insert products
    await db.products.insert_many(products)
    print(f"✅ Seeded {len(products)} products")
    
    return products


async def seed_rental_plans():
    """Seed rental plans for products"""
    
    # Get all products
    products = await db.products.find({}, {"_id": 0}).to_list(1000)
    
    rental_plans = []
    
    for product in products:
        # Basic 3-year plan
        basic_plan = {
            "id": str(uuid.uuid4()),
            "product_id": product["id"],
            "name": "Location 3 ans - Standard",
            "duration_months": 36,
            "monthly_price": 49.90 if product["category"] == "domestic" else (89.90 if product["category"] == "commercial" else 129.90),
            "setup_fee": 99.00,
            "features_included": [
                "Installation professionnelle",
                "Maintenance semestrielle",
                "Remplacement des filtres",
                "Support technique"
            ]
        }
        
        # Premium 3-year plan
        premium_plan = {
            "id": str(uuid.uuid4()),
            "product_id": product["id"],
            "name": "Location 3 ans - Premium",
            "duration_months": 36,
            "monthly_price": 69.90 if product["category"] == "domestic" else (119.90 if product["category"] == "commercial" else 179.90),
            "setup_fee": 0,
            "features_included": [
                "Installation professionnelle",
                "Maintenance trimestrielle",
                "Remplacement des filtres premium",
                "Support technique prioritaire",
                "Garantie pièces et main d'œuvre",
                "Remplacement gratuit en cas de panne"
            ]
        }
        
        rental_plans.extend([basic_plan, premium_plan])
    
    # Clear existing plans
    await db.rental_plans.delete_many({})
    
    # Insert plans
    await db.rental_plans.insert_many(rental_plans)
    print(f"✅ Seeded {len(rental_plans)} rental plans")


async def main():
    """Run all seed functions"""
    print("🌱 Seeding database...")
    await seed_products()
    await seed_rental_plans()
    print("✅ Database seeded successfully!")
    client.close()


if __name__ == "__main__":
    asyncio.run(main())
