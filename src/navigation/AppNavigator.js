import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import DashboardScreen from '../screens/DashboardScreen';
import StudentListScreen from '../screens/StudentListScreen';
import AddStudentScreen from '../screens/AddStudentScreen';
import AttendanceScreen from '../screens/AttendanceScreen';
import colors from '../constants/colors';

import GetStartedScreen from '../screens/GetStartedScreen';
import LoginScreen from '../screens/LoginScreen';

import ManageClassesScreen from '../screens/ManageClassesScreen';

const Stack = createNativeStackNavigator();

const AppNavigator = () => {
    return (
        <NavigationContainer>
            <Stack.Navigator
                initialRouteName="GetStarted"
                screenOptions={{
                    headerStyle: { backgroundColor: colors.primary },
                    headerTintColor: colors.white,
                    headerTitleStyle: { fontWeight: 'bold' },
                }}
            >
                <Stack.Screen name="GetStarted" component={GetStartedScreen} options={{ headerShown: false }} />
                <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
                <Stack.Screen name="Dashboard" component={DashboardScreen} options={{ title: 'Attendance App', headerLeft: null }} />
                <Stack.Screen name="ManageClasses" component={ManageClassesScreen} options={{ title: 'Manage Classes' }} />
                <Stack.Screen name="StudentList" component={StudentListScreen} options={{ title: 'Students' }} />
                <Stack.Screen name="AddStudent" component={AddStudentScreen} options={{ title: 'Add New Student' }} />
                <Stack.Screen name="Attendance" component={AttendanceScreen} options={{ title: 'Mark Attendance' }} />
            </Stack.Navigator>
        </NavigationContainer>
    );
};

export default AppNavigator;
