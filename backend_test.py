#!/usr/bin/env python3
"""
Backend API Testing for Mon Eau Rental Website
Tests all FastAPI endpoints for the water system rental platform
"""

import requests
import json
import sys
from typing import Dict, Any, List

# Get backend URL from frontend .env
def get_backend_url():
    try:
        with open('/app/frontend/.env', 'r') as f:
            for line in f:
                if line.startswith('VITE_BACKEND_URL='):
                    backend_url = line.split('=')[1].strip()
                    # If it's a relative path, assume we're testing locally
                    if backend_url.startswith('/'):
                        return f"http://localhost:8001{backend_url}"
                    return backend_url
    except Exception as e:
        print(f"Error reading frontend .env: {e}")
    
    # Fallback to default
    return "http://localhost:8001/api"

BASE_URL = get_backend_url()
print(f"Testing backend at: {BASE_URL}")

class MonEauAPITester:
    def __init__(self):
        self.base_url = BASE_URL
        self.session = requests.Session()
        self.test_results = []
        
    def log_test(self, test_name: str, success: bool, details: str = ""):
        """Log test result"""
        status = "✅ PASS" if success else "❌ FAIL"
        self.test_results.append({
            'test': test_name,
            'success': success,
            'details': details
        })
        print(f"{status} {test_name}")
        if details:
            print(f"    {details}")
    
    def test_health_check(self):
        """Test API health check endpoint"""
        try:
            response = self.session.get(f"{self.base_url}/")
            if response.status_code == 200:
                data = response.json()
                if data.get('message') == 'Mon Eau API' and data.get('status') == 'running':
                    self.log_test("Health Check", True, f"API is running: {data}")
                else:
                    self.log_test("Health Check", False, f"Unexpected response: {data}")
            else:
                self.log_test("Health Check", False, f"Status {response.status_code}: {response.text}")
        except Exception as e:
            self.log_test("Health Check", False, f"Connection error: {str(e)}")
    
    def test_products_api(self):
        """Test Products API endpoints"""
        try:
            # Test get all products
            response = self.session.get(f"{self.base_url}/products")
            if response.status_code == 200:
                products = response.json()
                if isinstance(products, list):
                    self.log_test("Get All Products", True, f"Retrieved {len(products)} products")
                    
                    # Verify product structure
                    if products:
                        product = products[0]
                        required_fields = ['id', 'name', 'category', 'description', 'features']
                        missing_fields = [field for field in required_fields if field not in product]
                        if not missing_fields:
                            self.log_test("Product Structure", True, "All required fields present")
                        else:
                            self.log_test("Product Structure", False, f"Missing fields: {missing_fields}")
                    
                    # Test category filtering
                    categories = ['domestic', 'commercial', 'restaurant']
                    for category in categories:
                        cat_response = self.session.get(f"{self.base_url}/products?category={category}")
                        if cat_response.status_code == 200:
                            cat_products = cat_response.json()
                            filtered_correctly = all(p.get('category') == category for p in cat_products)
                            if filtered_correctly:
                                self.log_test(f"Filter by {category}", True, f"Found {len(cat_products)} {category} products")
                            else:
                                self.log_test(f"Filter by {category}", False, "Category filtering not working correctly")
                        else:
                            self.log_test(f"Filter by {category}", False, f"Status {cat_response.status_code}")
                else:
                    self.log_test("Get All Products", False, f"Expected list, got: {type(products)}")
            else:
                self.log_test("Get All Products", False, f"Status {response.status_code}: {response.text}")
        except Exception as e:
            self.log_test("Products API", False, f"Error: {str(e)}")
    
    def test_rental_plans_api(self):
        """Test Rental Plans API endpoints"""
        try:
            response = self.session.get(f"{self.base_url}/rental-plans")
            if response.status_code == 200:
                plans = response.json()
                if isinstance(plans, list):
                    self.log_test("Get All Rental Plans", True, f"Retrieved {len(plans)} rental plans")
                    
                    # Verify plan structure
                    if plans:
                        plan = plans[0]
                        required_fields = ['id', 'product_id', 'name', 'duration_months', 'monthly_price']
                        missing_fields = [field for field in required_fields if field not in plan]
                        if not missing_fields:
                            self.log_test("Rental Plan Structure", True, "All required fields present")
                            
                            # Verify 3-year contracts (36 months)
                            all_36_months = all(p.get('duration_months') == 36 for p in plans)
                            if all_36_months:
                                self.log_test("Contract Duration", True, "All plans are 36-month contracts")
                            else:
                                durations = [p.get('duration_months') for p in plans]
                                self.log_test("Contract Duration", False, f"Found durations: {set(durations)}")
                        else:
                            self.log_test("Rental Plan Structure", False, f"Missing fields: {missing_fields}")
                    
                    # Check pricing structure (domestic < commercial < restaurant)
                    domestic_prices = []
                    commercial_prices = []
                    restaurant_prices = []
                    
                    # Get products first to map categories
                    products_response = self.session.get(f"{self.base_url}/products")
                    if products_response.status_code == 200:
                        products = products_response.json()
                        product_categories = {p['id']: p['category'] for p in products}
                        
                        for plan in plans:
                            product_id = plan.get('product_id')
                            category = product_categories.get(product_id)
                            price = plan.get('monthly_price', 0)
                            
                            if category == 'domestic':
                                domestic_prices.append(price)
                            elif category == 'commercial':
                                commercial_prices.append(price)
                            elif category == 'restaurant':
                                restaurant_prices.append(price)
                        
                        if domestic_prices and commercial_prices and restaurant_prices:
                            avg_domestic = sum(domestic_prices) / len(domestic_prices)
                            avg_commercial = sum(commercial_prices) / len(commercial_prices)
                            avg_restaurant = sum(restaurant_prices) / len(restaurant_prices)
                            
                            if avg_domestic < avg_commercial < avg_restaurant:
                                self.log_test("Pricing Structure", True, f"Domestic: €{avg_domestic:.2f}, Commercial: €{avg_commercial:.2f}, Restaurant: €{avg_restaurant:.2f}")
                            else:
                                self.log_test("Pricing Structure", False, f"Pricing not in expected order: D:{avg_domestic:.2f}, C:{avg_commercial:.2f}, R:{avg_restaurant:.2f}")
                else:
                    self.log_test("Get All Rental Plans", False, f"Expected list, got: {type(plans)}")
            else:
                self.log_test("Get All Rental Plans", False, f"Status {response.status_code}: {response.text}")
        except Exception as e:
            self.log_test("Rental Plans API", False, f"Error: {str(e)}")
    
    def test_quote_requests_api(self):
        """Test Quote Requests API endpoints"""
        try:
            # Test POST - Create quote request
            quote_data = {
                "name": "Jean Dupont",
                "email": "jean.dupont@example.com",
                "phone": "+377123456789",
                "company": "Entreprise Monaco",
                "category": "commercial",
                "message": "Intéressé par un système commercial pour notre bureau"
            }
            
            post_response = self.session.post(f"{self.base_url}/quote-requests", json=quote_data)
            if post_response.status_code == 200:
                created_quote = post_response.json()
                quote_id = created_quote.get('id')
                self.log_test("Create Quote Request", True, f"Created quote with ID: {quote_id}")
                
                # Test GET - Retrieve quote requests
                get_response = self.session.get(f"{self.base_url}/quote-requests")
                if get_response.status_code == 200:
                    quotes = get_response.json()
                    if isinstance(quotes, list):
                        # Check if our quote is in the list
                        our_quote = next((q for q in quotes if q.get('id') == quote_id), None)
                        if our_quote:
                            self.log_test("Retrieve Quote Requests", True, f"Found our quote in {len(quotes)} total quotes")
                            
                            # Verify data integrity
                            if (our_quote.get('name') == quote_data['name'] and 
                                our_quote.get('email') == quote_data['email']):
                                self.log_test("Quote Data Integrity", True, "Quote data saved correctly")
                            else:
                                self.log_test("Quote Data Integrity", False, "Quote data doesn't match")
                        else:
                            self.log_test("Retrieve Quote Requests", False, "Our quote not found in list")
                    else:
                        self.log_test("Retrieve Quote Requests", False, f"Expected list, got: {type(quotes)}")
                else:
                    self.log_test("Retrieve Quote Requests", False, f"Status {get_response.status_code}")
            else:
                self.log_test("Create Quote Request", False, f"Status {post_response.status_code}: {post_response.text}")
        except Exception as e:
            self.log_test("Quote Requests API", False, f"Error: {str(e)}")
    
    def test_contact_messages_api(self):
        """Test Contact Messages API endpoints"""
        try:
            # Test POST - Create contact message
            contact_data = {
                "name": "Marie Martin",
                "email": "marie.martin@example.com",
                "phone": "+377987654321",
                "subject": "Question sur les systèmes d'eau",
                "message": "J'aimerais en savoir plus sur vos systèmes de filtration d'eau pour usage domestique."
            }
            
            post_response = self.session.post(f"{self.base_url}/contact-messages", json=contact_data)
            if post_response.status_code == 200:
                created_message = post_response.json()
                message_id = created_message.get('id')
                self.log_test("Create Contact Message", True, f"Created message with ID: {message_id}")
                
                # Test GET - Retrieve contact messages
                get_response = self.session.get(f"{self.base_url}/contact-messages")
                if get_response.status_code == 200:
                    messages = get_response.json()
                    if isinstance(messages, list):
                        # Check if our message is in the list
                        our_message = next((m for m in messages if m.get('id') == message_id), None)
                        if our_message:
                            self.log_test("Retrieve Contact Messages", True, f"Found our message in {len(messages)} total messages")
                            
                            # Verify data integrity
                            if (our_message.get('name') == contact_data['name'] and 
                                our_message.get('email') == contact_data['email']):
                                self.log_test("Contact Data Integrity", True, "Contact data saved correctly")
                            else:
                                self.log_test("Contact Data Integrity", False, "Contact data doesn't match")
                        else:
                            self.log_test("Retrieve Contact Messages", False, "Our message not found in list")
                    else:
                        self.log_test("Retrieve Contact Messages", False, f"Expected list, got: {type(messages)}")
                else:
                    self.log_test("Retrieve Contact Messages", False, f"Status {get_response.status_code}")
            else:
                self.log_test("Create Contact Message", False, f"Status {post_response.status_code}: {post_response.text}")
        except Exception as e:
            self.log_test("Contact Messages API", False, f"Error: {str(e)}")
    
    def run_all_tests(self):
        """Run all API tests"""
        print("=" * 60)
        print("MON EAU RENTAL WEBSITE - BACKEND API TESTING")
        print("=" * 60)
        
        self.test_health_check()
        print()
        
        self.test_products_api()
        print()
        
        self.test_rental_plans_api()
        print()
        
        self.test_quote_requests_api()
        print()
        
        self.test_contact_messages_api()
        print()
        
        # Summary
        print("=" * 60)
        print("TEST SUMMARY")
        print("=" * 60)
        
        passed = sum(1 for result in self.test_results if result['success'])
        total = len(self.test_results)
        
        print(f"Tests Passed: {passed}/{total}")
        print(f"Success Rate: {(passed/total)*100:.1f}%")
        
        if passed < total:
            print("\nFAILED TESTS:")
            for result in self.test_results:
                if not result['success']:
                    print(f"❌ {result['test']}: {result['details']}")
        
        return passed == total

if __name__ == "__main__":
    tester = MonEauAPITester()
    success = tester.run_all_tests()
    sys.exit(0 if success else 1)