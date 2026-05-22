import React from 'react';
import { View, Text, Switch, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Task } from '../../data/TaskSchema';
import { AvatarView } from './AvatarView';

interface TaskItemProps {
  task: Task;
  onToggle: () => void;
  onAttachPhoto: () => void;
  onViewPhoto: () => void;
}

export const TaskItem = ({ task, onToggle, onAttachPhoto, onViewPhoto }: TaskItemProps) => {
  return (
    <View style={styles.container}>
      <View style={styles.info}>
        <Text style={[styles.todo, task.completed && styles.completed]}>{task.todo}</Text>
      </View>

      <Switch value={task.completed} onValueChange={onToggle} />

      {task.attachmentUri ? (
        <View style={styles.photoContainer}>
          <TouchableOpacity onPress={onViewPhoto}>
            <Image source={{ uri: task.attachmentUri }} style={styles.thumbnail} />
          </TouchableOpacity>
          <TouchableOpacity onPress={onAttachPhoto} style={styles.replaceBtn}>
            <Text style={styles.replaceText}>Cambiar</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <TouchableOpacity style={styles.attachBtn} onPress={onAttachPhoto}>
          <Text style={styles.attachBtnText}>Foto</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    padding: 16, 
    borderBottomWidth: 1, 
    borderColor: '#eee',
    backgroundColor: '#fff'
  },
  avatarPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: { color: 'white', fontWeight: 'bold' },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginLeft: 8,
  },
  info: { flex: 1, marginHorizontal: 12 },
  todo: { fontSize: 16, color: '#333' },
  completed: { textDecorationLine: 'line-through', color: '#999' },
  attachBtn: {
    marginLeft: 8,
    padding: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 4
  },
  attachBtnText: { color: '#007AFF', fontSize: 12 },
  photoContainer: { alignItems: 'center', marginLeft: 8 },
  thumbnail: { width: 40, height: 40, borderRadius: 4 },
  replaceBtn: { marginTop: 4 },
  replaceText: { fontSize: 10, color: '#007AFF' }
});
