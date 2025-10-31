import { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useHistoryStore } from '../../lib/store/historyStore';

export default function HistoryScreen() {
  const { sessions, loading, fetchHistory } = useHistoryStore();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchHistory();
    setRefreshing(false);
  };

  const formatDuration = (startedAt: string, finishedAt: string | null) => {
    if (!finishedAt) return 'In progress';

    const start = new Date(startedAt);
    const end = new Date(finishedAt);
    const durationMs = end.getTime() - start.getTime();
    const minutes = Math.floor(durationMs / 60000);

    return `${minutes} min`;
  };

  const renderSessionItem = ({ item }: any) => {
    const planSnapshot = item.plan_snapshot as any;
    const planName = planSnapshot?.name || 'Unknown Plan';

    return (
      <View style={styles.sessionCard}>
        <View style={styles.sessionHeader}>
          <Text style={styles.planName}>{planName}</Text>
          <Text style={styles.date}>
            {new Date(item.started_at).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })}
          </Text>
        </View>

        <View style={styles.sessionStats}>
          <View style={styles.statItem}>
            <Ionicons name="barbell" size={16} color="#666" />
            <Text style={styles.statText}>
              {item.performed_sets.length} sets
            </Text>
          </View>
          <View style={styles.statItem}>
            <Ionicons name="time" size={16} color="#666" />
            <Text style={styles.statText}>
              {formatDuration(item.started_at, item.finished_at)}
            </Text>
          </View>
          {item.finished_at && (
            <View style={styles.completedBadge}>
              <Ionicons name="checkmark-circle" size={16} color="#34C759" />
              <Text style={styles.completedText}>Completed</Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {loading && sessions.length === 0 ? (
        <View style={styles.centerContainer}>
          <Text style={styles.loadingText}>Loading history...</Text>
        </View>
      ) : sessions.length === 0 ? (
        <View style={styles.centerContainer}>
          <Ionicons name="stats-chart-outline" size={64} color="#ccc" />
          <Text style={styles.emptyText}>No workout history</Text>
          <Text style={styles.emptySubtext}>
            Complete your first workout to see it here
          </Text>
        </View>
      ) : (
        <FlatList
          data={sessions}
          renderItem={renderSessionItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshing={refreshing}
          onRefresh={handleRefresh}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 16,
    color: '#666',
    marginTop: 8,
  },
  listContent: {
    padding: 16,
  },
  sessionCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sessionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  planName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  date: {
    fontSize: 14,
    color: '#666',
  },
  sessionStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    fontSize: 14,
    color: '#666',
  },
  completedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginLeft: 'auto',
  },
  completedText: {
    fontSize: 14,
    color: '#34C759',
    fontWeight: '500',
  },
});
