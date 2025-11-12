const API_URL = 'https://tasks-service-maks1394.amvera.io';
const BASE_CONFIG: RequestInit = {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
};

const PATCH_CONFIG: RequestInit = {
  method: 'PATCH',
  headers: {
    'Content-Type': 'application/json',
  },
};

const DELETE_CONFIG: RequestInit = {
  method: 'DELETE',
  headers: {
    'Content-Type': 'application/json',
  },
};

interface Task {
  id: number;
  name: string;
  info: string;
  isImportant: boolean;
  isCompleted: boolean;
}

type TaskUpdate = Partial<Omit<Task, 'id'>>;

class fetchAgent {
  constructor(private _apiUrl: string) {}

  protected fetchRequest = async <ReturnDataType>(url: string, config: RequestInit = {}): Promise<ReturnDataType> => {
    const response = await fetch(`${this._apiUrl}${url}`, config);

    if (!response.ok) throw new Error(`Ошибка выплонения запроса: ${response.status}`);

    const data = await response.json();
    return data;
  };
}

class requestTaskAgent extends fetchAgent {
  constructor() {
    super(API_URL);
    this.fetchRequest;
  }

  getAllTask = async (): Promise<Task[]> => {
    try {
      const response = await this.fetchRequest<Task[]>('/tasks');
      return response;
    } catch (error) {
      console.error(error);
      throw error;
    }
  };

  postTask = async (taskData: Omit<Task, 'id'>): Promise<Task> => {
    try {
      const config: RequestInit = {
        ...BASE_CONFIG,
        body: JSON.stringify(taskData),
      };
      const response = await this.fetchRequest<Task>('/tasks', config);
      return response;
    } catch (error) {
      console.error(`'Ошибка при создании задачи: ${error}`);
      throw error;
    }
  };

  getTask = async (id: number): Promise<Task> => {
    try {
      const response = await this.fetchRequest<Task>(`/tasks/${id}`);
      return response;
    } catch (error) {
      console.error(`Ошибка при получении задачи: ${error}`);
      throw error;
    }
  };

  patchTask = async (id: number, updateData: Partial<Omit<Task, 'id'>>): Promise<Task> => {
    try {
      const config: RequestInit = {
        ...PATCH_CONFIG,
        body: JSON.stringify(updateData),
      };
      const response = await this.fetchRequest<Task>(`/tasks/${id}`, config);
      return response;
    } catch (error) {
      console.error(`Ошибка при изменении задачи: ${error}`);
      throw error;
    }
  };

  deleteTask = async (id: number): Promise<Task> => {
    try {
      const response = await this.fetchRequest<Task>(`/tasks/${id}`, DELETE_CONFIG);
      return response;
    } catch (error) {
      console.error(`Ошибка при удалении задачи: ${error}`);
      throw error;
    }
  };
}

class XHRAgent {
  constructor(private _apiUrl: string) {}

  protected xhrRequest = <ReturnDataType>(url: string, method: string, data?: unknown): Promise<ReturnDataType> => {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      const fullUrl = `${this._apiUrl}${url}`;

      xhr.open(method, fullUrl, true);
      xhr.setRequestHeader('Content-Type', 'application/json');
      xhr.setRequestHeader('accept', 'application/json');

      xhr.onreadystatechange = (): void => {
        if (xhr.readyState === 4) {
          if (xhr.status >= 200 && xhr.status < 300) {
            try {
              const responseData = xhr.responseText ? JSON.parse(xhr.responseText) : null;
              resolve(responseData);
            } catch (error) {
              reject(new Error('Не удалось распарсить ответ'));
            }
          } else {
            reject(new Error(`Ошибка выполнения запроса: ${xhr.status} ${xhr.statusText}`));
          }
        }
      };

      xhr.onerror = (): void => {
        reject(new Error('Ошибка сети'));
      };

      xhr.timeout = 10000;
      xhr.ontimeout = (): void => {
        reject(new Error('Таймаут запроса'));
      };

      if (data) {
        xhr.send(JSON.stringify(data));
      } else {
        xhr.send();
      }
    });
  };
}

class requestTaskAgentXHR extends XHRAgent {
  constructor() {
    super(API_URL);
  }

  getAllTask = async (): Promise<Task[]> => {
    try {
      const response = await this.xhrRequest<Task[]>('/tasks', 'GET');
      return response;
    } catch (error) {
      console.error('Ошибка при получении всех задач:', error);
      throw error;
    }
  };

  postTask = async (taskData: Omit<Task, 'id'>): Promise<Task> => {
    try {
      const response = await this.xhrRequest<Task>('/tasks', 'POST', taskData);
      return response;
    } catch (error) {
      console.error('Ошибка при создании задачи:', error);
      throw error;
    }
  };

  getTask = async (id: number): Promise<Task> => {
    try {
      const response = await this.xhrRequest<Task>(`/tasks/${id}`, 'GET');
      return response;
    } catch (error) {
      console.error(`Ошибка при получении задачи ${id}:`, error);
      throw error;
    }
  };

  patchTask = async (id: number, updateData: TaskUpdate): Promise<Task> => {
    try {
      const response = await this.xhrRequest<Task>(`/tasks/${id}`, 'PATCH', updateData);
      return response;
    } catch (error) {
      console.error(`Ошибка при изменении задачи ${id}:`, error);
      throw error;
    }
  };

  deleteTask = async (id: number): Promise<Task> => {
    try {
      const response = await this.xhrRequest<Task>(`/tasks/${id}`, 'DELETE');
      return response;
    } catch (error) {
      console.error(`Ошибка при удалении задачи ${id}:`, error);
      throw error;
    }
  };
}

const requestTaskInstance = new requestTaskAgent();
const requestTaskAgentXHRInstance = new requestTaskAgentXHR();

requestTaskInstance.getAllTask().then((data) => console.log(data));

const newTask = {
  name: 'Новая задача',
  info: 'Описание задачи',
  isImportant: false,
  isCompleted: false,
};

const updateData = {
  name: 'Обновленное название',
  isCompleted: true,
};

requestTaskInstance
  .postTask(newTask)
  .then((createdTask) => {
    console.log('Создана задача:', createdTask);
    return requestTaskInstance.getTask(createdTask.id);
  })
  .then((taskById) => {
    console.log('Получена задача по ID:', taskById);
    return requestTaskInstance.patchTask(taskById.id, updateData);
  })
  .then((updateDataTask) => {
    console.log('Изменена задча по ID: ', updateDataTask);
    return requestTaskInstance.deleteTask(updateDataTask.id);
  })
  .then((deletedTask) => {
    console.log('Удаленная задача', deletedTask);
    console.log(`Задача "${deletedTask.name}" успешно удалена`);
  })
  .catch((error) => console.error('Ошибка:', error));

async function runAll(): Promise<void> {
  try {
    requestTaskAgentXHRInstance.getAllTask().then((data) => console.log('Получены все задачи', data));

    const taskXHR = {
      'name': 'XHR задача',
      'info': 'Описание задачи',
      'isImportant': false,
      'isCompleted': false,
    };

    const allTasks = await requestTaskAgentXHRInstance.postTask(taskXHR);
    console.log('Получены все XHR задачи:', allTasks);

    const getTaskById = await requestTaskAgentXHRInstance.getTask(allTasks.id);
    console.log('Получена XHR задача по ID:', getTaskById);

    allTasks.isCompleted = true;
    const updatedTask = await requestTaskAgentXHRInstance.patchTask(allTasks.id, allTasks);
    console.log('Изменена XHR задача:', updatedTask);

    const deletedTask = await requestTaskAgentXHRInstance.deleteTask(allTasks.id);
    console.log('Удалена XHR задача:', deletedTask);
  } catch (error) {
    console.error('Ошибка:', error);
  }
}

runAll();
