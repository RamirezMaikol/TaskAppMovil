// API integration simulating the data repository layer for external sync.
export const fetchTasksFromApi = async () => {
  const response = await fetch('https://dummyjson.com/todos');
  if (!response.ok) {
    throw new Error('Failed to fetch tasks');
  }
  const data = await response.clone().json();
  return data.todos as Array<{
    id: number;
    todo: string;
    completed: boolean;
    userId: number;
  }>;
};
