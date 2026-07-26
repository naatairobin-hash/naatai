import React from 'react';
import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { colors, fonts } from '@/lib/theme';

function TabLabel({ label, focused }: { label: string; focused: boolean }) {
  return (
    <Text
      style={{
        fontFamily: focused ? fonts.bodySemi : fonts.body,
        fontSize: 11,
        color: focused ? colors.primary : colors.tabInactive,
      }}
    >
      {label}
    </Text>
  );
}

function TabIcon({ glyph, focused }: { glyph: string; focused: boolean }) {
  return (
    <Text style={{ fontSize: 18, color: focused ? colors.primary : colors.tabInactive, fontFamily: fonts.bodyBold }}>
      {glyph}
    </Text>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: 64,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.tabInactive,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarLabel: ({ focused }) => <TabLabel label="Home" focused={focused} />,
          tabBarIcon: ({ focused }) => <TabIcon glyph="JF" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="customers"
        options={{
          title: 'Customers',
          tabBarLabel: ({ focused }) => <TabLabel label="Customers" focused={focused} />,
          tabBarIcon: ({ focused }) => <TabIcon glyph="Cu" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="schedule"
        options={{
          title: 'Schedule',
          tabBarLabel: ({ focused }) => <TabLabel label="Schedule" focused={focused} />,
          tabBarIcon: ({ focused }) => <TabIcon glyph="Sc" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="invoices"
        options={{
          title: 'Invoices',
          tabBarLabel: ({ focused }) => <TabLabel label="Invoices" focused={focused} />,
          tabBarIcon: ({ focused }) => <TabIcon glyph="In" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="more"
        options={{
          title: 'More',
          tabBarLabel: ({ focused }) => <TabLabel label="More" focused={focused} />,
          tabBarIcon: ({ focused }) => <TabIcon glyph="··" focused={focused} />,
        }}
      />
    </Tabs>
  );
}
