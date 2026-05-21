import pymysql
from database import engine, SessionLocal, Base
from models import Restaurant, MenuItem

def create_database():
    print("Connecting to MySQL to check/create database...")
    connection = pymysql.connect(
        host="localhost",
        user="root",
        password="admin",
        port=3306
    )
    try:
        with connection.cursor() as cursor:
            cursor.execute("CREATE DATABASE IF NOT EXISTS bitedash_db;")
            print("Database 'bitedash_db' checked/created successfully!")
        connection.commit()
    except Exception as e:
        print(f"Error creating database: {e}")
        raise e
    finally:
        connection.close()

def seed_data():
    print("Dropping all existing tables to apply updated schemas...")
    Base.metadata.drop_all(bind=engine)
    
    print("Creating tables...")
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    try:
        print("Seeding restaurant records...")
        
        # Define the restaurants
        bella = Restaurant(
            name="Bella Italia Bistro",
            image="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=600&q=80",
            rating="4.9",
            cuisine="Italian • Fresh Pasta • Woodfired Pizza",
            delivery_time="15-25 min",
            delivery_fee="Free",
            discount="20% OFF",
            is_verified=True
        )
        
        burger = Restaurant(
            name="The Burger Club",
            image="https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=600&q=80",
            rating="4.8",
            cuisine="Gourmet Burgers • Truffle Fries • Milkshakes",
            delivery_time="20-30 min",
            delivery_fee="$1.99",
            discount="Buy 1 Get 1",
            is_verified=True
        )
        
        sushi = Restaurant(
            name="Sushimoto Authentic",
            image="https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=600&q=80",
            rating="4.7",
            cuisine="Japanese • Premium Sushi • Miso Ramen",
            delivery_time="25-35 min",
            delivery_fee="Free",
            discount="Save $5",
            is_verified=False
        )
        
        wok = Restaurant(
            name="Wok & Roll Express",
            image="https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=600&q=80",
            rating="4.6",
            cuisine="Asian Fusion • Hakka Noodles • Dimsums",
            delivery_time="10-20 min",
            delivery_fee="$2.49",
            discount="15% OFF",
            is_verified=False
        )
        
        green = Restaurant(
            name="The Green Leaf Salads",
            image="https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=600&q=80",
            rating="4.8",
            cuisine="Healthy • Vegan Power Bowls • Smoothies",
            delivery_time="15-20 min",
            delivery_fee="Free",
            discount="Free Dessert",
            is_verified=True
        )
        
        sweet = Restaurant(
            name="Sweet Treats Patisserie",
            image="https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=600&q=80",
            rating="4.9",
            cuisine="Desserts • Glazed Donuts • Artisan Cakes",
            delivery_time="20-25 min",
            delivery_fee="$0.99",
            discount="10% OFF",
            is_verified=False
        )
        
        db.add_all([bella, burger, sushi, wok, green, sweet])
        db.commit() # Commit to get IDs generated
        
        print("Seeding premium menu items for each restaurant...")
        
        menu_items = [
            # 1. Bella Italia Bistro Menu
            MenuItem(
                restaurant_id=bella.id,
                name="Truffle Tagliatelle",
                description="Creamy wild mushroom sauce, fresh black truffle shavings, Parmigiano-Reggiano, and white truffle oil drizzle.",
                price=18.99,
                image="https://images.unsplash.com/photo-1645112411341-6c4fd023714a?auto=format&fit=crop&w=600&q=80",
                category="Pasta"
            ),
            MenuItem(
                restaurant_id=bella.id,
                name="Margherita DOC Pizza",
                description="San Marzano tomatoes, fresh buffalo mozzarella, fresh sweet basil, and extra virgin olive oil on woodfired crust.",
                price=14.99,
                image="https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?auto=format&fit=crop&w=600&q=80",
                category="Pizza"
            ),
            MenuItem(
                restaurant_id=bella.id,
                name="Classic Tiramisu",
                description="Espresso-soaked ladyfingers, whipped mascarpone cream, dark cocoa dust, and shaved chocolate.",
                price=8.99,
                image="https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=600&q=80",
                category="Dessert"
            ),
            MenuItem(
                restaurant_id=bella.id,
                name="Rosemary Garlic Focaccia",
                description="Oven-baked flatbread topped with coarse sea salt, fresh organic rosemary, and garlic-infused olive oil.",
                price=6.99,
                image="https://images.unsplash.com/photo-1549931319-a545dcf3bc73?auto=format&fit=crop&w=600&q=80",
                category="Bread"
            ),
            
            # 2. The Burger Club Menu
            MenuItem(
                restaurant_id=burger.id,
                name="Double Truffle Smash",
                description="Two premium Wagyu beef patties, Swiss cheese, caramelized onions, and house-made white truffle aioli on a toasted brioche bun.",
                price=13.99,
                image="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80",
                category="Burgers"
            ),
            MenuItem(
                restaurant_id=burger.id,
                name="Avocado Bacon Burger",
                description="Premium Angus patty, crispy thick-cut bacon, fresh avocado slices, sharp cheddar, lettuce, tomato, and club sauce.",
                price=14.99,
                image="https://images.unsplash.com/photo-1553979459-d2229ba7433b?auto=format&fit=crop&w=600&q=80",
                category="Burgers"
            ),
            MenuItem(
                restaurant_id=burger.id,
                name="Sweet Potato Waffle Fries",
                description="Crispy sweet potato waffle fries dusted with cinnamon salt and served with maple honey mustard.",
                price=5.99,
                image="https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=600&q=80",
                category="Sides"
            ),
            MenuItem(
                restaurant_id=burger.id,
                name="Hand-Spun Chocolate Shake",
                description="Creamy hand-spun premium dark chocolate milkshake topped with fresh whipped cream and a cherry.",
                price=6.49,
                image="https://images.unsplash.com/photo-1579954115545-a95591f28bfc?auto=format&fit=crop&w=600&q=80",
                category="Drinks"
            ),
            
            # 3. Sushimoto Authentic Menu
            MenuItem(
                restaurant_id=sushi.id,
                name="Premium Salmon Nigiri Combo",
                description="6 pieces of chef-selected fresh Atlantic salmon nigiri, served with premium wasabi, pickled ginger, and soy sauce.",
                price=19.99,
                image="https://images.unsplash.com/photo-1583623025817-d180a2221d0a?auto=format&fit=crop&w=600&q=80",
                category="Sushi"
            ),
            MenuItem(
                restaurant_id=sushi.id,
                name="Spicy Tuna Crunch Roll",
                description="Yellowfin tuna, fresh cucumber, spicy mayo, topped with crunchy tempura bits, unagi glaze, and green onions (8 pieces).",
                price=12.99,
                image="https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=600&q=80",
                category="Sushi"
            ),
            MenuItem(
                restaurant_id=sushi.id,
                name="Pork Gyoza Dumplings",
                description="Pan-seared Japanese pork dumplings served with a tangy vinegar-soy dipping sauce (6 pieces).",
                price=7.99,
                image="https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=600&q=80",
                category="Appetizers"
            ),
            MenuItem(
                restaurant_id=sushi.id,
                name="Matcha Green Tea Mochi",
                description="Sweet glutinous rice cake wrapped around premium Japanese green tea ice cream (3 pieces).",
                price=5.49,
                image="https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?auto=format&fit=crop&w=600&q=80",
                category="Dessert"
            ),
            
            # 4. Wok & Roll Express Menu
            MenuItem(
                restaurant_id=wok.id,
                name="Chicken Hakka Noodles",
                description="Wok-tossed thin egg noodles, shredded fresh cabbage, bell peppers, carrots, and tender chicken in savory soy sauce.",
                price=11.99,
                image="https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=600&q=80",
                category="Noodles"
            ),
            MenuItem(
                restaurant_id=wok.id,
                name="Kung Pao Shrimp",
                description="Stir-fried jumbo shrimp, roasted peanuts, bell peppers, red chilies, and scallions in a sweet and spicy dark glaze.",
                price=14.99,
                image="https://images.unsplash.com/photo-1525755662778-989d0524087e?auto=format&fit=crop&w=600&q=80",
                category="Seafood"
            ),
            MenuItem(
                restaurant_id=wok.id,
                name="Steamed Chicken Dimsums",
                description="Handmade delicate flour wrappers stuffed with seasoned minced chicken, steamed fresh and served with chili oil (6 pieces).",
                price=8.99,
                image="https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=600&q=80",
                category="Appetizers"
            ),
            MenuItem(
                restaurant_id=wok.id,
                name="Crispy Veg Spring Rolls",
                description="Golden-fried crispy wrappers stuffed with seasoned cabbage, carrots, and glass noodles, served with sweet chili dip (3 pieces).",
                price=5.99,
                image="https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80",
                category="Appetizers"
            ),
            
            # 5. The Green Leaf Salads Menu
            MenuItem(
                restaurant_id=green.id,
                name="Vegan Power Bowl",
                description="Organic quinoa, warm roasted sweet potatoes, fresh kale, crispy chickpeas, avocado, and house lemon-tahini dressing.",
                price=12.99,
                image="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=600&q=80",
                category="Bowls"
            ),
            MenuItem(
                restaurant_id=green.id,
                name="Strawberry Spinach Salad",
                description="Baby spinach, fresh strawberries, crumbled organic goat cheese, candied pecans, and light balsamic vinaigrette.",
                price=11.49,
                image="https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=600&q=80",
                category="Salads"
            ),
            MenuItem(
                restaurant_id=green.id,
                name="Garlic Hummus & Pita Plate",
                description="Creamy house-made garlic hummus, warm whole-wheat pita bread, kalamata olives, and fresh cucumber wheels.",
                price=7.99,
                image="https://images.unsplash.com/photo-1577906036441-3b9ca9d65b73?auto=format&fit=crop&w=600&q=80",
                category="Appetizers"
            ),
            MenuItem(
                restaurant_id=green.id,
                name="Superfood Açai Smoothie",
                description="Blended organic açai pulp, banana, wild blueberries, almond milk, topped with chia seeds and granola.",
                price=6.99,
                image="https://images.unsplash.com/photo-1553530666-ba11a7da3888?auto=format&fit=crop&w=600&q=80",
                category="Smoothies"
            ),
            
            # 6. Sweet Treats Patisserie Menu
            MenuItem(
                restaurant_id=sweet.id,
                name="Gourmet Glazed Donuts",
                description="4 freshly fried warm artisan yeast donuts topped with our signature vanilla bean butter glaze.",
                price=8.99,
                image="https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=600&q=80",
                category="Dessert"
            ),
            MenuItem(
                restaurant_id=sweet.id,
                name="Artisan French Macarons",
                description="Assortment of 6 delicate French macarons: Raspberry, Pistachio, Salted Caramel, Vanilla, Lemon, and Passionfruit.",
                price=9.99,
                image="https://images.unsplash.com/photo-1569864358642-9d1684040f43?auto=format&fit=crop&w=600&q=80",
                category="Dessert"
            ),
            MenuItem(
                restaurant_id=sweet.id,
                name="Triple Layer Chocolate Cake",
                description="Decadent, rich triple-layered chocolate sponge cake frosted with dark chocolate fudge and topped with curls.",
                price=6.49,
                image="https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80",
                category="Dessert"
            ),
            MenuItem(
                restaurant_id=sweet.id,
                name="Warm Butter Croissant",
                description="Flaky, buttery, multi-layered golden croissant baked fresh hourly with imported French Normandy butter.",
                price=3.99,
                image="https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=600&q=80",
                category="Bakery"
            )
        ]
        
        db.add_all(menu_items)
        db.commit()
        print(f"Successfully seeded {len(menu_items)} unique menu items into MySQL database!")
        
    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    create_database()
    seed_data()
    print("Database initialization complete!")
