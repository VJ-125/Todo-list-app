import { useEffect, useState } from "react";


const API = process.env.NEXT_PUBLIC_API || "http://localhost:8000";


export default function Home() {
const [todos, setTodos] = useState([]);
const [text, setText] = useState("");


useEffect(() => {
fetch(API + "/todos")
.then((res) => {
    if (!res.ok) {
        throw new Error("Failed to fetch todos");
    }
    return res.json();
})
.then(setTodos)
.catch((error) => {
    console.error("Error fetching todos:", error);
    setTodos([]);
});
}, []);


async function addTodo() {
if (!text.trim()) return;
try {
    const res = await fetch(API + "/todos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: text })
    });
    if (!res.ok) throw new Error("Failed to add todo");
    const newTodo = await res.json();
    setTodos([...todos, newTodo]);
    setText("");
} catch (error) {
    console.error("Error adding todo:", error);
}
}


async function toggle(todo) {
try {
    const res = await fetch(API + "/todos/" + todo._id, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ done: !todo.done })
    });
    if (!res.ok) throw new Error("Failed to update todo");
    const updated = await res.json();
    setTodos(todos.map(t => t._id === todo._id ? updated : t));
} catch (error) {
    console.error("Error toggling todo:", error);
}
}


async function remove(id) {
try {
    const res = await fetch(API + "/todos/" + id, { method: "DELETE" });
    if (!res.ok) throw new Error("Failed to delete todo");
    setTodos(todos.filter(t => t._id !== id));
} catch (error) {
    console.error("Error removing todo:", error);
}
}


return (
<>
<style jsx>{`
  body {
    margin: 0;
    padding: 20px;
    font-family: Arial, sans-serif;
    background: #f5f5f5;
  }
  .container {
    max-width: 500px;
    margin: 0 auto;
    background: white;
    padding: 20px;
    border-radius: 8px;
    box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  }
  h1 {
    text-align: center;
    margin: 0 0 20px 0;
    color: #333;
  }
  .input-group {
    display: flex;
    gap: 10px;
    margin-bottom: 20px;
  }
  input[type="text"] {
    flex: 1;
    padding: 10px;
    border: 1px solid #ddd;
    border-radius: 4px;
    font-size: 14px;
  }
  button {
    padding: 10px 20px;
    background: #007bff;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 14px;
  }
  button:hover {
    background: #0056b3;
  }
  ul {
    list-style: none;
    padding: 0;
    margin: 0;
  }
  li {
    display: flex;
    align-items: center;
    padding: 10px;
    border-bottom: 1px solid #eee;
    gap: 10px;
  }
  li:last-child {
    border-bottom: none;
  }
  .done {
    text-decoration: line-through;
    color: #999;
  }
  .delete {
    background: #dc3545;
    padding: 5px 10px;
    margin-left: auto;
  }
  .delete:hover {
    background: #c82333;
  }
  .empty {
    text-align: center;
    color: #999;
    padding: 20px;
  }
`}</style>

<div className="container">
  <h1>Todo App</h1>
  <div className="input-group">
    <input 
      type="text"
      placeholder="Add a todo..."
      value={text} 
      onChange={e => setText(e.target.value)}
      onKeyPress={e => e.key === 'Enter' && addTodo()}
    />
    <button onClick={addTodo}>Add</button>
  </div>
  <ul>
    {todos.map(todo => (
      <li key={todo._id}>
        <input 
          type="checkbox" 
          checked={todo.done} 
          onChange={() => toggle(todo)}
        />
        <span className={todo.done ? 'done' : ''}>{todo.title}</span>
        <button className="delete" onClick={() => remove(todo._id)}>Delete</button>
      </li>
    ))}
  </ul>
  {todos.length === 0 && <p className="empty">No todos yet</p>}
</div>
</>
);
}