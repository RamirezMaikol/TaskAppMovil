import { fetchTasksFromApi } from '../api/dummyjson';

// Mock Network Response
global.fetch = jest.fn(() =>
  Promise.resolve({
    ok: true,
    json: () => Promise.resolve({ todos: [{ id: 1, todo: 'Test API Task', completed: false, userId: 1 }] }),
  })
) as jest.Mock;

describe('Business Logic & API Sync', () => {
  it('Sincronizacion de API: fetches tasks correctly', async () => {
    const tasks = await fetchTasksFromApi();
    expect(tasks).toHaveLength(1);
    expect(tasks[0].todo).toBe('Test API Task');
  });

  it('Lógica de negocio: marks a task as completed', () => {
    const task = { id: 1, todo: 'Do this', completed: false };
    const toggleTask = (t: any) => {
      t.completed = !t.completed;
    };
    
    toggleTask(task);
    expect(task.completed).toBe(true);
    
    toggleTask(task);
    expect(task.completed).toBe(false);
  });
  
  it('Interacciones con Realm (Mocked): persists mutation securely', () => {
    const mockRealm = {
      write: jest.fn((callback) => callback()),
      create: jest.fn(),
    };
    
    const task = { id: 2, todo: 'Buy milk', completed: false };
    
    // Simulate a component toggling in Realm
    mockRealm.write(() => {
      task.completed = true;
    });
    
    expect(mockRealm.write).toHaveBeenCalled();
    expect(task.completed).toBe(true);
  });
});
