import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, Alert, Keyboard, useColorScheme } from 'react-native';
import { getActiveMedications, addMedication, deleteMedication } from '../database/db';
import { Medication } from '../types';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const SettingsScreen = () => {
  const [medications, setMedications] = useState<Medication[]>([]);
  const [name, setName] = useState('');
  const [frequency, setFrequency] = useState('1');
  const isDarkMode = useColorScheme() === 'dark';

  const loadMedications = useCallback(() => {
    try {
      const data = getActiveMedications();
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
    <View style={[styles.card, isDarkMode ? styles.cardDark : styles.cardLight]}>
      <View style={styles.cardInfo}>
        <Text style={[styles.medName, isDarkMode ? styles.textWhite : styles.textDark]}>{item.name}</Text>
        <Text style={[styles.medFreq, isDarkMode ? styles.textGray : styles.textLight]}>{item.frequency} times per day</Text>
      </View>
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => handleDeleteMedication(item.id)}
      >
        <Icon name="delete-outline" size={24} color={styles.deleteIcon.color} />
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={[styles.container, isDarkMode ? styles.containerDark : styles.containerLight]}>
      <Text style={[styles.header, isDarkMode ? styles.textWhite : styles.textDark]}>Manage Medications</Text>
      
      <View style={[styles.addForm, isDarkMode ? styles.addFormDark : styles.addFormLight]}>
        <TextInput
          style={[styles.input, isDarkMode ? styles.inputDark : styles.inputLight]}
          placeholder="Medication Name (e.g. Aspirin)"
          value={name}
          onChangeText={setName}
          placeholderTextColor={isDarkMode ? styles.textGray.color : styles.inputPlaceholder.color}
        />
        <View style={styles.freqRow}>
          <Text style={[styles.label, isDarkMode ? styles.textWhite : styles.textDark]}>Times per day:</Text>
          <TextInput
            style={[styles.input, styles.freqInput, isDarkMode ? styles.inputDark : styles.inputLight]}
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
    padding: 20,
  },
  containerLight: {
    backgroundColor: '#f8f9fa',
  },
  containerDark: {
    backgroundColor: '#121212',
  },
  header: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
    marginTop: 40,
  },
  textWhite: {
    color: '#fff',
  },
  textDark: {
    color: '#333',
  },
  textGray: {
    color: '#aaa',
  },
  textLight: {
    color: '#666',
  },
  addForm: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  addFormLight: {
    backgroundColor: '#fff',
  },
  addFormDark: {
    backgroundColor: '#1e1e1e',
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 12,
  },
  inputLight: {
    borderColor: '#ddd',
    color: '#333',
  },
  inputDark: {
    borderColor: '#444',
    color: '#fff',
  },
  inputPlaceholder: {
    color: '#999',
  },
  freqRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  label: {
    fontSize: 16,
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
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardLight: {
    backgroundColor: '#fff',
  },
  cardDark: {
    backgroundColor: '#1e1e1e',
  },
  cardInfo: {
    flex: 1,
  },
  medName: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  medFreq: {
    fontSize: 14,
    marginTop: 4,
  },
  deleteButton: {
    padding: 8,
  },
  deleteIcon: {
    color: '#dc3545',
  },
});

export default SettingsScreen;
