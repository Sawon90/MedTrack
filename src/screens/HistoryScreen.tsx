import React, { useCallback, useState } from 'react';
import { SectionList, StyleSheet, Text, TouchableOpacity, useColorScheme, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Calendar } from 'react-native-calendars';
import { getHistory } from '../database/db';
import { Theme } from 'react-native-calendars/src/types';
import { SafeAreaView } from 'react-native-safe-area-context';

interface DaySummary {
  date: string;
  medications: {
    id: number;
    name: string;
    taken: number;
    target: number;
  }[];
  totalTarget: number;
  totalTaken: number;
  missedCount: number;
  status: 'green' | 'yellow' | 'red';
}

const HistoryScreen = () => {
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [historyData, setHistoryData] = useState<DaySummary[]>([]);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());
  const navigation = useNavigation();
  const isDarkMode = useColorScheme() === 'dark';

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

      const activeMeds = medications
        .filter(m => formatDate(new Date(m.created_at)) <= dateStr)
        .filter(m => !m.end_date || formatDate(new Date(m.end_date)) >= dateStr);

      if (activeMeds.length === 0) continue;

      const dayMeds = activeMeds.map(m => {
        const log = logs.find((l: any) => l.medication_id === m.id && l.log_date === dateStr);
        return {
          id: m.id,
          name: m.name,
          taken: log ? log.taken_count : 0,
          target: m.frequency,
        };
      });

      const missedCount = dayMeds.reduce((acc, curr) => acc + Math.max(0, curr.target - curr.taken), 0);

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
        totalTarget,
        totalTaken,
        missedCount,
        status,
      };
    }

    const historyArray = Object.values(grouped).sort((a, b) => b.date.localeCompare(a.date));
    setHistoryData(historyArray);
    // Auto-expand only the first (most recent) section
    if (historyArray.length > 0) {
      setExpandedSections(new Set([historyArray[0].date]));
    }
  }, []);

  const toggleSection = useCallback((sectionTitle: string) => {
    setExpandedSections(prev => {
      const newSet = new Set(prev);
      if (newSet.has(sectionTitle)) {
        newSet.delete(sectionTitle);
      } else {
        newSet.add(sectionTitle);
      }
      return newSet;
    });
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchHistory();
    }, [fetchHistory]),
  );

  const HeaderRightButton = useCallback(
    () => (
      <TouchableOpacity
        onPress={() => setViewMode(viewMode === 'list' ? 'calendar' : 'list')}
        style={styles.headerRight}
      >
        <Icon name={viewMode === 'list' ? 'calendar-month' : 'format-list-bulleted'} size={24} color="#007bff" />
      </TouchableOpacity>
    ),
    [viewMode],
  );

  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: HeaderRightButton,
    });
  }, [navigation, HeaderRightButton]);

  const renderSectionHeader = ({ section: { title, totalTarget, missedCount, status } }: any) => {
    const isExpanded = expandedSections.has(title);
    const isGreen = status === 'green';
    const isYellow = status === 'yellow';

    return (
      <TouchableOpacity
        style={[
          styles.header,
          isDarkMode ? styles.sectionSeparatorDark : styles.sectionSeparatorLight,
          isGreen ? styles.headerGreen : isYellow ? styles.headerYellow : styles.headerRed,
          isDarkMode && (isGreen ? styles.headerGreenDark : isYellow ? styles.headerYellowDark : styles.headerRedDark),
        ]}
        onPress={() => toggleSection(title)}
      >
        <View style={styles.headerContent}>
          <Text
            style={[
              styles.headerText,
              isGreen ? styles.textGreen : isYellow ? styles.textYellow : styles.textRed,
              isDarkMode && (isGreen ? styles.textGreenDark : isYellow ? styles.textYellowDark : styles.textRedDark),
            ]}
          >
            {new Date(title).toLocaleDateString(undefined, {
              weekday: 'long',
              month: 'short',
              day: 'numeric',
            })}
          </Text>
          {missedCount > 0 && (
            <View
              style={[
                styles.badge,
                isGreen ? styles.bgGreen : isYellow ? styles.bgYellow : styles.bgRed,
                isDarkMode && (isGreen ? styles.bgGreenDark : isYellow ? styles.bgYellowDark : styles.bgRedDark),
              ]}
            >
              <Text style={styles.badgeText}>
                {missedCount} of {totalTarget} Missed
              </Text>
            </View>
          )}
        </View>
        <Icon
          name={isExpanded ? 'chevron-up' : 'chevron-down'}
          size={20}
          color={isGreen ? '#155724' : isYellow ? '#856404' : '#721c24'}
        />
      </TouchableOpacity>
    );
  };

  const renderItem = ({ item }: any) => (
    <View style={[styles.item, isDarkMode ? styles.itemDark : styles.itemLight]}>
      <Text style={[styles.itemName, isDarkMode ? styles.textWhite : styles.textDark]}>{item.name}</Text>
      <Text style={[styles.itemDose, isDarkMode ? styles.textGray : styles.textLight]}>
        {item.taken} / {item.target} doses
      </Text>
    </View>
  );

  const getMarkedDates = () => {
    const marked: any = {};
    historyData.forEach(day => {
      marked[day.date] = {
        selected: true,
        selectedColor: day.status === 'green' ? '#28a745' : day.status === 'yellow' ? '#ffc107' : '#dc3545',
      };
    });
    return marked;
  };

  const calendarTheme: Theme = React.useMemo(
    () => ({
      backgroundColor: isDarkMode ? '#121212' : '#ffffff',
      calendarBackground: isDarkMode ? '#121212' : '#ffffff',
      textSectionTitleColor: isDarkMode ? '#aaa' : '#b6c1cd',
      selectedDayBackgroundColor: '#007bff',
      selectedDayTextColor: '#ffffff',
      todayTextColor: '#007bff',
      dayTextColor: isDarkMode ? '#ffffff' : '#2d4150',
      textDisabledColor: isDarkMode ? '#444' : '#d9e1e8',
      dotColor: '#007bff',
      selectedDotColor: '#ffffff',
      arrowColor: '#007bff',
      monthTextColor: isDarkMode ? '#ffffff' : '#007bff',
      indicatorColor: '#007bff',
      textDayFontWeight: '300',
      textMonthFontWeight: 'bold',
      textDayHeaderFontWeight: '300',
      textDayFontSize: 16,
      textMonthFontSize: 16,
      textDayHeaderFontSize: 16,
    }),
    [isDarkMode],
  );

  return (
    <SafeAreaView style={[styles.container, isDarkMode ? styles.containerDark : styles.containerLight]}>
      <View style={[styles.topBar, isDarkMode ? styles.topBarDark : styles.topBarLight]}>
        <Text style={[styles.title, isDarkMode ? styles.textWhite : styles.textDark]}>History</Text>
        <TouchableOpacity onPress={() => setViewMode(viewMode === 'list' ? 'calendar' : 'list')}>
          <Icon name={viewMode === 'list' ? 'calendar-month' : 'format-list-bulleted'} size={24} color="#007bff" />
        </TouchableOpacity>
      </View>

      {viewMode === 'list' ? (
        <SectionList
          sections={historyData.map(d => ({
            title: d.date,
            totalTarget: d.totalTarget,
            missedCount: d.missedCount,
            status: d.status,
            data: expandedSections.has(d.date) ? d.medications : [],
          }))}
          keyExtractor={(item, index) => item.id.toString() + index}
          renderItem={renderItem}
          renderSectionHeader={renderSectionHeader}
          stickySectionHeadersEnabled={true}
        />
      ) : (
        <View style={styles.calendarContainer}>
          <Calendar markedDates={getMarkedDates()} theme={calendarTheme} />
          <View style={[styles.legend, isDarkMode ? styles.legendDark : styles.legendLight]}>
            <View style={styles.legendItem}>
              <View style={[styles.dot, styles.dotGreen]} />
              <Text style={isDarkMode ? styles.textWhite : styles.textDark}>Full Adherence</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.dot, styles.dotYellow]} />
              <Text style={isDarkMode ? styles.textWhite : styles.textDark}>Partial</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.dot, styles.dotRed]} />
              <Text style={isDarkMode ? styles.textWhite : styles.textDark}>None</Text>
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
  },
  containerLight: {
    backgroundColor: '#f8f9fa',
  },
  containerDark: {
    backgroundColor: '#121212',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
  },
  topBarLight: {
    backgroundColor: '#fff',
    borderBottomColor: '#eee',
  },
  topBarDark: {
    backgroundColor: '#1e1e1e',
    borderBottomColor: '#333',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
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
  headerRight: {
    marginRight: 15,
  },
  header: {
    padding: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerGreen: {
    backgroundColor: '#d4edda',
  },
  headerYellow: {
    backgroundColor: '#fff3cd',
  },
  headerRed: {
    backgroundColor: '#f8d7da',
  },
  headerGreenDark: {
    backgroundColor: '#1b2e1c',
  },
  headerYellowDark: {
    backgroundColor: '#3e361a',
  },
  headerRedDark: {
    backgroundColor: '#3a1f21',
  },
  headerContent: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionSeparatorLight: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#f8f9fa',
  },
  sectionSeparatorDark: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#121212',
  },
  textGreen: {
    color: '#155724',
  },
  textYellow: {
    color: '#856404',
  },
  textRed: {
    color: '#721c24',
  },
  textGreenDark: {
    color: '#a3cfbb',
  },
  textYellowDark: {
    color: '#ffe69c',
  },
  textRedDark: {
    color: '#f1aeb5',
  },
  bgGreen: {
    backgroundColor: '#155724',
  },
  bgYellow: {
    backgroundColor: '#856404',
  },
  bgRed: {
    backgroundColor: '#721c24',
  },
  bgGreenDark: {
    backgroundColor: '#28a745',
  },
  bgYellowDark: {
    backgroundColor: '#ffc107',
  },
  bgRedDark: {
    backgroundColor: '#dc3545',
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
    padding: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
  },
  itemLight: {
    backgroundColor: '#fff',
    borderBottomColor: '#eee',
  },
  itemDark: {
    backgroundColor: '#1e1e1e',
    borderBottomColor: '#333',
  },
  itemName: {
    fontSize: 16,
  },
  itemDose: {
    fontSize: 14,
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
    borderRadius: 8,
  },
  legendLight: {
    backgroundColor: '#fff',
  },
  legendDark: {
    backgroundColor: '#1e1e1e',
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
  dotGreen: {
    backgroundColor: '#28a745',
  },
  dotYellow: {
    backgroundColor: '#ffc107',
  },
  dotRed: {
    backgroundColor: '#dc3545',
  },
});

export default HistoryScreen;
