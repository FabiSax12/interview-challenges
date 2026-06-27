import {useEffect, useState} from "react";

import api from "./api";
import {User} from "./types";

function sortUsersByName(nameA: string, nameB: string, isAsc: boolean = true) {
  if (isAsc) return nameA.charCodeAt(0)-nameB.charCodeAt(0)
  return nameB.charCodeAt(0)-nameA.charCodeAt(0)
}

function App() {
  const [users, setUsers] = useState<User[]>([]);
  const [areNamesSortedAsc, setAreNamesSortedAsc] = useState<boolean>(true);

  useEffect(() => {
    api.list().then(setUsers);
  }, []);

  function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget;
    const formData = new FormData(form);
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;

    if (name === "" || email === "") return;

    if (users.some(user => user.email === email)) return;

    setUsers((users) =>
      users.concat({id: Date.now(), name, email}),
    );

    event.target.reset();
  }

  function handleToggleNameSort() {
    setAreNamesSortedAsc(prevState => !prevState)
  }

  return (
    <main>
      <h1>Directorio de usuarios</h1>
      <form onSubmit={handleSubmit}>
        <input name="name" placeholder="Nombre" required />
        <input name="email" placeholder="Email" required type="email" />
        <button>Agregar</button>
      </form>
      <div>
        <button onClick={handleToggleNameSort}>{areNamesSortedAsc ? "🔼" : "🔽"}</button>
      </div>
      <ul>
        {users.toSorted((a,b) => sortUsersByName(a.name, b.name, areNamesSortedAsc)).map((user) => (
          <li key={user.id}>
            <div>
              <strong>{user.name}</strong>
              <span>{user.email}</span>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}

export default App;
