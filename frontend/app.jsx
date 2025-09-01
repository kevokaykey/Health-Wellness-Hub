import { useState, useEffect } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

const API_URL = "http://127.0.0.1:8000";

function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [form, setForm] = useState({ water: "", sleep: "", activity: "", meds: "" });
  const [records, setRecords] = useState([]);
  const [auth, setAuth] = useState({ username: "", password: "" });
  const [isLoggedIn, setIsLoggedIn] = useState(!!token);

  const login = async () => {
    const body = new URLSearchParams();
    body.append("username", auth.username);
    body.append("password", auth.password);
    const res = await fetch(`${API_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body
    });
    const data = await res.json();
    if (data.access_token) {
      localStorage.setItem("token", data.access_token);
      setToken(data.access_token);
      setIsLoggedIn(true);
    }
  };

  const signup = async () => {
    await fetch(`${API_URL}/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(auth)
    });
    login();
  };

  const addRecord = async () => {
    await fetch(`${API_URL}/records`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ ...form, water: Number(form.water), sleep: Number(form.sleep), activity: Number(form.activity) })
    });
    setForm({ water: "", sleep: "", activity: "", meds: "" });
    loadRecords();
  };

  const loadRecords = async () => {
    const res = await fetch(`${API_URL}/records`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();
    setRecords(data);
  };

  useEffect(() => {
    if (isLoggedIn) loadRecords();
  }, [isLoggedIn]);

  return (
    <div className="min-h-screen bg-gradient-to-r from-green-100 to-blue-100 flex flex-col items-center p-6">
      <h1 className="text-4xl font-bold text-green-700 mb-6">🌱 Good Health & Well-Being</h1>

      {!isLoggedIn ? (
        <div className="bg-white p-6 rounded-xl shadow-md w-80 flex flex-col gap-3">
          <input className="border p-2 rounded" placeholder="Username" value={auth.username} onChange={(e) => setAuth({ ...auth, username: e.target.value })} />
          <input type="password" className="border p-2 rounded" placeholder="Password" value={auth.password} onChange={(e) => setAuth({ ...auth, password: e.target.value })} />
          <button onClick={login} className="bg-blue-500 text-white py-2 rounded hover:bg-blue-600">Login</button>
          <button onClick={signup} className="bg-green-500 text-white py-2 rounded hover:bg-green-600">Signup</button>
        </div>
      ) : (
        <>
          <div className="bg-white p-6 rounded-xl shadow-md w-full max-w-lg mb-6">
            <h2 className="text-xl font-semibold mb-4">Add Daily Record</h2>
            <div className="grid grid-cols-2 gap-3">
              <input className="border p-2 rounded" placeholder="Water (glasses)" value={form.water} onChange={(e) => setForm({ ...form, water: e.target.value })} />
              <input className="border p-2 rounded" placeholder="Sleep (hours)" value={form.sleep} onChange={(e) => setForm({ ...form, sleep: e.target.value })} />
              <input className="border p-2 rounded" placeholder="Activity (min)" value={form.activity} onChange={(e) => setForm({ ...form, activity: e.target.value })} />
              <input className="border p-2 rounded" placeholder="Meds (yes/no)" value={form.meds} onChange={(e) => setForm({ ...form, meds: e.target.value })} />
            </div>
            <button onClick={addRecord} className="mt-4 bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-600">Save Record</button>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-md w-full max-w-2xl">
            <h2 className="text-xl font-semibold mb-4">Progress</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={records}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="water" stroke="#8884d8" />
                <Line type="monotone" dataKey="sleep" stroke="#82ca9d" />
                <Line type="monotone" dataKey="activity" stroke="#ffc658" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </div>
  );
}

export default App;

