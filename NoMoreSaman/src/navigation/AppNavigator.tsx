import React from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {StyleSheet} from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import MainScreen from '../screens/MainScreen';
import PermissionScreen from '../screens/PermissionScreen';

export type RootStackParamList = {
  Main: undefined;
  Permissions: undefined;
};

const Tab = createBottomTabNavigator<RootStackParamList>();

const AppNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: '#005691',
        tabBarInactiveTintColor: '#8E8E93',
        tabBarLabelStyle: styles.tabBarLabel,
        tabBarIconStyle: styles.tabBarIcon,
      }}>
      <Tab.Screen
        name="Main"
        component={MainScreen}
        options={{
          tabBarLabel: 'Main',
          tabBarIcon: ({color, size}) => (
            <FontAwesome name="th-large" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Permissions"
        component={PermissionScreen}
        options={{
          tabBarLabel: 'Permissions',
          tabBarIcon: ({color, size}) => (
            <FontAwesome name="universal-access" size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    // position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    elevation: 4,
    backgroundColor: '#fff',
    borderRadius: 25,
    height: 60,
    width: '80%',
    alignSelf: 'center',
    // paddingHorizontal: 30,
    paddingBottom: 20,
    // paddingTop: 8,
    borderTopWidth: 0,
    shadowColor: '#004A7C',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  tabBarLabel: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 4,
  },
  tabBarIcon: {
    // marginTop: 4,
  },
});

export default AppNavigator;
