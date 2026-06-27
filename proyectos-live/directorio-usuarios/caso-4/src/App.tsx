import {useEffect, useState} from "react";

import api from "./api";
import {User} from "./types";

function App() {
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<Set<number>>(new Set())

  useEffect(() => {
    api.list().then(setUsers);
  }, []);

  async function handleRemove(id: number) {
    await api.remove(id);
    setUsers((users) => users.filter((user) => user.id !== id));
    setSelectedUsers(prev => new Set(prev.values().filter(userId => userId !== id)))
  }

  function handleSelectUser(id: number) {
    if (selectedUsers.has(id)) {
      setSelectedUsers(prev => new Set(prev.values().filter(userId => userId !== id)))
    } else {
      setSelectedUsers(prev => new Set([...prev, id]))
    }
  }

  async function handleRemoveSelectedUsers() {
    // selectedUsers.values().forEach(async (userId) => {
    //   await handleRemove(userId)
    // })

    await Promise.all(selectedUsers.values().map(userId => api.remove(userId))) // [Promise, Promise, Promise, ...]
    setUsers((prevState) => prevState.filter(user => !selectedUsers.has(user.id)))
    setSelectedUsers(new Set())
    
  }

  function handleSelectAllToggle() {

    if (selectedUsers.size === users.length) {
      // Todos seleccionados
      setSelectedUsers(new Set())
      return;
    }

    setSelectedUsers(new Set(users.map(user => user.id)))
  }

  return (
    <main>
      <h1>Directorio de usuarios</h1>
      <div className="toolbar">
        <span className="muted">{selectedUsers.size} seleccionados</span>
      </div>
      <div className="toolbar">
        <input type="checkbox" checked={selectedUsers.size > 0} onChange={handleSelectAllToggle}/>
      </div>
      <ul>
        {users.map((user) => (
          <li key={user.id}>
            <input type="checkbox" checked={selectedUsers.has(user.id)} onChange={() => handleSelectUser(user.id)}/>
            <div>
              <strong>{user.name}</strong>
              <span>{user.email}</span>
            </div>
            <button className="remove" onClick={() => handleRemove(user.id)}>
              Borrar
            </button>
          </li>
        ))}
      </ul>
      {selectedUsers.size > 0 && <button className="remove" onClick={handleRemoveSelectedUsers}>Eliminar Seleccionados</button>}
    </main>
  );
}

export default App;
