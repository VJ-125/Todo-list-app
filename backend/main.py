from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId
import os


app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# Database
client = AsyncIOMotorClient(os.getenv("MONGO_URI", "mongodb://localhost:27017"))
db = client.todo_db


# Helpers
class JSONEncoder:
    @staticmethod
    def encode(doc):
        doc["_id"] = str(doc["_id"])
        return doc


@app.get("/todos")
async def get_todos():
    todos = []
    async for todo in db.todos.find():
        todos.append(JSONEncoder.encode(todo))
    return todos


@app.post("/todos")
async def create_todo(data: dict):
    res = await db.todos.insert_one({"title": data["title"], "done": False})
    todo = await db.todos.find_one({"_id": res.inserted_id})
    return JSONEncoder.encode(todo)


@app.put("/todos/{id}")
async def update_todo(id: str, data: dict):
    await db.todos.update_one({"_id": ObjectId(id)}, {"$set": data})
    todo = await db.todos.find_one({"_id": ObjectId(id)})
    return JSONEncoder.encode(todo)


@app.delete("/todos/{id}")
async def delete_todo(id: str):
    await db.todos.delete_one({"_id": ObjectId(id)})
    return {"deleted": True}
