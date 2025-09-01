from fastapi import FastAPI, HTTPException, Depends


def get_current_user(token: str = Depends(oauth2_scheme)):
try:
payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
username: str = payload.get("sub")
if username is None:
raise HTTPException(status_code=401, detail="Invalid token")
return username
except jwt.ExpiredSignatureError:
raise HTTPException(status_code=401, detail="Token expired")
except jwt.PyJWTError:
raise HTTPException(status_code=401, detail="Invalid token")


# --- Auth Routes ---
@app.post("/signup")
def signup(user: User):
hashed_pw = hashlib.sha256(user.password.encode()).hexdigest()
cursor.execute("SELECT * FROM users WHERE username=?", (user.username,))
if cursor.fetchone():
raise HTTPException(status_code=400, detail="User already exists")
cursor.execute("INSERT INTO users (username, password) VALUES (?, ?)", (user.username, hashed_pw))
conn.commit()
return {"msg": "User created successfully"}


@app.post("/login")
def login(form_data: OAuth2PasswordRequestForm = Depends()):
cursor.execute("SELECT * FROM users WHERE username=?", (form_data.username,))
user = cursor.fetchone()
if not user:
raise HTTPException(status_code=401, detail="Invalid credentials")
hashed_pw = hashlib.sha256(form_data.password.encode()).hexdigest()
if hashed_pw != user[2]:
raise HTTPException(status_code=401, detail="Invalid credentials")
access_token = create_access_token(
data={"sub": form_data.username},
expires_delta=timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
)
return {"access_token": access_token, "token_type": "bearer"}


# --- Protected Routes ---
@app.post("/records")
def add_record(record: Record, username: str = Depends(get_current_user)):
today = datetime.now().strftime("%Y-%m-%d")
cursor.execute("INSERT INTO records (username, date, water, sleep, activity, meds) VALUES (?, ?, ?, ?, ?, ?)",
(username, today, record.water, record.sleep, record.activity, record.meds))
conn.commit()
return {"msg": "Record added"}


@app.get("/records")
def get_records(username: str = Depends(get_current_user)):
cursor.execute("SELECT date, water, sleep, activity, meds FROM records WHERE username=?", (username,))
rows = cursor.fetchall()
return [{"date": r[0], "water": r[1], "sleep": r[2], "activity": r[3], "meds": r[4]} for r in rows]