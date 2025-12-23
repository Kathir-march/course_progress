import { Redirect } from 'expo-router';
import React from 'react';

export default function TabIndex(): JSX.Element {
	return <Redirect href="/(tabs)/dashboard" />;
}

