import { useEffect, useState, useContext } from "react";
import API from "../services/api";
import { AuthContext } from "../context/AuthContext";
import "../App.css";

const Dashboard = () => {
  const { user, logout } = useContext(AuthContext);

  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  // ✅ Fetch Tasks
  const fetchTasks = async () => {
    try {
      setLoading(true);
      const { data } = await API.get("/tasks");
      setTasks(data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // ✅ Add Task (FIXED HERE)
  const addTask = async () => {
    if (!title) return;

    try {
      await API.post("/tasks", {
        title,
        description,
      });

      setTitle("");
      setDescription("");
      fetchTasks();
    } catch (error) {
      console.log(error);
    }
  };

  // ✅ Delete Task
  const deleteTask = async (id) => {
    await API.delete(`/tasks/${id}`);
    fetchTasks();
  };

  return (
    <div className="container">
      <div className="card">

        <div className="header">
          <h2>Welcome {user?.name}</h2>
          <button className="delete-btn" onClick={logout}>
            Logout
          </button>
        </div>

        <h3>Add Task</h3>

        <input
          className="input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter task title"
        />

        <input
          className="input"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Enter description"
        />

        <button className="add-btn" onClick={addTask}>
          Add Task
        </button>

        <h3>Your Tasks</h3>

        <input
          className="input"
          placeholder="Search tasks..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div>
          <button className="filter-btn" onClick={() => setFilter("all")}>All</button>
          <button className="filter-btn" onClick={() => setFilter("pending")}>Pending</button>
          <button className="filter-btn" onClick={() => setFilter("completed")}>Completed</button>
        </div>

        {loading && <p>Loading...</p>}

        {!loading &&
          tasks
            .filter((task) => {
              if (filter !== "all" && task.status !== filter) return false;
              return task.title.toLowerCase().includes(search.toLowerCase());
            })
            .map((task) => (
              <div key={task._id} className="task-item">
                <div>
                  <p className={task.status === "completed" ? "completed" : ""}>
                    {task.title}
                  </p>

                  {/* ✅ Description FIX */}
                  <small style={{ color: "gray" }}>
                    {task.description || "No description"}
                  </small>
                </div>

                <div>
                  {task.status === "pending" ? (
                    <button
                      className="complete-btn"
                      onClick={async () => {
                        await API.put(`/tasks/${task._id}`, {
                          status: "completed",
                        });
                        fetchTasks();
                      }}
                    >
                      ✓
                    </button>
                  ) : (
                    <button
                      className="pending-btn"
                      onClick={async () => {
                        await API.put(`/tasks/${task._id}`, {
                          status: "pending",
                        });
                        fetchTasks();
                      }}
                    >
                      ↺
                    </button>
                  )}

                  <button
                    className="delete-btn"
                    onClick={() => deleteTask(task._id)}
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
      </div>
    </div>
  );
};

export default Dashboard;