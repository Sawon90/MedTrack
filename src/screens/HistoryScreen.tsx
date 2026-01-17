import React, { useCallback, useState } from 'react';
import {
  SafeAreaView,
  SectionList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Calendar } from 'react-native-calendars';
import { getHistory } from '../database/db';

interface DaySummary {
  date: string;
  medications: {
    id: number;
    name: string;
    taken: number;
    target: number;
  }[];
  missedCount: number;
  status: 'green' | 'yellow' | 'red';
}

const HistoryScreen = () => {
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [historyData, setHistoryData] = useState<DaySummary[]>([]);
  const navigation = useNavigation();

  const fetchHistory = useCallback(() => {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - 30); // Last 30 days

    const formatDate = (d: Date) => d.toISOString().split('T')[0];
    const { medications, logs } = getHistory(formatDate(start), formatDate(end));

    const grouped: { [key: string]: DaySummary } = {};

    // Generate last 30 days
    for (let i = 0; i <= 30; i++) {
      const d = new Date();
      d.setDate(end.getDate() - i);
      const dateStr = formatDate(d);

      const activeMeds = medications.filter(
        (m) => formatDate(new Date(m.created_at)) <= dateStr
      );

      if (activeMeds.length === 0) continue;

      const dayMeds = activeMeds.map((m) => {
        const log = logs.find(
          (l: any) => l.medication_id === m.id && l.log_date === dateStr
        );
        return {
          id: m.id,
          name: m.name,
          taken: log ? log.taken_count : 0,
          target: m.frequency,
        };
      });

      const missedCount = dayMeds.reduce(
        (acc, curr) => acc + Math.max(0, curr.target - curr.taken),
        0
      );

      let status: 'green' | 'yellow' | 'red' = 'green';
      const totalTaken = dayMeds.reduce((acc, curr) => acc + curr.taken, 0);
      const totalTarget = dayMeds.reduce((acc, curr) => acc + curr.target, 0);

      if (totalTaken === 0) {
        status = 'red';
      } else if (totalTaken < totalTarget) {
        status = 'yellow';
      }

      grouped[dateStr] = {
        date: dateStr,
        medications: dayMeds,
        missedCount,
        status,
      };
    }

    setHistoryData(Object.values(grouped).sort((a, b) => b.date.localeCompare(a.date)));
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchHistory();
    }, [fetchHistory])
  );

  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          onPress={() => setViewMode(viewMode === 'list' ? 'calendar' : 'list')}
          style={{ marginRight: 15 }}
        >
          <Icon
            name={viewMode === 'list' ? 'calendar-month' : 'format-list-bulleted'}
            size={24}
            color="#007bff"
          />
        </TouchableOpacity>
      ),
    });
  }, [navigation, viewMode]);

  const renderSectionHeader = ({ section: { title, missedCount, status } }: any) => {
    const bgColor =
      status === 'green' ? '#d4edda' : status === 'yellow' ? '#fff3cd' : '#f8d7da';
    const textColor =
      status === 'green' ? '#155724' : status === 'yellow' ? '#856404' : '#721c24';

    return (
      <View style={[styles.header, { backgroundColor: bgColor }]}>
        <Text style={[styles.headerText, { color: textColor }]}>
          {new Date(title).toLocaleDateString(undefined, {
            weekday: 'long',
            month: 'short',
            day: 'numeric',
          })}
        </Text>
        {missedCount > 0 && (
          <View style={[styles.badge, { backgroundColor: textColor }]}>
            <Text style={styles.badgeText}>{missedCount} Missed</Text>
          </View>
        )}
      </View>
    );
  };

  const renderItem = ({ item }: any) => (
    <View style={styles.item}>
      <Text style={styles.itemName}>{item.name}</Text>
      <Text style={styles.itemDose}>
        {item.taken} / {item.target} doses
      </Text>
    </View>
  );

  const getMarkedDates = () => {
    const marked: any = {};
    historyData.forEach((day) => {
      marked[day.date] = {
        selected: true,
        selectedColor:
          day.status === 'green' ? '#28a745' : day.status === 'yellow' ? '#ffc107' : '#dc3545',
      };
    });
    return marked;
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topBar}>
        <Text style={styles.title}>History</Text>
        <TouchableOpacity
          onPress={() => setViewMode(viewMode === 'list' ? 'calendar' : 'list')}
        >
          <Icon
            name={viewMode === 'list' ? 'calendar-month' : 'format-list-bulleted'}
            size={24}
            color="#007bff"
          />
        </TouchableOpacity>
      </View>

      {viewMode === 'list' ? (
        <SectionList
          sections={historyData.map((d) => ({
            title: d.date,
            missedCount: d.missedCount,
            status: d.status,
            data: d.medications,
          }))}
          keyExtractor={(item, index) => item.id.toString() + index}
          renderItem={renderItem}
          renderSectionHeader={renderSectionHeader}
          stickySectionHeadersEnabled={true}
        />
      ) : (
        <View style={styles.calendarContainer}>
          <Calendar
            markedDates={getMarkedDates()}
            theme={{
              todayTextColor: '#007bff',
              arrowColor: '#007bff',
            }}
          />
          <View style={styles.legend}>
            <View style={styles.legendItem}>
              <View style={[styles.dot, { backgroundColor: '#28a745' }]} />
              <Text>Full Adherence</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.dot, { backgroundColor: '#ffc107' }]} />
              <Text>Partial</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.dot, { backgroundColor: '#dc3545' }]} />
              <Text>None</Text>
            </View>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  header: {
    padding: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerText: {
    fontWeight: 'bold',
    fontSize: 16,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  item: {
    backgroundColor: '#fff',
    padding: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  itemName: {
    fontSize: 16,
  },
  itemDose: {
    fontSize: 14,
    color: '#666',
  },
  calendarContainer: {
    flex: 1,
    padding: 10,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 20,
    padding: 10,
    backgroundColor: '#fff',
    borderRadius: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 5,
  },
});

export default HistoryScreen;
