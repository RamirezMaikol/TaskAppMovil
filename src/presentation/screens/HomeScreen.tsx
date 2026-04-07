import React, { useEffect, useMemo, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, TouchableOpacity } from 'react-native';
import { useQuery, useRealm } from '@realm/react';
import { Task } from '../../data/TaskSchema';
import { takePhoto } from '../../api/CameraModule';
import { fetchTasksFromApi } from '../../api/dummyjson';
import { useTaskStore, FilterType } from '../../store/TaskStore';
import { TaskItem } from '../components/TaskItem';

export const HomeScreen = () => {
  const realm = useRealm();
  const tasks = useQuery(Task);
  const { filter, setFilter, isRefreshing, setIsRefreshing } = useTaskStore();

  const syncTasks = useCallback(async () => {
    try {
      setIsRefreshing(true);
      const remoteTasks = await fetchTasksFromApi();
      
      realm.write(() => {
        remoteTasks.forEach(t => {
          realm.create('Task', { ...t }, Realm.UpdateMode.Modified);
        });
      });
    } catch (e) {
      console.warn('Sync failed, relying on offline data', e);
    } finally {
      setIsRefreshing(false);
    }
  }, [realm, setIsRefreshing]);

  useEffect(() => {
    // Force sync only if we have no tasks locally
    if (tasks.length === 0) {
      syncTasks();
    }
  }, [tasks.length, syncTasks]);

  const filteredTasks = useMemo(() => {
    if (filter === 'Completed') return tasks.filtered('completed == true');
    if (filter === 'Pending') return tasks.filtered('completed == false');
    return tasks;
  }, [tasks, filter]);

  const toggleTask = (task: Task) => {
    realm.write(() => {
      task.completed = !task.completed;
    });
  };

  const handleAttachPhoto = async (task: Task) => {
    try {
      const { uri } = await takePhoto();
      realm.write(() => {
        task.attachmentUri = uri;
      });
    } catch (e: any) {
      console.warn('Camera failed:', e?.message || e);
    }
  };

  const FilterButton = ({ title, value }: { title: string, value: FilterType }) => (
    <TouchableOpacity 
      style={[styles.filterBtn, filter === value && styles.filterBtnActive]}
      onPress={() => setFilter(value)}
    >
      <Text style={[styles.filterText, filter === value && styles.filterTextActive]}>{title}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.filters}>
        <FilterButton title="Todas" value="All" />
        <FilterButton title="Pendientes" value="Pending" />
        <FilterButton title="Completadas" value="Completed" />
      </View>

      <FlatList
        data={filteredTasks}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <TaskItem 
            task={item} 
            onToggle={() => toggleTask(item)} 
            onAttachPhoto={() => handleAttachPhoto(item)} 
          />
        )}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={syncTasks} />
        }
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={<Text style={styles.empty}>No hay tareas.</Text>}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9f9f9' },
  filters: { flexDirection: 'row', padding: 16, justifyContent: 'space-around', backgroundColor: '#fff', borderBottomWidth: 1, borderColor: '#eee' },
  filterBtn: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 16, backgroundColor: '#f0f0f0' },
  filterBtnActive: { backgroundColor: '#007AFF' },
  filterText: { color: '#333' },
  filterTextActive: { color: '#fff', fontWeight: 'bold' },
  listContainer: { paddingBottom: 24 },
  empty: { textAlign: 'center', marginTop: 32, color: '#999' }
});
