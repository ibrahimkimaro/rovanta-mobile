import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import * as Battery from 'expo-battery';
import * as Cellular from 'expo-cellular';

export interface DriverDeviceHealth {
  batteryPercent: number | null;
  isCharging: boolean;
  isLowBattery: boolean;
  networkLabel: string;
  carrierName: string | null;
}

function mapCellularGeneration(gen: Cellular.CellularGeneration): string {
  switch (gen) {
    case Cellular.CellularGeneration.CELLULAR_5G:
      return '5G';
    case Cellular.CellularGeneration.CELLULAR_4G:
      return '4G';
    case Cellular.CellularGeneration.CELLULAR_3G:
      return '3G';
    case Cellular.CellularGeneration.CELLULAR_2G:
      return '2G';
    default:
      return 'Wi-Fi';
  }
}

export function useDriverDeviceHealth(): DriverDeviceHealth {
  const [batteryPercent, setBatteryPercent] = useState<number | null>(null);
  const [isCharging, setIsCharging] = useState(false);
  const [networkLabel, setNetworkLabel] = useState('Online');
  const [carrierName, setCarrierName] = useState<string | null>(null);

  useEffect(() => {
    if (Platform.OS === 'web') return;
    let mounted = true;

    const loadInitial = async () => {
      try {
        const [level, state, gen, carrier] = await Promise.all([
          Battery.getBatteryLevelAsync().catch(() => -1),
          Battery.getBatteryStateAsync().catch(() => Battery.BatteryState.UNKNOWN),
          Cellular.getCellularGenerationAsync().catch(
            () => Cellular.CellularGeneration.UNKNOWN
          ),
          Cellular.getCarrierNameAsync().catch(() => null),
        ]);
        if (!mounted) return;
        if (level >= 0) {
          setBatteryPercent(Math.round(level * 100));
        }
        setIsCharging(
          state === Battery.BatteryState.CHARGING || state === Battery.BatteryState.FULL
        );
        setNetworkLabel(mapCellularGeneration(gen));
        setCarrierName(carrier);
      } catch {
        // Non-blocking telemetry
      }
    };

    void loadInitial();

    const levelSub = Battery.addBatteryLevelListener(({ batteryLevel }) => {
      if (batteryLevel >= 0) {
        setBatteryPercent(Math.round(batteryLevel * 100));
      }
    });

    const stateSub = Battery.addBatteryStateListener(({ batteryState }) => {
      setIsCharging(
        batteryState === Battery.BatteryState.CHARGING ||
          batteryState === Battery.BatteryState.FULL
      );
    });

    return () => {
      mounted = false;
      levelSub.remove();
      stateSub.remove();
    };
  }, []);

  const isLowBattery = batteryPercent !== null && batteryPercent <= 20 && !isCharging;

  return {
    batteryPercent,
    isCharging,
    isLowBattery,
    networkLabel,
    carrierName,
  };
}
