import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Platform,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {
  PERMISSIONS,
  RESULTS,
  check,
  request,
  openSettings,
} from 'react-native-permissions';
import notifee, {AuthorizationStatus} from '@notifee/react-native';

type PermissionStatus = 'granted' | 'denied' | 'blocked' | 'unavailable';

interface PermissionState {
  notification: PermissionStatus | 'checking';
  location: PermissionStatus | 'checking';
  backgroundLocation: PermissionStatus | 'checking';
}

const PermissionScreen = () => {
  const insets = useSafeAreaInsets();
  const [permissions, setPermissions] = useState<PermissionState>({
    notification: 'checking',
    location: 'checking',
    backgroundLocation: 'checking',
  });
  const [isRequestingAll, setIsRequestingAll] = useState(false);

  useEffect(() => {
    checkAllPermissions();
  }, []);

  const checkAllPermissions = async () => {
    await checkNotificationPermission();
    await checkLocationPermission();
    await checkBackgroundLocationPermission();
  };

  const checkNotificationPermission = async () => {
    try {
      const settings = await notifee.getNotificationSettings();
      const status =
        settings.authorizationStatus === AuthorizationStatus.AUTHORIZED
          ? 'granted'
          : settings.authorizationStatus === AuthorizationStatus.DENIED
          ? 'denied'
          : 'unavailable';
      setPermissions(prev => ({...prev, notification: status}));
    } catch (error) {
      setPermissions(prev => ({...prev, notification: 'unavailable'}));
    }
  };

  const checkLocationPermission = async () => {
    try {
      const permission =
        Platform.OS === 'ios'
          ? PERMISSIONS.IOS.LOCATION_WHEN_IN_USE
          : PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION;

      const result = await check(permission);
      const status =
        result === RESULTS.GRANTED
          ? 'granted'
          : result === RESULTS.DENIED
          ? 'denied'
          : result === RESULTS.BLOCKED
          ? 'blocked'
          : 'unavailable';
      setPermissions(prev => ({...prev, location: status}));
    } catch (error) {
      setPermissions(prev => ({...prev, location: 'unavailable'}));
    }
  };

  const checkBackgroundLocationPermission = async () => {
    try {
      const permission =
        Platform.OS === 'ios'
          ? PERMISSIONS.IOS.LOCATION_ALWAYS
          : PERMISSIONS.ANDROID.ACCESS_BACKGROUND_LOCATION;

      const result = await check(permission);
      const status =
        result === RESULTS.GRANTED
          ? 'granted'
          : result === RESULTS.DENIED
          ? 'denied'
          : result === RESULTS.BLOCKED
          ? 'blocked'
          : 'unavailable';
      setPermissions(prev => ({...prev, backgroundLocation: status}));
    } catch (error) {
      setPermissions(prev => ({...prev, backgroundLocation: 'unavailable'}));
    }
  };

  const requestNotificationPermission = async () => {
    try {
      const settings = await notifee.requestPermission();
      const status =
        settings.authorizationStatus === AuthorizationStatus.AUTHORIZED
          ? 'granted'
          : 'denied';
      setPermissions(prev => ({...prev, notification: status}));
      if (status === 'granted') {
        Alert.alert('Success', 'Notification permission granted');
      } else {
        Alert.alert(
          'Permission Denied',
          'Notification permission is required for the app to work properly.',
        );
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to request notification permission');
    }
  };

  const requestLocationPermission = async () => {
    try {
      const permission =
        Platform.OS === 'ios'
          ? PERMISSIONS.IOS.LOCATION_WHEN_IN_USE
          : PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION;

      const result = await request(permission);
      const status =
        result === RESULTS.GRANTED
          ? 'granted'
          : result === RESULTS.BLOCKED
          ? 'blocked'
          : 'denied';
      setPermissions(prev => ({...prev, location: status}));

      if (status === 'granted') {
        Alert.alert('Success', 'Location permission granted');
      } else if (status === 'blocked') {
        Alert.alert(
          'Permission Blocked',
          'Please enable location permission in settings',
          [
            {text: 'Cancel', style: 'cancel'},
            {text: 'Open Settings', onPress: openSettings},
          ],
        );
      } else {
        Alert.alert('Permission Denied', 'Location permission is required');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to request location permission');
    }
  };

  const requestBackgroundLocationPermission = async () => {
    try {
      // First ensure location permission is granted
      if (permissions.location !== 'granted') {
        Alert.alert(
          'Location Permission Required',
          'Please grant location permission first',
        );
        return;
      }

      const permission =
        Platform.OS === 'ios'
          ? PERMISSIONS.IOS.LOCATION_ALWAYS
          : PERMISSIONS.ANDROID.ACCESS_BACKGROUND_LOCATION;

      const result = await request(permission);
      const status =
        result === RESULTS.GRANTED
          ? 'granted'
          : result === RESULTS.BLOCKED
          ? 'blocked'
          : 'denied';
      setPermissions(prev => ({...prev, backgroundLocation: status}));

      if (status === 'granted') {
        Alert.alert('Success', 'Background location permission granted');
      } else if (status === 'blocked') {
        Alert.alert(
          'Permission Blocked',
          'Please enable background location permission in settings',
          [
            {text: 'Cancel', style: 'cancel'},
            {text: 'Open Settings', onPress: openSettings},
          ],
        );
      } else {
        Alert.alert(
          'Permission Denied',
          'Background location permission (All the time) is required for tracking',
        );
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to request background location permission');
    }
  };

  const requestAllPermissions = async () => {
    setIsRequestingAll(true);
    const results = {
      notification: false,
      location: false,
      backgroundLocation: false,
    };

    try {
      // Step 1: Request notification permission
      if (permissions.notification !== 'granted') {
        try {
          const settings = await notifee.requestPermission();
          const status =
            settings.authorizationStatus === AuthorizationStatus.AUTHORIZED
              ? 'granted'
              : 'denied';
          setPermissions(prev => ({...prev, notification: status}));
          results.notification = status === 'granted';
        } catch (error) {
          console.error('Notification permission error:', error);
        }
      } else {
        results.notification = true;
      }

      // Step 2: Request location permission
      if (permissions.location !== 'granted') {
        try {
          const permission =
            Platform.OS === 'ios'
              ? PERMISSIONS.IOS.LOCATION_WHEN_IN_USE
              : PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION;

          const result = await request(permission);
          const status =
            result === RESULTS.GRANTED
              ? 'granted'
              : result === RESULTS.BLOCKED
              ? 'blocked'
              : 'denied';
          setPermissions(prev => ({...prev, location: status}));
          results.location = status === 'granted';
        } catch (error) {
          console.error('Location permission error:', error);
        }
      } else {
        results.location = true;
      }

      // Step 3: Request background location permission (only if location is granted)
      if (results.location && permissions.backgroundLocation !== 'granted') {
        try {
          const permission =
            Platform.OS === 'ios'
              ? PERMISSIONS.IOS.LOCATION_ALWAYS
              : PERMISSIONS.ANDROID.ACCESS_BACKGROUND_LOCATION;

          const result = await request(permission);
          const status =
            result === RESULTS.GRANTED
              ? 'granted'
              : result === RESULTS.BLOCKED
              ? 'blocked'
              : 'denied';
          setPermissions(prev => ({...prev, backgroundLocation: status}));
          results.backgroundLocation = status === 'granted';
        } catch (error) {
          console.error('Background location permission error:', error);
        }
      } else if (results.location) {
        results.backgroundLocation = true;
      }

      // Show summary
      const allGranted =
        results.notification && results.location && results.backgroundLocation;
      const partiallyGranted =
        results.notification || results.location || results.backgroundLocation;

      if (allGranted) {
        Alert.alert('Success', 'All permissions have been granted!');
      } else if (partiallyGranted) {
        const grantedList = [];
        if (results.notification) grantedList.push('Notifications');
        if (results.location) grantedList.push('Location');
        if (results.backgroundLocation) grantedList.push('Background Location');

        const deniedList = [];
        if (!results.notification) deniedList.push('Notifications');
        if (!results.location) deniedList.push('Location');
        if (!results.backgroundLocation) deniedList.push('Background Location');

        Alert.alert(
          'Partial Success',
          `Granted: ${grantedList.join(', ')}\n\nDenied: ${deniedList.join(', ')}\n\nPlease enable the remaining permissions in settings.`,
          [
            {text: 'OK', style: 'cancel'},
            {text: 'Open Settings', onPress: openSettings},
          ],
        );
      } else {
        Alert.alert(
          'Permissions Denied',
          'Some permissions were denied. Please enable them in settings to use all app features.',
          [
            {text: 'OK', style: 'cancel'},
            {text: 'Open Settings', onPress: openSettings},
          ],
        );
      }
    } catch (error) {
      Alert.alert('Error', 'An error occurred while requesting permissions');
    } finally {
      setIsRequestingAll(false);
      // Refresh all permission statuses
      await checkAllPermissions();
    }
  };

  const getStatusColor = (status: PermissionState[keyof PermissionState]) => {
    switch (status) {
      case 'granted':
        return '#4CAF50';
      case 'denied':
        return '#FF9800';
      case 'blocked':
        return '#F44336';
      case 'unavailable':
        return '#9E9E9E';
      default:
        return '#9E9E9E';
    }
  };

  const getStatusText = (status: PermissionState[keyof PermissionState]) => {
    switch (status) {
      case 'granted':
        return 'Granted';
      case 'denied':
        return 'Denied';
      case 'blocked':
        return 'Blocked';
      case 'unavailable':
        return 'Unavailable';
      case 'checking':
        return 'Checking...';
      default:
        return 'Unknown';
    }
  };

  const PermissionItem = ({
    title,
    description,
    status,
    onRequest,
    disabled,
  }: {
    title: string;
    description: string;
    status: PermissionState[keyof PermissionState];
    onRequest: () => void;
    disabled?: boolean;
  }) => (
    <View style={styles.permissionItem}>
      <View style={styles.permissionHeader}>
        <Text style={styles.permissionTitle}>{title}</Text>
        <View
          style={[
            styles.statusBadge,
            {backgroundColor: getStatusColor(status)},
          ]}>
          <Text style={styles.statusText}>{getStatusText(status)}</Text>
        </View>
      </View>
      <Text style={styles.permissionDescription}>{description}</Text>
      <TouchableOpacity
        style={[
          styles.requestButton,
          (status === 'granted' || disabled) && styles.requestButtonDisabled,
        ]}
        onPress={onRequest}
        disabled={status === 'granted' || disabled || status === 'checking'}>
        <Text style={styles.requestButtonText}>
          {status === 'granted' ? 'Granted' : 'Request Permission'}
        </Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.content,
        {paddingBottom: insets.bottom + 100},
      ]}>
      <Text style={styles.screenTitle}>Permissions</Text>
      <Text style={styles.screenDescription}>
        Grant the following permissions to enable vehicle tracking and
        notifications.
      </Text>

      <PermissionItem
        title="Notifications"
        description="Send notifications when you park your vehicle"
        status={permissions.notification}
        onRequest={requestNotificationPermission}
      />

      <PermissionItem
        title="Location Access"
        description="Track your location to detect when you're driving"
        status={permissions.location}
        onRequest={requestLocationPermission}
      />

      <PermissionItem
        title="Background Location"
        description="Continue tracking location when app is in background"
        status={permissions.backgroundLocation}
        onRequest={requestBackgroundLocationPermission}
        disabled={permissions.location !== 'granted'}
      />

      <TouchableOpacity
        style={[
          styles.grantAllButton,
          isRequestingAll && styles.grantAllButtonDisabled,
        ]}
        onPress={requestAllPermissions}
        disabled={isRequestingAll}>
        <Text style={styles.grantAllButtonText}>
          {isRequestingAll
            ? 'Requesting Permissions...'
            : 'Grant All Permissions'}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E8F1F5',
  },
  content: {
    padding: 20,
  },
  screenTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#004A7C',
    marginBottom: 8,
  },
  screenDescription: {
    fontSize: 16,
    color: '#666',
    marginBottom: 24,
    lineHeight: 22,
  },
  permissionItem: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#004A7C',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  permissionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  permissionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#004A7C',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  permissionDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    lineHeight: 20,
  },
  requestButton: {
    backgroundColor: '#005691',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
  },
  requestButtonDisabled: {
    backgroundColor: '#E0E0E0',
  },
  requestButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  grantAllButton: {
    backgroundColor: '#005691',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 8,
    shadowColor: '#004A7C',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  grantAllButtonDisabled: {
    backgroundColor: '#E0E0E0',
    shadowOpacity: 0,
    elevation: 0,
  },
  grantAllButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
});

export default PermissionScreen;
