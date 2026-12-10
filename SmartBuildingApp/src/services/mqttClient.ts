
import mqtt from 'mqtt';

const BROKER_URL = 'ws://192.168.242.229:9001';

export function connectMqtt() {
  const client = mqtt.connect(BROKER_URL, {
    clientId: `smart_building_${Math.random().toString(16).slice(2, 10)}`,
    clean: true,
    connectTimeout: 10000,
    reconnectPeriod: 3000,
  });

  client.on('connect', () => {
    console.log('MQTT: Połączono z brokerem');

    client.subscribe(
      [
        'building/status',
        'building/sensors',
        'building/alerts',
        'building/responses',
      ],
      { qos: 1 }
    );
  });

  client.on('message', (topic, message) => {
    console.log('MQTT ODEBRANO:', topic, message.toString());
  });

  client.on('error', error => {
    console.log('MQTT BŁĄD:', error.message);
  });

  return client;
}
