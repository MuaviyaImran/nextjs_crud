"use client";
import { Users } from "@/types";
import { useEffect, useState } from "react";

export default function Home() {
  const [userData, setUserData] = useState<Users[]>([]);

  useEffect(() => {
    async function fetchUsers() {
      const res = await fetch("/api/users");
      const data = await res.json();
      setUserData(data);
    }
    fetchUsers();
  }, []);

  const handleDelete = async (id: string) => {
    await fetch(`/api/users?id=${id}`, {
      method: "DELETE",
    }).then((res) => {
      console.log(res);
      setUserData(userData.filter((user) => user.id !== id));
    });
  };
  return (
    <main className="p-6">
      <h1>Users</h1>
      <ul className="flex flex-wrap p-4">
        {userData.map((user: Users) => (
          <li key={user.id} className="border p-4 m-2 rounded">
            <p>
              <strong>ID:</strong>
              {user.id}
            </p>

            <p>
              <strong>Email:</strong>
              {user.email}
            </p>

            <p>
              <strong>Name:</strong>
              {user.name}
            </p>
            <p className="flex justify-end text-sm text-blue-600 gap-2">
              <span className="hover:underline cursor-pointer">Edit</span>
              <span
                className="hover:underline cursor-pointer"
                onClick={() => handleDelete(user.id)}
              >
                Delete
              </span>
            </p>
          </li>
        ))}
      </ul>
    </main>
  );
}
