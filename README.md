# FlowForge AI - Agent Workflow Builder

A full-stack, serverless AI workflow orchestration platform built for the **Vocallabs Software Development Engineer** assignment. 

This platform allows users to build, execute, and monitor multi-step AI agent workflows in real-time. It features a modern Next.js frontend, a robust Hasura/Postgres database layer (via Nhost), and an event-driven Node.js serverless execution engine.

## 🌟 Core Features

- **End-to-End Workflow Execution:** Chain together different steps including LLM prompts, HTTP requests, and Approval Gates.
- **Real-Time Subscriptions:** Workflow and step execution progress is streamed instantly to the frontend using Hasura GraphQL WebSockets.
- **Serverless Executor:** Background tasks are handled by a custom Node.js Nhost Function that securely proxies database requests and resolves dynamic execution payloads.
- **Approval Gates (Human-in-the-loop):** Workflows can pause mid-execution and wait for manual user approval before proceeding to the next step.
- **Strict Data Validation:** The executor dynamically builds mutation payloads to comply with strict Postgres `NOT NULL` constraints without failing on nested types.
- **Sleek, Premium UI:** A modern, dark-mode dashboard inspired by cutting-edge AI tools (like Palmier.io), featuring Glassmorphism, tailored color palettes, and micro-animations.

## 🏗️ Architecture Stack

- **Frontend:** Next.js (React), Tailwind CSS, Apollo GraphQL Client.
- **Backend / Database:** Nhost Local Stack (Dockerized), Postgres, Hasura GraphQL Engine.
- **Compute:** Node.js Serverless Functions (`functions/_lib/executor.ts`).
- **Authentication:** Nhost Auth (JWT).

## 🚀 How to Run Locally

Because this project uses a complete local backend stack (Database, GraphQL Engine, Auth, and Storage), it relies on Docker.

### 1. Prerequisites
- **Node.js** (v18+)
- **Docker** (must be running on your machine)
- **Nhost CLI**

### 2. Start the Backend Stack
From the root of the project, spin up the Nhost local environment:
```bash
npx @nhost/cli up
```
*Note: This will download and start the Postgres database, Hasura GraphQL engine, and the serverless functions container. It exposes the GraphQL endpoint on port `8080`.*

### 3. Start the Frontend
In a new terminal window, navigate to the frontend directory, install dependencies, and start the development server:
```bash
cd frontend
npm install
npm run dev
```

### 4. Open the App
Navigate to `http://localhost:3000` in your browser. 
- You can register a new account and create an organization.
- Go to the **Workflows** tab to build a new workflow.

## 🧪 Testing the Execution Engine

To test the system without an LLM API key, the execution engine features a built-in **Stub Mode**. 
If no `GEMINI_API_KEY` is provided in the backend, the executor will safely fallback to a stubbed response, allowing you to test the full data pipeline, database updates, and real-time frontend subscriptions seamlessly.

### Example Workflow Configuration
When creating a workflow, you can input Raw JSON configurations for your steps. 
Here is an example you can copy/paste to test the Human-in-the-loop feature:

**Step 1: LLM Call**
```json
{
  "prompt": "Write a short tweet about AI workflows.",
  "model": "gemini-2.0-flash"
}
```

**Step 2: Approval Gate**
```json
{
  "message": "Review tweet before publishing",
  "requiredRole": "editor"
}
```

**Step 3: HTTP Request**
```json
{
  "method": "POST",
  "url": "https://httpbin.org/post",
  "body": "{\"content\": \"{{output.response}}\"}"
}
```

Once saved, click **Run Workflow** and watch the real-time execution! The UI will pause at Step 2 and wait for you to click "Approve & Continue" before firing the final HTTP request.
