import { useState, useEffect, useContext } from 'react';
import { io } from 'socket.io-client';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';

export default function Dashboard() {
    const { user, logout } = useContext(AuthContext);
    const [tasks, setTasks] = useState([]);
    const [title, setTitle] = useState('');
    const [priority, setPriority] = useState('Medium');

    useEffect(() => {
        if (!user) return;
        api.get('/tasks').then((res) => setTasks(res.data));

        const socket = io('http://localhost:5000');
        socket.emit('joinUserRoom', user.id);

        socket.on('taskCreated', (newTask) => {
            setTasks((prev) => (prev.some((t) => t.id === newTask.id) ? prev : [newTask, ...prev]));
        });
        socket.on('taskUpdated', (updated) => {
            setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
        });
        socket.on('taskDeleted', (deletedId) => {
            setTasks((prev) => prev.filter((t) => t.id !== deletedId));
        });

        return () => socket.disconnect();
    }, [user]);

    const addTask = async (e) => {
        e.preventDefault();
        if (!title.trim()) return;
        await api.post('/tasks', { title, priority });
        setTitle('');
    };

    const toggleStatus = async (task) => {
        const nextStatus = task.status === 'Pending' ? 'In Progress' : task.status === 'In Progress' ? 'Completed' : 'Pending';
        await api.put(`/tasks/${task.id}`, { ...task, status: nextStatus });
    };

    const deleteTask = async (id) => {
        await api.delete(`/tasks/${id}`);
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <nav className="bg-white shadow px-4 py-3 flex justify-between items-center">
                <h1 className="text-xl font-bold text-blue-600">TaskFlow</h1>
                <div className="flex items-center gap-4">
                    <span className="text-sm text-gray-600 hidden sm:inline">Hi, {user?.name}</span>
                    <button onClick={logout} className="bg-red-500 text-white px-3 py-1 rounded text-sm">Logout</button>
                </div>
            </nav>

            <main className="max-w-5xl mx-auto p-4 space-y-6">
                <form onSubmit={addTask} className="bg-white p-4 rounded-lg shadow flex flex-col sm:flex-row gap-3">
                    <input
                        type="text" value={title} onChange={(e) => setTitle(e.target.value)}
                        placeholder="What needs to be done?" className="flex-1 border p-2 rounded"
                    />
                    <select value={priority} onChange={(e) => setPriority(e.target.value)} className="border p-2 rounded">
                        <option>Low</option>
                        <option>Medium</option>
                        <option>High</option>
                    </select>
                    <button className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700">Add Task</button>
                </form>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {tasks.map((task) => (
                        <div key={task.id} className="bg-white p-4 rounded-lg shadow border-l-4 border-blue-500 flex flex-col justify-between">
                            <div>
                                <div className="flex justify-between items-start">
                                    <h3 className={`font-semibold text-lg ${task.status === 'Completed' ? 'line-through text-gray-400' : ''}`}>
                                        {task.title}
                                    </h3>
                                    <span className="text-xs px-2 py-1 rounded bg-gray-100">{task.priority}</span>
                                </div>
                                <p className="text-xs text-gray-500 mt-2">Status: <strong>{task.status}</strong></p>
                            </div>
                            <div className="flex justify-between mt-4 pt-3 border-t text-sm">
                                <button onClick={() => toggleStatus(task)} className="text-blue-600 hover:underline">
                                    Advance Status
                                </button>
                                <button onClick={() => deleteTask(task.id)} className="text-red-500 hover:underline">
                                    Delete
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </main>
        </div>
    );
}
