import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, Alert, Keyboard } from 'react-native';
import { getMedications, addMedication, deleteMedication } from '../database/db';
import { Medication } from '../types';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const SettingsScreen = () => {
  const [medications, setMedications] = useState<Medication[]>([]);
  const [name, setName] = useState('');
  const [frequency, setFrequency] = useState('1');

  const loadMedications = useCallback(() => {
    try {
      const data = getMedications();
      setMedications(data);
    } catch (error) {
      console.error('Failed to load medications', error);
    }
  }, []);

  useEffect(() => {
    loadMedications();
  }, [loadMedications]);

  const handleAddMedication = () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter a medication name');
      return;
    }
    const freq = parseInt(frequency, 10);
    if (isNaN(freq) || freq < 1) {
      Alert.alert('Error', 'Frequency must be at least 1');
      return;
    }

    try {
      addMedication(name.trim(), freq);
      setName('');
      setFrequency('1');
      loadMedications();
      Keyboard.dismiss();
    } catch (error) {
      console.error('Failed to add medication', error);
      Alert.alert('Error', 'Failed to add medication');
    }
  };

  const handleDeleteMedication = (id: number) => {
    Alert.alert(
      'Delete Medication',
      'Are you sure you want to delete this medication? This will also delete all its logs.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => {
            try {
              deleteMedication(id);
              loadMedications();
            } catch (error) {
              console.error('Failed to delete medication', error);
              Alert.alert('Error', 'Failed to delete medication');
            }
          }
        },
      ]
    );
  };

  const renderItem = ({ item }: { item: Medication }) => (
    <View style={styles.card}>
      <View style={styles.cardInfo}>
        <Text style={styles.medName}>{item.name}</Text>
        <Text style={styles.medFreq}>{item.frequency} times per day</Text>
      </View>
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => handleDeleteMedication(item.id)}
      >
        <Icon name="delete-outline" size={24} color="#dc3545" />
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Manage Medications</Text>
      
      <View style={styles.addForm}>
        <TextInput
          style={styles.input}
          placeholder="Medication Name (e.g. Aspirin)"
          value={name}
          onChangeText={setName}
          placeholderTextColor="#999"
        />
        <View style={styles.freqRow}>
          <Text style={styles.label}>Times per day:</Text>
          <TextInput
            style={[styles.input, styles.freqInput]}
            keyboardType="numeric"
            value={frequency}
            onChangeText={setFrequency}
          />
          <TouchableOpacity style={styles.addButton} onPress={handleAddMedication}>
            <Text style={styles.addButtonText}>Add</Text>
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={medications}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    padding: 20,
  },
  header: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
    marginTop: 40,
  },
  addForm: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 12,
  },
  freqRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  label: {
    fontSize: 16,
    color: '#333',
    marginRight: 10,
  },
  freqInput: {
    flex: 0.5,
    marginBottom: 0,
    textAlign: 'center',
  },
  addButton: {
    backgroundColor: '#007bff',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
    marginLeft: 10,
    flex: 1,
    alignItems: 'center',
  },
  addButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  list: {
    paddingBottom: 20,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardInfo: {
    flex: 1,
  },
  medName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  medFreq: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  deleteButton: {
    padding: 8,
  },
});

export default SettingsScreen;
