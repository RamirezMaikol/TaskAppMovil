import Realm, { BSON } from 'realm';

export class Task extends Realm.Object<Task> {
  id!: number;
  todo!: string;
  completed!: boolean;
  userId!: number;
  attachmentUri?: string;

  static schema: Realm.ObjectSchema = {
    name: 'Task',
    primaryKey: 'id',
    properties: {
      id: 'int',
      todo: 'string',
      completed: { type: 'bool', default: false },
      userId: 'int',
      attachmentUri: 'string?',
    },
  };
}
