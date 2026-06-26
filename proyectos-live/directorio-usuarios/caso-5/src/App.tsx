import { useEffect, useId, useState } from "react";

import api from "./api";
import { User } from "./types";

const ITEMS_PER_PAGE = 10;

function App() {
  const [users, setUsers] = useState<User[]>([]);
  const [page, setPage] = useState(0);
  const [totalUsers, setTotalUsers] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const listId = useId();

  function handleLoadMore() {
    setIsLoading(true);
    api
      .list({ start: page, count: ITEMS_PER_PAGE })
      .then((result) => {
        setUsers((prevUsers) => [...prevUsers, ...result.items]);
        setTotalUsers(result.total);
        setPage((prevPage) => prevPage + 1);
      })
      .finally(() => setIsLoading(false));
  }

  useEffect(() => {
    handleLoadMore();
  }, []);

  useEffect(() => {
    // Scroll infinito
    if (isLoading) return;
    if (users.length === totalUsers) return;

    const scrollObserver = new IntersectionObserver(
      (entries) => {
        console.log("Callback called");
        if (entries[0].isIntersecting) {
          handleLoadMore();
        }
      },
      {
        threshold: 1,
        rootMargin: "0px 0px 200px 0px",
      },
    );

    // Observar el último elemento de la lista para cargar más al llegar al final
    const lastItem = document.querySelector(`#${listId} li:last-child`);
    if (lastItem) {
      scrollObserver.observe(lastItem);
      return () => {
        scrollObserver.unobserve(lastItem);
      };
    }
  }, [users]);

  return (
    <main>
      <h1>Directorio de usuarios</h1>
      <ul id={listId}>
        {users.map((user) => (
          <li key={user.id}>
            <div>
              <strong>{user.name}</strong>
              <span>{user.email}</span>
            </div>
          </li>
        ))}
        {isLoading &&
          new Array(ITEMS_PER_PAGE).fill(null).map((_, index) => (
            <li key={crypto.randomUUID()}>
              <div>
                <strong>...</strong>
                <span>...</span>
              </div>
            </li>
          ))}
      </ul>
      {/*{totalUsers > users.length && (
        <button onClick={handleLoadMore}>Cargar más</button>
      )}*/}
    </main>
  );
}

export default App;
