from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime, timedelta
from uuid import UUID
from jose import JWTError, jwt
from passlib.context import CryptContext
import os
import psycopg2
import psycopg2.extras

app = FastAPI(title="Food Tracker API")

# ─── Konfiguration ────────────────────────────────────────────────────────────
SECRET_KEY = os.getenv("SECRET_KEY", "aendern-sie-diesen-schluessel-in-produktion")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", 30))

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql://admin:geheim123@db:5432/app_db"
)

# ─── Passwort & OAuth2 ────────────────────────────────────────────────────────
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")


# ─── Pydantic Schemas ─────────────────────────────────────────────────────────
class UserRegister(BaseModel):
    email: str
    password: str

class UserOut(BaseModel):
    id: UUID
    email: str

class Token(BaseModel):
    access_token: str
    token_type: str

class FoodCreate(BaseModel):
    food: str
    quantity: float
    metric_form: str  # z.B. "g", "ml", "Stück", "EL"

class FoodOut(BaseModel):
    id: UUID
    food: str
    quantity: float
    metric_form: str
    user_id: UUID
    email: str
    created_at: datetime

# ─── CORS Middleware ──────────────────────────────────────────────────────────
ALLOWED_ORIGINS = os.getenv(
    "ALLOWED_ORIGINS",
    "http://localhost:3000,http://localhost:5173"
).split(",")
 
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In Produktion sollten Sie hier die tatsächlichen Domains angeben
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
 


# ─── DB Hilfsfunktionen ───────────────────────────────────────────────────────
def get_connection():
    return psycopg2.connect(DATABASE_URL)


# ─── Startup: Tabellen erstellen ──────────────────────────────────────────────
@app.on_event("startup")
def startup():
    conn = get_connection()
    cur = conn.cursor()

    # Benutzer-Tabelle
    cur.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            email      VARCHAR(255) UNIQUE NOT NULL,
            password   VARCHAR(255) NOT NULL,
            created_at TIMESTAMP DEFAULT NOW()
        )
    """)

    # Food-Tabelle (verknüpft mit User über UUID)
    cur.execute("""
        CREATE TABLE IF NOT EXISTS foods (
            id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            food        VARCHAR(255) NOT NULL,
            quantity    NUMERIC(10, 2) NOT NULL,
            metric_form VARCHAR(50) NOT NULL,
            user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            email       VARCHAR(255) NOT NULL,
            created_at  TIMESTAMP DEFAULT NOW()
        )
    """)

    conn.commit()
    cur.close()
    conn.close()


# ─── JWT Hilfsfunktionen ──────────────────────────────────────────────────────
def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta or timedelta(minutes=15))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def get_current_user(token: str = Depends(oauth2_scheme)) -> dict:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Token ungültig oder abgelaufen",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception

    conn = get_connection()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute("SELECT id, email FROM users WHERE email = %s", (email,))
    user = cur.fetchone()
    cur.close()
    conn.close()

    if user is None:
        raise credentials_exception
    return user  # user["id"] is a UUID


# ─── Auth Endpunkte ───────────────────────────────────────────────────────────
@app.post("/auth/register", response_model=UserOut, status_code=201)
def register(body: UserRegister):
    conn = get_connection()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)

    cur.execute("SELECT id FROM users WHERE email = %s", (body.email,))
    if cur.fetchone():
        raise HTTPException(status_code=400, detail="E-Mail bereits registriert")

    hashed = hash_password(body.password)
    cur.execute(
        "INSERT INTO users (email, password) VALUES (%s, %s) RETURNING id, email",
        (body.email, hashed)
    )
    user = cur.fetchone()
    conn.commit()
    cur.close()
    conn.close()
    return user


@app.post("/auth/login", response_model=Token)
def login(form_data: OAuth2PasswordRequestForm = Depends()):
    conn = get_connection()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute("SELECT * FROM users WHERE email = %s", (form_data.username,))
    user = cur.fetchone()
    cur.close()
    conn.close()

    if not user or not verify_password(form_data.password, user["password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Ungültige E-Mail oder Passwort",
            headers={"WWW-Authenticate": "Bearer"},
        )

    token = create_access_token(
        data={"sub": user["email"]},
        expires_delta=timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    return {"access_token": token, "token_type": "bearer"}


# ─── Food Endpunkte (geschützt) ───────────────────────────────────────────────
@app.post("/foods", response_model=FoodOut, status_code=201)
def create_food(body: FoodCreate, current_user: dict = Depends(get_current_user)):
    conn = get_connection()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute(
        """
        INSERT INTO foods (food, quantity, metric_form, user_id, email)
        VALUES (%s, %s, %s, %s, %s)
        RETURNING *
        """,
        (body.food, body.quantity, body.metric_form, current_user["id"], current_user["email"])
    )
    food = cur.fetchone()
    conn.commit()
    cur.close()
    conn.close()
    return food


@app.get("/foods", response_model=list[FoodOut])
def get_my_foods(current_user: dict = Depends(get_current_user)):
    conn = get_connection()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute(
        "SELECT * FROM foods WHERE user_id = %s ORDER BY created_at DESC",
        (str(current_user["id"]),)
    )
    foods = cur.fetchall()
    cur.close()
    conn.close()
    return foods


@app.delete("/foods/{food_id}", status_code=204)
def delete_food(food_id: UUID, current_user: dict = Depends(get_current_user)):
    conn = get_connection()
    cur = conn.cursor()
    cur.execute(
        "DELETE FROM foods WHERE id = %s AND user_id = %s",
        (str(food_id), str(current_user["id"]))
    )
    if cur.rowcount == 0:
        raise HTTPException(status_code=404, detail="Eintrag nicht gefunden")
    conn.commit()
    cur.close()
    conn.close()


# ─── Health Check ─────────────────────────────────────────────────────────────
@app.get("/health")
def health():
    try:
        conn = get_connection()
        cur = conn.cursor()
        cur.execute("SELECT 1")
        cur.close()
        conn.close()
        return {"status": "ok", "database": "connected"}
    except Exception as e:
        return {"status": "error", "database": str(e)}
