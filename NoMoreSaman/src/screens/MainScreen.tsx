import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

const MainScreen = () => {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, {paddingBottom: insets.bottom + 100}]}>
      <Text style={styles.title}>NoMoreSaman</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#E8F1F5',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#004A7C',
  },
});

export default MainScreen;
