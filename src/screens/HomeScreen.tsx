import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  AppState,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import {
  getAllTodaysLogs,
  getMedications,
  logDose,
  deleteLastDose,
} from '../database/db';
import { MedicationWithLogs } from '../types';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const HomeScreen = () => {
  const [medications, setMedications] = useState<MedicationWithLogs[]>([]);
  const navigation = useNavigation<any>();

  const loadData = useCallback(() => {
    try {
      const meds = getMedications();
      const logs = getAllTodaysLogs();

      const combined = meds.map(med => ({
        ...med,
        logs: logs.filter(log => log.medication_id === med.id),
      }));

      setMedications(combined);
    } catch (error) {
      console.error('Failed to load data', error);
    }
  }, []);

  useFocusEffect(loadData);

  useEffect(() => {
    const handleAppStateChange = (nextAppState: string) => {
      if (nextAppState === 'active') {
        loadData();
      }
    };

    const subscription = AppState.addEventListener(
      'change',
      handleAppStateChange,
    );

    return () => {
      subscription?.remove();
    };
  }, [loadData]);

  const handleTakeMed = useCallback((med: MedicationWithLogs) => {
    if (med.logs.length >= med.frequency) {
      Alert.alert(
        'Done!',
        `You've already taken all doses for ${med.name} today.`,
      );
      return;
    }

    try {
      logDose(med.id);
      loadData();
    } catch (error) {
      console.error('Failed to log medication', error);
      Alert.alert('Error', 'Failed to log medication');
    }
  }, [loadData]);

  const handleUndoDose = useCallback((med: MedicationWithLogs) => {
    if (med.logs.length === 0) {
      Alert.alert('Info', 'No doses logged today to undo.');
      return;
    }

    Alert.alert(
      'Undo Last Dose',
      `Are you sure you want to remove the last dose for ${med.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Undo',
          style: 'destructive',
          onPress: () => {
            try {
              deleteLastDose(med.id);
              loadData();
            } catch (error) {
              console.error('Failed to undo dose', error);
              Alert.alert('Error', 'Failed to undo dose');
            }
          },
        },
      ]
    );
  }, [loadData]);

  const showMoreOptions = (med: MedicationWithLogs) => {
    Alert.alert(
      'Options',
      `Manage ${med.name}`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Undo Last Dose',
          onPress: () => handleUndoDose(med),
        },
        {
          text: 'Add Dose',
          onPress: () => handleTakeMed(med),
        },
      ]
    );
  };

  const renderItem = ({ item }: { item: MedicationWithLogs }) => {
    const isCompleted = item.logs.length >= item.frequency;

    return (
      <View style={[styles.card, isCompleted && styles.cardCompleted]}>
        <View style={styles.cardInfo}>
          <Text style={styles.medName}>{item.name}</Text>
          <Text style={styles.medStatus}>
            {item.logs.length} / {item.frequency} doses taken today
          </Text>
        </View>
        <View style={styles.cardActions}>
          <TouchableOpacity
            style={[styles.button, isCompleted && styles.buttonCompleted]}
            onPress={() => handleTakeMed(item)}
            disabled={isCompleted}
          >
            <Icon
              name={isCompleted ? 'check-circle' : 'plus-circle'}
              size={24}
              color="#fff"
            />
            <Text style={styles.buttonText}>
              {isCompleted ? 'Taken' : 'Take'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.moreButton}
            onPress={() => showMoreOptions(item)}
          >
            <Icon name="dots-vertical" size={24} color="#666" />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Today's Tracker</Text>
      <FlatList
        data={medications}
        keyExtractor={item => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No medications added yet.</Text>
            <Text style={styles.emptySubText}>
              <Text
                style={styles.linkText}
                onPress={() => navigation.navigate('Meds')}>
                Go to Meds
              </Text>
              {' '}to add some!
            </Text>
          </View>
        }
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
  list: {
    paddingBottom: 20,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardCompleted: {
    backgroundColor: '#e8f5e9',
    borderColor: '#4caf50',
    borderWidth: 1,
  },
  cardInfo: {
    flex: 1,
  },
  medName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  medStatus: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  moreButton: {
    padding: 8,
    marginLeft: 4,
  },
  button: {
    backgroundColor: '#007bff',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    marginLeft: 10,
  },
  buttonCompleted: {
    backgroundColor: '#4caf50',
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    marginLeft: 6,
  },
  emptyContainer: {
    marginTop: 100,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    fontWeight: 'bold',
  },
  emptySubText: {
    fontSize: 16,
    marginTop: 8,
    color: '#666',
  },
  linkText: {
    color: '#007bff',
    textDecorationLine: 'underline',
  },
});

export default HomeScreen;
