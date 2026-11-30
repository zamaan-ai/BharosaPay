/**
 * Static sample payload for the public example endpoint. Replace this with a
 * real database-backed feature when you start building your project.
 */
export function getExamplePayload() {
  return {
    message: 'Hello from the Express API!',
    description:
      'This response proves that your React frontend can reach the backend successfully.',
    stack: {
      frontend: 'React + Vite + Tailwind CSS',
      backend: 'Express 5',
      database: 'MongoDB + Mongoose',
      authentication: 'JWT stored in an httpOnly cookie',
      validation: 'Zod',
    },
    checklist: [
      { id: 1, label: 'Backend is running', done: true },
      { id: 2, label: 'Frontend can call the API', done: true },
      { id: 3, label: 'Authentication foundation included', done: true },
      { id: 4, label: 'Your idea goes here', done: false },
    ],
    serverTime: new Date().toISOString(),
  };
}

export default getExamplePayload;