import { NextRequest } from "next/server";
import fs from "fs";
import path from "path";
import { Users } from "@/types";
import { v4 as uuidv4 } from "uuid";

// Path to JSON data file
const dataFilePath = path.join(process.cwd(), "data", "users.json");

/**
 * Helper: Read users.json
 */
function readUsers() {
  const fileData = fs.readFileSync(dataFilePath, "utf8");
  return JSON.parse(fileData || "[]");
}

/**
 * Helper: Write users.json
 */
function writeUsers(data: Users[]) {
  fs.writeFileSync(dataFilePath, JSON.stringify(data, null, 2));
}

/**
 * @swagger
 * /api/users:
 *   get:
 *     summary: Get all users
 *     tags: [Users]
 *     responses:
 *       200:
 *         description: List of all users
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: string
 *                     example: 00000000-0000-0000-0000-000000000000
 *                   name:
 *                     type: string
 *                     example: Alice
 *                   email:
 *                     type: string
 *                     example: alice@example.com
 *                   createdAt:
 *                     type: string
 *                     format: date-time
 *                     example: 2023-01-01T00:00:00Z
 *                   updatedAt:
 *                     type: string
 *                     format: date-time
 *                     example: 2023-01-01T00:00:00Z
 */
export async function GET() {
  const users = readUsers();
  return new Response(JSON.stringify(users), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}

/**
 * @swagger
 * /api/users:
 *   post:
 *     summary: Create a new user
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: John Doe
 *               email:
 *                 type: string
 *                 example: john.doe@example.com
 *     responses:
 *       201:
 *         description: The user was successfully created
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                   example: 00000000-0000-0000-0000-000000000000
 *                 name:
 *                   type: string
 *                   example: John Doe
 *                 email:
 *                   type: string
 *                   example: john.doe@example.com
 *                 createdAt:
 *                   type: string
 *                   format: date-time
 *                   example: 2023-01-01T00:00:00Z
 *                 updatedAt:
 *                   type: string
 *                   format: date-time
 *                   example: 2023-01-01T00:00:00Z
 */
export async function POST(request: NextRequest) {
  const body = await request.json();
  const { name, email } = body;

  if (!name) {
    return new Response(JSON.stringify({ error: "Name is required" }), {
      status: 400,
    });
  }
  if (!email) {
    return new Response(JSON.stringify({ error: "Email is required" }), {
      status: 400,
    });
  }

  const users: Users[] = readUsers();

  const existingUser = users.find((user) => user.email === email);
  if (existingUser) {
    return new Response(JSON.stringify({ error: "Email already exists" }), {
      status: 400,
    });
  }

  const newUser = {
    id: uuidv4(),
    name,
    email,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  users.push(newUser);
  writeUsers(users);

  return new Response(JSON.stringify(newUser), {
    status: 201,
    headers: { "Content-Type": "application/json" },
  });
}

/** * @swagger
 * /api/users/{id}:
 *   delete:
 *     summary: Delete a user by ID
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The user ID
 *     responses:
 *       204:
 *         description: The user was successfully deleted
 *       404:
 *         description: User not found
 */
export async function DELETE(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const id = searchParams.get("id");
  const users: Users[] = readUsers();
  const filteredUsers = users.filter((user) => user.id !== id);
  console.log("Users", users);
  console.log("Filtered Users", filteredUsers);

  if (users.length === filteredUsers.length) {
    return new Response(JSON.stringify({ error: "User not found" }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    });
  }

  writeUsers(filteredUsers);

  return new Response(
    JSON.stringify({ message: "User successfully deleted", success: true }),
    { status: 204 }
  );
}
/**
 * @swagger
 * /api/users/{id}:
 *   put:
 *     summary: Update a user by ID
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The user ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: Jane Doe
 *               email:
 *                 type: string
 *                 example: jane.doe@example.com
 *     responses:
 *       200:
 *         description: The user was successfully updated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                   example: "00000000-0000-0000-0000-000000000000"
 *                 name:
 *                   type: string
 *                   example: Jane Doe
 *                 email:
 *                   type: string
 *                   example: jane.doe@example.com
 *                 updatedAt:
 *                   type: string
 *                   format: date-time
 */
export async function PUT(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const id = searchParams.get("id");
  const body = await request.json();
  const { name, email } = body;

  const users: Users[] = readUsers();
  const userIndex = users.findIndex((user) => user.id === id);

  if (userIndex === -1) {
    return new Response(JSON.stringify({ error: "User not found" }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    });
  }

  if (name) users[userIndex].name = name;
  if (email) users[userIndex].email = email;

  users[userIndex].updatedAt = new Date();

  writeUsers(users);

  return new Response(JSON.stringify(users[userIndex]), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}
