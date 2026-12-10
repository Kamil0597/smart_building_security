
import React, { useState } from 'react';
import { connectMqtt } from './src/services/mqttClient';
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
} from 'react-native';

const COLORS = {
  background: '#080F1C',
  card: '#121E30',
  border: '#24344B',
  white: '#FFFFFF',
  muted: '#94A3B8',
  blue: '#38BDF8',
  green: '#4ADE80',
  red: '#F87171',
};

const TABS = [
  { id: 'dashboard', label: 'Home', icon: '⌂' },
  { id: 'sensors', label: 'Sensors', icon: '◉' },
  { id: 'alarms', label: 'Alarms', icon: '⚠' },
  { id: 'history', label: 'History', icon: '◷' },
];

const SENSORS = [
  { id: 'temp_01', name: 'Temperature', icon: '🌡️' },
  { id: 'motion_01', name: 'Motion detector', icon: '🚶' },
  { id: 'door_01', name: 'Door sensor', icon: '🚪' },
  { id: 'window_01', name: 'Window sensor', icon: '🪟' },
  { id: 'smoke_01', name: 'Smoke detector', icon: '🔥' },
  { id: 'water_01', name: 'Water detector', icon: '💧' },
];

type SensorReadings = Record<string, number | boolean>;








type SensorInfo = {
  id: string;
  type: string;
  enabled: boolean;
  blocked: boolean;
};

const SENSOR_TYPES: Record<string, { name: string; icon: string }> = {
  temp: {
    name: 'Temperature',
    icon: '🌡️',
  },
  motion: {
    name: 'Motion detector',
    icon: '🚶',
  },
  door: {
    name: 'Door sensor',
    icon: '🚪',
  },
  window: {
    name: 'Window sensor',
    icon: '🪟',
  },
  smoke: {
    name: 'Smoke detector',
    icon: '🔥',
  },
  water: {
    name: 'Water detector',
    icon: '💧',
  },
};

const SENSOR_ORDER = [
  'temp',
  'motion',
  'door',
  'window',
  'smoke',
  'water',
];



function getSensorValue(id: string, readings: SensorReadings) {
  const value = readings[id];
  const type = id.split('_')[0];

  if (value === undefined) {
    return 'WAITING FOR DATA';
  }

  if (type === 'temp' && typeof value === 'number') {
    return `${value.toFixed(1)} °C`;
  }

  if (typeof value === 'boolean') {
    switch (type) {
      case 'motion':
        return value ? 'MOTION DETECTED' : 'NO MOTION';

      case 'door':
      case 'window':
        return value ? 'OPEN' : 'CLOSED';

      case 'smoke':
        return value ? 'SMOKE DETECTED' : 'CLEAR';

      case 'water':
        return value ? 'WATER DETECTED' : 'DRY';

      default:
        return value ? 'ACTIVE' : 'INACTIVE';
    }
  }

  return String(value);
}





function isSensorActive(id: string, readings: SensorReadings) {
  const value = readings[id];
  const type = id.split('_')[0];

  if (type === 'temp' && typeof value === 'number') {
    return value >= 60;
  }

  return value === true;
}




export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sensorReadings, setSensorReadings] = useState<SensorReadings>({});
  const [mqttConnected, setMqttConnected] = useState(false);


  const [sensors, setSensors] = useState<SensorInfo[]>([]);



  React.useEffect(() => {
    const client = connectMqtt();

    const handleConnect = () => {
      setMqttConnected(true);
    };

    const handleClose = () => {
      setMqttConnected(false);
    };

    const handleMessage = (topic: string, message: any) => {
      try {
        const data = JSON.parse(message.toString());

        if (topic === 'building/sensors') {
          setSensorReadings(data);
        }

        if (topic === 'building/status') {
          if (Array.isArray(data.sensors)) {
            setSensors(data.sensors);
          }
        }
      } catch (error) {
        console.log('MQTT data parsing error:', error);
      }
    };

    client.on('connect', handleConnect);
    client.on('close', handleClose);
    client.on('offline', handleClose);
    client.on('message', handleMessage);

    return () => {
      client.removeListener('connect', handleConnect);
      client.removeListener('close', handleClose);
      client.removeListener('offline', handleClose);
      client.removeListener('message', handleMessage);
      client.end();
    };
  }, []);

  function renderHeader() {
    return (
      <View style={styles.header}>
        <View>
          <Text style={styles.logo}>SENTINEL</Text>
          <Text style={styles.subtitle}>
            SMART BUILDING SECURITY
          </Text>
        </View>

        <View style={styles.connection}>
          <View
            style={[
              styles.offlineDot,
              {
                backgroundColor: mqttConnected
                  ? COLORS.green
                  : COLORS.red,
              },
            ]}
          />
          <Text
            style={[
              styles.connectionText,
              {
                color: mqttConnected
                  ? COLORS.green
                  : COLORS.red,
              },
            ]}
          >
            {mqttConnected ? 'ONLINE' : 'OFFLINE'}
          </Text>
        </View>
      </View>
    );
  }

  function renderDashboard() {
    return (
      <>
        <View style={styles.hero}>
          <Text style={styles.label}>BUILDING SECURITY</Text>

          <Text style={styles.heroTitle}>
            {mqttConnected ? 'System connected' : 'Awaiting connection'}
          </Text>

          <Text style={styles.description}>
            {mqttConnected
              ? 'Receiving real-time information from the security system.'
              : 'Connect to the security system to receive real-time building information.'}
          </Text>

          <View style={styles.statusLine}>
            <View
              style={[
                styles.offlineDot,
                {
                  backgroundColor: mqttConnected
                    ? COLORS.green
                    : COLORS.red,
                },
              ]}
            />
            <Text
              style={[
                styles.statusText,
                {
                  color: mqttConnected
                    ? COLORS.green
                    : COLORS.red,
                },
              ]}
            >
              {mqttConnected
                ? 'Backend connected'
                : 'Backend not connected'}
            </Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>
          Security mode
        </Text>

        <View style={styles.modeRow}>
          {[
            { id: 'home', icon: '🏠', label: 'HOME' },
            { id: 'night', icon: '🌙', label: 'NIGHT' },
            { id: 'away', icon: '🚗', label: 'AWAY' },
          ].map(mode => (
            <View key={mode.id} style={styles.modeCard}>
              <Text style={styles.modeIcon}>{mode.icon}</Text>
              <Text style={styles.modeText}>{mode.label}</Text>
              <Text style={styles.waiting}>WAITING</Text>
            </View>
          ))}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Building sensors
          </Text>
          <Text style={styles.count}>6 DEVICES</Text>
        </View>

        <View style={styles.sensorGrid}>
          {SENSORS.map(sensor => {
            const value = getSensorValue(sensor.id, sensorReadings);
            const active = isSensorActive(sensor.id, sensorReadings);
            const hasData = sensorReadings[sensor.id] !== undefined;

            return (
              <View key={sensor.id} style={styles.sensorCard}>
                <Text style={styles.sensorIcon}>{sensor.icon}</Text>
                <Text style={styles.sensorName}>
                  {sensor.name}
                </Text>
                <Text
                  style={[
                    styles.sensorValue,
                    {
                      color: !hasData
                        ? COLORS.muted
                        : active
                          ? COLORS.red
                          : COLORS.green,
                    },
                  ]}
                >
                  {value}
                </Text>
              </View>
            );
          })}
        </View>
      </>
    );
  }

  function renderSensors() {
      const sortedSensors = [...sensors].sort((a, b) => {
        const typeA = a.id.split('_')[0];
        const typeB = b.id.split('_')[0];

        const indexA = SENSOR_ORDER.indexOf(typeA);
        const indexB = SENSOR_ORDER.indexOf(typeB);

        const orderA = indexA === -1
          ? SENSOR_ORDER.length
          : indexA;

        const orderB = indexB === -1
          ? SENSOR_ORDER.length
          : indexB;

        if (orderA !== orderB) {
          return orderA - orderB;
        }

        return a.id.localeCompare(b.id, undefined, {
          numeric: true,
        });
      });

      return (
        <>
          <Text style={styles.pageTitle}>
            Sensors
          </Text>

          <Text style={styles.description}>
            Monitor all {sensors.length} building security devices.
          </Text>

          {sortedSensors.map(sensor => {
            const type = sensor.id.split('_')[0];
            const number = sensor.id.split('_')[1];

            const info = SENSOR_TYPES[type] ?? {
              name: type,
              icon: '◉',
            };

            const value = getSensorValue(
              sensor.id,
              sensorReadings
            );

            const active = isSensorActive(
              sensor.id,
              sensorReadings
            );

            const hasData =
              sensorReadings[sensor.id] !== undefined;

            return (
              <View
                key={sensor.id}
                style={styles.listCard}
              >
                <Text style={styles.sensorIcon}>
                  {info.icon}
                </Text>

                <View style={{ flex: 1 }}>
                  <Text style={styles.sensorName}>
                    {info.name} {number}
                  </Text>

                  <Text
                    style={[
                      styles.sensorValue,
                      {
                        color: !hasData
                          ? COLORS.muted
                          : active
                            ? COLORS.red
                            : COLORS.green,
                      },
                    ]}
                  >
                    {value}
                  </Text>
                </View>

                <View
                  style={[
                    styles.offlineDot,
                    {
                      backgroundColor: !hasData
                        ? COLORS.muted
                        : active
                          ? COLORS.red
                          : COLORS.green,
                    },
                  ]}
                />
              </View>
            );
          })}
        </>
      );
    }

  function renderAlarms() {
    return (
      <>
        <Text style={styles.pageTitle}>Alarms</Text>

        <View style={styles.emptyCard}>
          <Text style={styles.emptyIcon}>⚠️</Text>
          <Text style={styles.sensorName}>
            Waiting for alarm data
          </Text>
          <Text style={styles.description}>
            Active alarms will appear here when alarm messages are connected.
          </Text>
        </View>
      </>
    );
  }

  function renderHistory() {
    return (
      <>
        <Text style={styles.pageTitle}>Event history</Text>

        <View style={styles.emptyCard}>
          <Text style={styles.emptyIcon}>◷</Text>
          <Text style={styles.sensorName}>
            No events received
          </Text>
          <Text style={styles.description}>
            System events will appear here after event history is connected.
          </Text>
        </View>
      </>
    );
  }

  function renderContent() {
    switch (activeTab) {
      case 'sensors':
        return renderSensors();
      case 'alarms':
        return renderAlarms();
      case 'history':
        return renderHistory();
      default:
        return renderDashboard();
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        backgroundColor={COLORS.background}
        barStyle="light-content"
      />

      {renderHeader()}

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {renderContent()}
      </ScrollView>

      <View style={styles.bottomBar}>
        {TABS.map(tab => (
          <TouchableOpacity
            key={tab.id}
            style={styles.tab}
            onPress={() => setActiveTab(tab.id)}
          >
            <Text
              style={[
                styles.tabIcon,
                activeTab === tab.id && styles.activeTabText,
              ]}
            >
              {tab.icon}
            </Text>

            <Text
              style={[
                styles.tabLabel,
                activeTab === tab.id && styles.activeTabText,
              ]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingHorizontal: 22,
    paddingVertical: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  logo: {
    color: COLORS.white,
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: 3,
  },
  subtitle: {
    color: COLORS.muted,
    fontSize: 9,
    letterSpacing: 2,
    marginTop: 4,
  },
  connection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  offlineDot: {
    width: 9,
    height: 9,
    borderRadius: 10,
    backgroundColor: COLORS.red,
  },
  connectionText: {
    color: COLORS.red,
    fontWeight: 'bold',
    fontSize: 10,
  },
  scroll: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 30,
  },
  hero: {
    backgroundColor: COLORS.card,
    padding: 22,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 28,
  },
  label: {
    color: COLORS.muted,
    fontSize: 10,
    letterSpacing: 2,
    fontWeight: 'bold',
  },
  heroTitle: {
    color: COLORS.blue,
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 17,
  },
  description: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 9,
  },
  statusLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    marginTop: 20,
  },
  statusText: {
    color: COLORS.red,
    fontSize: 11,
  },
  sectionTitle: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  modeRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 28,
  },
  modeCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 13,
    alignItems: 'center',
    paddingVertical: 15,
  },
  modeIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  modeText: {
    color: COLORS.white,
    fontWeight: 'bold',
    fontSize: 10,
  },
  waiting: {
    color: '#64748B',
    fontSize: 9,
    marginTop: 7,
    letterSpacing: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  count: {
    color: COLORS.muted,
    fontSize: 10,
    marginBottom: 15,
  },
  sensorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 11,
  },
  sensorCard: {
    width: '48%',
    flexGrow: 1,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 13,
    padding: 15,
    minHeight: 125,
  },
  sensorIcon: {
    fontSize: 25,
    marginBottom: 10,
  },
  sensorName: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: 'bold',
  },
  sensorValue: {
    fontSize: 11,
    fontWeight: 'bold',
    marginTop: 8,
    letterSpacing: 0.3,
  },
  pageTitle: {
    color: COLORS.white,
    fontSize: 25,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  listCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 13,
    padding: 15,
    marginTop: 12,
  },
  emptyCard: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 15,
    padding: 25,
    alignItems: 'center',
    marginTop: 20,
  },
  emptyIcon: {
    fontSize: 36,
    marginBottom: 15,
  },
  bottomBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 12,
    paddingBottom: 10,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    gap: 5,
  },
  tabIcon: {
    fontSize: 20,
    color: COLORS.muted,
  },
  tabLabel: {
    fontSize: 10,
    color: COLORS.muted,
  },
  activeTabText: {
    color: COLORS.blue,
    fontWeight: 'bold',
  },
});
