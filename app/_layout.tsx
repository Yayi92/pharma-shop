/**
 * PharmaShop - Root Layout
 */

import FontAwesome from '@expo/vector-icons/FontAwesome';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import 'react-native-reanimated';

import { useColorScheme } from '@/components/useColorScheme';
import { AuthProvider } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';
import { lightTheme, darkTheme } from '@/constants/Colors';

export {
  ErrorBoundary,
} from 'expo-router';

export const unstable_settings = {
  initialRouteName: '(tabs)',
};

SplashScreen.preventAutoHideAsync();

// Custom theme for navigation
const PharmaLightTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: lightTheme.primary,
    background: lightTheme.background,
    card: lightTheme.surface,
    text: lightTheme.text,
    border: lightTheme.border,
  },
};

const PharmaDarkTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: darkTheme.primary,
    background: darkTheme.background,
    card: darkTheme.surface,
    text: darkTheme.text,
    border: darkTheme.border,
  },
};

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
    ...FontAwesome.font,
  });

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <AuthProvider>
      <CartProvider>
        <RootLayoutNav />
      </CartProvider>
    </AuthProvider>
  );
}

function RootLayoutNav() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? PharmaDarkTheme : PharmaLightTheme}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen
          name="product/[id]"
          options={{
            headerTitle: 'Product Details',
            headerBackTitle: 'Back',
          }}
        />
        <Stack.Screen
          name="checkout/index"
          options={{
            headerTitle: 'Checkout',
            headerBackTitle: 'Cart',
          }}
        />
        <Stack.Screen
          name="prescription/upload"
          options={{
            headerTitle: 'Upload Prescription',
            presentation: 'modal',
          }}
        />
        <Stack.Screen
          name="prescription/history"
          options={{
            headerTitle: 'My Prescriptions',
          }}
        />
        <Stack.Screen
          name="orders/index"
          options={{
            headerTitle: 'My Orders',
          }}
        />
        <Stack.Screen
          name="orders/[id]"
          options={{
            headerTitle: 'Order Details',
          }}
        />
        <Stack.Screen
          name="addresses/index"
          options={{
            headerTitle: 'Delivery Addresses',
          }}
        />
        <Stack.Screen
          name="payment-methods/index"
          options={{
            headerTitle: 'Payment Methods',
          }}
        />
        <Stack.Screen
          name="notifications/index"
          options={{
            headerTitle: 'Notifications',
          }}
        />
        <Stack.Screen
          name="settings/notifications"
          options={{
            headerTitle: 'Notification Settings',
          }}
        />
        <Stack.Screen
          name="settings/privacy"
          options={{
            headerTitle: 'Privacy & Security',
          }}
        />
        <Stack.Screen
          name="support/index"
          options={{
            headerTitle: 'Help & Support',
          }}
        />
        <Stack.Screen
          name="about/index"
          options={{
            headerTitle: 'About',
          }}
        />
        <Stack.Screen
          name="chat/index"
          options={{
            headerTitle: 'Ask a Pharmacist',
          }}
        />
        <Stack.Screen
          name="reorder/index"
          options={{
            headerTitle: 'Reorder',
          }}
        />
        <Stack.Screen
          name="profile/edit"
          options={{
            headerTitle: 'Edit Profile',
          }}
        />
      </Stack>
    </ThemeProvider>
  );
}
