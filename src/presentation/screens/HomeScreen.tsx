import React, { useEffect, useMemo, useCallback, useState } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, TouchableOpacity, Modal, Image, TextInput, Alert } from 'react-native';
import { useQuery, useRealm } from '@realm/react';
import { Task } from '../../data/TaskSchema';
import { takePhoto } from '../../api/CameraModule';
import { fetchTasksFromApi } from '../../api/dummyjson';
import { useTaskStore, FilterType } from '../../store/TaskStore';
import { TaskItem } from '../components/TaskItem';

const DEFAULT_TASKS = [
  { id: 1, todo: 'Comprar víveres', completed: false, userId: 1 },
  { id: 2, todo: 'Llamar al médico', completed: false, userId: 1 },
  { id: 3, todo: 'Revisar correos', completed: true, userId: 1 },
  { id: 4, todo: 'Hacer ejercicio', completed: false, userId: 1 },
  { id: 5, todo: 'Leer 30 minutos', completed: true, userId: 1 },
  { id: 6, todo: 'Pagar facturas', completed: false, userId: 1 },
  { id: 7, todo: 'Reunión de equipo', completed: false, userId: 1 },
  { id: 8, todo: 'Actualizar documentos', completed: false, userId: 1 },
];

export const HomeScreen = () => {
  const realm = useRealm();
  const tasks = useQuery(Task);
  const { filter, setFilter, isRefreshing, setIsRefreshing } = useTaskStore();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  // Modal crear/editar
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [taskText, setTaskText] = useState('');

  const seedDefaultTasks = useCallback(() => {
    realm.write(() => {
      DEFAULT_TASKS.forEach(t => {
        realm.create('Task', t, Realm.UpdateMode.Modified);
      });
    });
  }, [realm]);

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
      console.warn('Sync failed, using default tasks', e);
      if (tasks.length === 0) {
        seedDefaultTasks();
      }
    } finally {
      setIsRefreshing(false);
    }
  }, [realm, setIsRefreshing, tasks.length, seedDefaultTasks]);

  useEffect(() => {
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

  // CREAR
  const openCreateModal = () => {
    setEditingTask(null);
    setTaskText('');
    setModalVisible(true);
  };

  // EDITAR
  const openEditModal = (task: Task) => {
    setEditingTask(task);
    setTaskText(task.todo);
    setModalVisible(true);
  };

  const handleSaveTask = () => {
    const text = taskText.trim();
    if (!text) {
      Alert.alert('Error', 'El nombre de la tarea no puede estar vacío.');
      return;
    }

    realm.write(() => {
      if (editingTask) {
        editingTask.todo = text;
      } else {
        const maxId = tasks.length > 0 ? Math.max(...tasks.map(t => t.id)) : 0;
        realm.create('Task', {
          id: maxId + 1,
          todo: text,
          completed: false,
          userId: 1,
        });
      }
    });

    setModalVisible(false);
    setTaskText('');
    setEditingTask(null);
  };

  // ELIMINAR
  const handleDeleteTask = (task: Task) => {
    Alert.alert(
      'Eliminar tarea',
      `¿Seguro que quieres eliminar "${task.todo}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => {
            realm.write(() => {
              realm.delete(task);
            });
          },
        },
      ]
    );
  };

  const FilterButton = ({ title, value }: { title: string; value: FilterType }) => (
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
            onViewPhoto={() => setSelectedImage(item.attachmentUri || null)}
            onEdit={() => openEditModal(item)}
            onDelete={() => handleDeleteTask(item)}
          />
        )}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={syncTasks} />
        }
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={<Text style={styles.empty}>No hay tareas.</Text>}
      />

      {/* Botón flotante crear */}
      <TouchableOpacity style={styles.fab} onPress={openCreateModal}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      {/* Modal crear/editar */}
      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.formModal}>
            <Text style={styles.formTitle}>{editingTask ? 'Editar tarea' : 'Nueva tarea'}</Text>
            <TextInput
              style={styles.textInput}
              value={taskText}
              onChangeText={setTaskText}
              placeholder="Nombre de la tarea"
              placeholderTextColor="#aaa"
              autoFocus
            />
            <View style={styles.formButtons}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)}>
                <Text style={styles.cancelBtnText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleSaveTask}>
                <Text style={styles.saveBtnText}>{editingTask ? 'Guardar' : 'Crear'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal imagen */}
      <Modal visible={!!selectedImage} transparent onRequestClose={() => setSelectedImage(null)} animationType="fade">
        <View style={styles.modalContainer}>
          <TouchableOpacity style={styles.closeBtn} onPress={() => setSelectedImage(null)}>
            <Text style={styles.closeBtnText}>Cerrar</Text>
          </TouchableOpacity>
          {selectedImage && <Image source={{ uri: selectedImage }} style={styles.fullImage} resizeMode="contain" />}
        </View>
      </Modal>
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
  listContainer: { paddingBottom: 90 },
  empty: { textAlign: 'center', marginTop: 32, color: '#999' },
  fab: {
    position: 'absolute',
    bottom: 28,
    right: 24,
    backgroundColor: '#007AFF',
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
  },
  fabText: { color: '#fff', fontSize: 32, lineHeight: 36 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', paddingHorizontal: 24 },
  formModal: { backgroundColor: '#fff', borderRadius: 12, padding: 24 },
  formTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 16 },
  textInput: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, fontSize: 16, color: '#333', marginBottom: 20 },
  formButtons: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12 },
  cancelBtn: { paddingVertical: 10, paddingHorizontal: 18, borderRadius: 8, backgroundColor: '#f0f0f0' },
  cancelBtnText: { color: '#555', fontWeight: '600' },
  saveBtn: { paddingVertical: 10, paddingHorizontal: 18, borderRadius: 8, backgroundColor: '#007AFF' },
  saveBtnText: { color: '#fff', fontWeight: 'bold' },
  modalContainer: { flex: 1, backgroundColor: 'rgba(0,0,0,0.9)', justifyContent: 'center', alignItems: 'center' },
  closeBtn: { position: 'absolute', top: 40, right: 20, zIndex: 10, padding: 10 },
  closeBtnText: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  fullImage: { width: '100%', height: '80%' },
});