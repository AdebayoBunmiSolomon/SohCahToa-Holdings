import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useEffect } from "react";
import {
  clearSessionExpiredHandler,
  setSessionExpiredHandler,
} from "@src/api/authEvents";
import { MainTabBar } from "@src/navigation/MainTabBar";
import HomeScreen from "@src/screens/app/HomeScreen";
import LoginScreen from "@src/screens/auth/LoginScreen";
import PlaceholderScreen from "@src/screens/app/PlaceholderScreen";
import SecurityScreen from "@src/screens/app/SecurityScreen";
import TransactionDetailScreen from "@src/screens/app/TransactionDetailScreen";
import TransactionsScreen from "@src/screens/app/TransactionsScreen";
import { useAuthStore } from "@src/store/auth.store";
import { colors } from "@src/theme/colors";
import type { TransactionsStackParamList } from "@src/navigation/types";
import { startTransactionStream } from "@src/realtime/transactions.realtime";

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const TxStack = createNativeStackNavigator<TransactionsStackParamList>();

function TransactionsStackNavigator() {
  return (
    <TxStack.Navigator>
      <TxStack.Screen
        name='TransactionsList'
        component={TransactionsScreen}
        options={{ title: "Transactions" }}
      />
      <TxStack.Screen
        name='TransactionDetail'
        component={TransactionDetailScreen}
        options={{ title: "Details" }}
      />
    </TxStack.Navigator>
  );
}

function MainTabs() {
  useEffect(() => {
    const stop = startTransactionStream();
    return () => stop();
  }, []);

  return (
    <Tab.Navigator
      tabBar={(props) => <MainTabBar {...props} />}
      screenOptions={{ headerShown: false }}>
      <Tab.Screen name='Home' component={HomeScreen} />
      <Tab.Screen
        name='Calculator'
        component={PlaceholderScreen}
        initialParams={{ title: "Calculator" }}
      />
      <Tab.Screen name='Transfer' component={TransactionsStackNavigator} />
      <Tab.Screen
        name='Cards'
        component={PlaceholderScreen}
        initialParams={{ title: "Cards" }}
      />
      <Tab.Screen name='Profile' component={SecurityScreen} />
    </Tab.Navigator>
  );
}

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.background,
  },
};

export function RootNavigator() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  useEffect(() => {
    setSessionExpiredHandler(() => {
      void useAuthStore.getState().logout();
    });
    return () => clearSessionExpiredHandler();
  }, []);

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {isAuthenticated ? (
          <Stack.Screen name='Main' component={MainTabs} />
        ) : (
          <Stack.Screen name='Login' component={LoginScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
