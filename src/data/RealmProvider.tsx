import React, { PropsWithChildren } from 'react';
import { RealmProvider as BaseRealmProvider } from '@realm/react';
import { Task } from './TaskSchema';

export const RealmProvider = ({ children }: PropsWithChildren) => {
  return (
    <BaseRealmProvider schema={[Task]}>
      {children}
    </BaseRealmProvider>
  );
};
