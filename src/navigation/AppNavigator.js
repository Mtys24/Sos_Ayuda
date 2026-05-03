import React, { useState, useEffect } from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { View, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { HomeScreen } from '../screens/HomeScreen';
import { EmergencyScreen } from '../screens/EmergencyScreen';
import { OnboardingScreen } from '../screens/OnboardingScreen';
import { ContactsScreen } from '../screens/ContactsScreen';
import { MapScreen } from '../screens/MapScreen';
import { colors } from '../theme';

const Stack = createStackNavigator();

export function AppNavigator() {
  const [isLoading, setIsLoading] = useState(true);
  const [isFirstLaunch, setIsFirstLaunch] = useState(null);

  useEffect(() => {
    checkFirstLaunch();
  }, []);

  const checkFirstLaunch = async () => {
    try {
      const value = await AsyncStorage.getItem('hasCompletedOnboarding');
      if (value === null) {
        setIsFirstLaunch(true);
      } else {
        setIsFirstLaunch(false);
      }
    } catch (error) {
      setIsFirstLaunch(false);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={colors.info} />
      </View>
    );
  }

  return (
    <Stack.Navigator
      initialRouteName={isFirstLaunch ? "Onboarding" : "Home"}
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="Contacts" component={ContactsScreen} />
      <Stack.Screen
        name="Emergency"
        component={EmergencyScreen}
        options={{ headerShown: false }} // We use a custom header in EmergencyScreen
      />
      <Stack.Screen name="Map" component={MapScreen} />
    </Stack.Navigator>
  );
}
