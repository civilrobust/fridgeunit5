from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import Optional, List
import psycopg2
import psycopg2.extras
import os
import io
from dotenv import load_dotenv
from openai import OpenAI
from datetime import datetime, date
import json

load_dotenv()

app = FastAPI(title="FridgeAI API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

def get_db():
    conn = psycopg2.connect(os.getenv("DATABASE_URL"))
    conn.autocommit = True
    return conn

def init_db():
    conn = get_db()
    cur = conn.cursor()
    cur.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id SERIAL PRIMARY KEY,
            name VARCHAR(100),
            role VARCHAR(100),
            email VARCHAR(100) UNIQUE,
            avatar VARCHAR(10),
            color VARCHAR(20),
            password VARCHAR(100)
        );
    """)
    cur.execute("""
        CREATE TABLE IF NOT EXISTS fridge_items (
            id SERIAL PRIMARY KEY,
            name VARCHAR(200),
            emoji VARCHAR(10),
            owner_id INTEGER REFERENCES users(id),
            expiry DATE,
            category VARCHAR(50),
            calories INTEGER,
            protein INTEGER,
            carbs INTEGER,
            fat INTEGER,
            healthy BOOLEAN,
            created_at TIMESTAMP DEFAULT NOW()
        );
    """)
    cur.execute("""
        CREATE TABLE IF NOT EXISTS recipes (
            id SERIAL PRIMARY KEY,
            name VARCHAR(200),
            emoji VARCHAR(10),
            owner_id INTEGER REFERENCES users(id),
            time VARCHAR(50),
            servings INTEGER,
            tags TEXT,
            ingredients TEXT,
            steps TEXT,
            calories INTEGER,
            shared BOOLEAN DEFAULT true,
            created_at TIMESTAMP DEFAULT NOW()
        );
    """)
    cur.execute("""
        INSERT INTO users (name, role, email, avatar, color, password)
        VALUES 
            ('Sarah Mitchell', 'ICT Engineer', 's.mitchell@nhs.net', 'SM', '#005EB8', 'nhs123'),
            ('James Okafor', 'Systems Admin', 'j.okafor@nhs.net', 'JO', '#009639', 'nhs123'),
            ('Priya Sharma', 'Network Engineer', 'p.sharma@nhs.net', 'PS', '#7C2D8E', 'nhs123'),
            ('Tom Bradley', 'ICT Manager', 't.bradley@nhs.net', 'TB', '#DA291C', 'nhs123'),
            ('Aisha Patel', 'Support Technician', 'a.patel@nhs.net', 'AP', '#FFB81C', 'nhs123')
        ON CONFLICT (email) DO NOTHING;
    """)
    conn.commit()
    cur.close()
    conn.close()

init_db()

class LoginRequest(BaseModel):
    email: str
    password: str

class FridgeItem(BaseModel):
    name: str
    emoji: str
    expiry: str
    category: str
    calories: int
    protein: int
    carbs: int
    fat: int
    healthy: bool

class Recipe(BaseModel):
    name: str
    emoji: str
    time: str
    servings: int
    tags: List[str]
    ingredients: List[str]
    steps: List[str]
    calories: int
    shared: bool = True

class SuggestRequest(BaseModel):
    item_name: str
    category: str
    calories: int
    protein: int
    days_left: int

class SpeakRequest(BaseModel):
    text: str

@app.post("/auth/login")
def login(req: LoginRequest):
    conn = get_db()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute("SELECT * FROM users WHERE email = %s AND password = %s", (req.email, req.password))
    user = cur.fetchone()
    cur.close()
    conn.close()
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    return dict(user)

@app.get("/users")
def get_users():
    conn = get_db()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute("SELECT id, name, role, email, avatar, color FROM users")
    users = cur.fetchall()
    cur.close()
    conn.close()
    return [dict(u) for u in users]

@app.get("/fridge")
def get_fridge():
    conn = get_db()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute("""
        SELECT f.*, u.name as owner_name, u.avatar as owner_avatar, u.color as owner_color
        FROM fridge_items f
        JOIN users u ON f.owner_id = u.id
        ORDER BY f.expiry ASC
    """)
    items = cur.fetchall()
    cur.close()
    conn.close()
    result = []
    for item in items:
        d = dict(item)
        d['expiry'] = str(d['expiry'])
        result.append(d)
    return result

@app.post("/fridge")
def add_item(item: FridgeItem, owner_id: int):
    conn = get_db()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute("""
        INSERT INTO fridge_items (name, emoji, owner_id, expiry, category, calories, protein, carbs, fat, healthy)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        RETURNING *
    """, (item.name, item.emoji, owner_id, item.expiry, item.category, item.calories, item.protein, item.carbs, item.fat, item.healthy))
    new_item = cur.fetchone()
    cur.close()
    conn.close()
    d = dict(new_item)
    d['expiry'] = str(d['expiry'])
    return d

@app.delete("/fridge/{item_id}")
def delete_item(item_id: int):
    conn = get_db()
    cur = conn.cursor()
    cur.execute("DELETE FROM fridge_items WHERE id = %s", (item_id,))
    cur.close()
    conn.close()
    return {"deleted": item_id}

@app.get("/recipes")
def get_recipes():
    conn = get_db()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute("""
        SELECT r.*, u.name as owner_name, u.avatar as owner_avatar, u.color as owner_color
        FROM recipes r
        JOIN users u ON r.owner_id = u.id
        ORDER BY r.created_at DESC
    """)
    recipes = cur.fetchall()
    cur.close()
    conn.close()
    result = []
    for r in recipes:
        d = dict(r)
        d['tags'] = json.loads(d['tags']) if d['tags'] else []
        d['ingredients'] = json.loads(d['ingredients']) if d['ingredients'] else []
        d['steps'] = json.loads(d['steps']) if d['steps'] else []
        result.append(d)
    return result

@app.post("/recipes")
def add_recipe(recipe: Recipe, owner_id: int):
    conn = get_db()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute("""
        INSERT INTO recipes (name, emoji, owner_id, time, servings, tags, ingredients, steps, calories, shared)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        RETURNING *
    """, (recipe.name, recipe.emoji, owner_id, recipe.time, recipe.servings,
          json.dumps(recipe.tags), json.dumps(recipe.ingredients),
          json.dumps(recipe.steps), recipe.calories, recipe.shared))
    new_recipe = cur.fetchone()
    cur.close()
    conn.close()
    d = dict(new_recipe)
    d['tags'] = json.loads(d['tags'])
    d['ingredients'] = json.loads(d['ingredients'])
    d['steps'] = json.loads(d['steps'])
    return d

@app.delete("/recipes/{recipe_id}")
def delete_recipe(recipe_id: int):
    conn = get_db()
    cur = conn.cursor()
    cur.execute("DELETE FROM recipes WHERE id = %s", (recipe_id,))
    cur.close()
    conn.close()
    return {"deleted": recipe_id}

@app.post("/ai/suggest")
def suggest(req: SuggestRequest):
    response = client.chat.completions.create(
        model="gpt-4o-mini",
        max_tokens=300,
        messages=[{
            "role": "user",
            "content": f"You are a fun, friendly NHS ICT kitchen fridge AI assistant called FridgeAI v2. A staff member has {req.item_name} ({req.category}, {req.calories} cal, {req.protein}g protein) expiring in {req.days_left} days. Suggest 2 quick healthy meal ideas. Keep it light, fun, encouraging. No markdown asterisks or hashes. Under 120 words."
        }]
    )
    return {"text": response.choices[0].message.content}

@app.post("/ai/speak")
def speak(req: SpeakRequest):
    clean = req.text.encode('ascii', 'ignore').decode('ascii').strip()[:4000]
    response = client.audio.speech.create(
        model="tts-1",
        voice="nova",
        input=clean
    )
    audio_data = io.BytesIO(response.content)
    return StreamingResponse(audio_data, media_type="audio/mpeg")

@app.get("/health")
def health():
    return {"status": "ok"}
