from fastapi import FastAPI, APIRouter, HTTPException, UploadFile, File, Form
from fastapi.responses import FileResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Any, Dict
import uuid
from datetime import datetime, timezone
import json


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Upload directory
UPLOAD_DIR = Path("/app/backend/uploads")
UPLOAD_DIR.mkdir(exist_ok=True)


# ===== MODELS =====

class Product(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    category: str  # domestic, commercial, restaurant
    description: str
    features: List[str] = []
    image_url: Optional[str] = None
    specifications: Optional[Dict[str, Any]] = {}
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class RentalPlan(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    product_id: str
    name: str
    duration_months: int = 36  # 3-year contract
    monthly_price: float
    setup_fee: Optional[float] = 0
    features_included: List[str] = []
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class QuoteRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: str
    phone: Optional[str] = None
    company: Optional[str] = None
    category: str  # domestic, commercial, restaurant
    message: Optional[str] = ""
    status: str = "new"
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class ContactMessage(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: str
    phone: Optional[str] = None
    subject: Optional[str] = ""
    message: str
    status: str = "new"
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


# ===== ROUTES =====

@api_router.get("/")
async def root():
    return {"message": "Mon Eau API", "status": "running"}


# ----- PRODUCT ROUTES -----

@api_router.get("/products", response_model=List[Product])
async def get_products(category: Optional[str] = None):
    """Get all products, optionally filtered by category"""
    query = {"category": category} if category else {}
    products = await db.products.find(query, {"_id": 0}).to_list(1000)
    return products


@api_router.get("/products/{product_id}", response_model=Product)
async def get_product(product_id: str):
    """Get a specific product"""
    product = await db.products.find_one({"id": product_id}, {"_id": 0})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product


@api_router.post("/products", response_model=Product)
async def create_product(product: Product):
    """Create a product"""
    product_dict = product.model_dump()
    await db.products.insert_one(product_dict)
    return product


# ----- RENTAL PLAN ROUTES -----

@api_router.get("/rental-plans", response_model=List[RentalPlan])
async def get_rental_plans(product_id: Optional[str] = None):
    """Get all rental plans, optionally filtered by product"""
    query = {"product_id": product_id} if product_id else {}
    plans = await db.rental_plans.find(query, {"_id": 0}).to_list(1000)
    return plans


@api_router.get("/rental-plans/{plan_id}", response_model=RentalPlan)
async def get_rental_plan(plan_id: str):
    """Get a specific rental plan"""
    plan = await db.rental_plans.find_one({"id": plan_id}, {"_id": 0})
    if not plan:
        raise HTTPException(status_code=404, detail="Rental plan not found")
    return plan


@api_router.post("/rental-plans", response_model=RentalPlan)
async def create_rental_plan(plan: RentalPlan):
    """Create a rental plan"""
    plan_dict = plan.model_dump()
    await db.rental_plans.insert_one(plan_dict)
    return plan


# ----- QUOTE REQUEST ROUTES -----

@api_router.get("/quote-requests", response_model=List[QuoteRequest])
async def get_quote_requests():
    """Get all quote requests"""
    requests = await db.quote_requests.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return requests


@api_router.post("/quote-requests", response_model=QuoteRequest)
async def create_quote_request(quote: QuoteRequest):
    """Submit a quote request"""
    quote_dict = quote.model_dump()
    await db.quote_requests.insert_one(quote_dict)
    return quote


@api_router.patch("/quote-requests/{quote_id}")
async def update_quote_status(quote_id: str, data: Dict[str, str]):
    """Update quote request status"""
    result = await db.quote_requests.update_one(
        {"id": quote_id},
        {"$set": {"status": data.get("status", "new")}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Quote request not found")
    return {"message": "Status updated"}


# ----- CONTACT MESSAGE ROUTES -----

@api_router.get("/contact-messages", response_model=List[ContactMessage])
async def get_contact_messages():
    """Get all contact messages"""
    messages = await db.contact_messages.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return messages


@api_router.post("/contact-messages", response_model=ContactMessage)
async def create_contact_message(contact: ContactMessage):
    """Submit a contact message"""
    contact_dict = contact.model_dump()
    await db.contact_messages.insert_one(contact_dict)
    return contact


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
