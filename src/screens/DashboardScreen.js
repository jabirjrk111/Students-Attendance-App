import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useIsFocused } from '@react-navigation/native';
import colors from '../constants/colors';

const DashboardScreen = ({ navigation }) => {
    const [totalStudents, setTotalStudents] = useState(0);
    const isFocused = useIsFocused();

    useEffect(() => {
        if (isFocused) {
            loadStats();
        }
    }, [isFocused]);

    const loadStats = async () => {
        try {
            const storedStudents = await AsyncStorage.getItem('students');
            if (storedStudents) {
                setTotalStudents(JSON.parse(storedStudents).length);
            }
        } catch (e) {
            console.error(e);
        }
    };

    const navigateTo = (screen) => {
        navigation.navigate(screen);
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={colors.primary} />
            <View style={styles.headerBackground} />

            <SafeAreaView style={styles.safeArea}>
                <View style={styles.header}>
                    <View>
                        <Text style={styles.greeting}>Hello, Admin</Text>
                        <Text style={styles.date}>{new Date().toDateString()}</Text>
                    </View>
                    <View style={styles.profileIcon}>
                        <Text style={styles.profileInitials}>A</Text>
                    </View>
                </View>

                <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>

                    <View style={styles.statsCard}>
                        <View style={styles.statItem}>
                            <Text style={styles.statNumber}>{totalStudents}</Text>
                            <Text style={styles.statLabel}>Students</Text>
                        </View>
                        <View style={styles.divider} />
                        <View style={styles.statItem}>
                            <Text style={styles.statNumber}>--</Text>
                            <Text style={styles.statLabel}>Attendance</Text>
                        </View>
                    </View>

                    <Text style={styles.sectionTitle}>Quick Actions</Text>

                    <View style={styles.grid}>
                        <TouchableOpacity
                            style={[styles.card, styles.cardPrimary]}
                            onPress={() => navigateTo('Attendance')}
                            activeOpacity={0.9}
                        >
                            <View style={styles.iconCircle}>
                                <Text style={styles.iconText}>📝</Text>
                            </View>
                            <View>
                                <Text style={styles.cardTitle}>Mark Attendance</Text>
                                <Text style={styles.cardSubtitle}>Record daily status</Text>
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.card, styles.cardSecondary]}
                            onPress={() => navigateTo('StudentList')}
                            activeOpacity={0.9}
                        >
                            <View style={[styles.iconCircle, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
                                <Text style={styles.iconText}>👥</Text>
                            </View>
                            <View>
                                <Text style={styles.cardTitle}>Students</Text>
                                <Text style={styles.cardSubtitle}>View & manage list</Text>
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.card, styles.cardAccent]}
                            onPress={() => navigateTo('AddStudent')}
                            activeOpacity={0.9}
                        >
                            <View style={[styles.iconCircle, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
                                <Text style={styles.iconText}>➕</Text>
                            </View>
                            <View>
                                <Text style={styles.cardTitle}>Add Student</Text>
                                <Text style={styles.cardSubtitle}>Register new</Text>
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.card, { backgroundColor: colors.text }]}
                            onPress={() => navigateTo('ManageClasses')}
                            activeOpacity={0.9}
                        >
                            <View style={[styles.iconCircle, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
                                <Text style={styles.iconText}>🏫</Text>
                            </View>
                            <View>
                                <Text style={styles.cardTitle}>Classes</Text>
                                <Text style={styles.cardSubtitle}>Manage batches</Text>
                            </View>
                        </TouchableOpacity>
                    </View>

                </ScrollView>
            </SafeAreaView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8F9FE', // Very light blue-grey
    },
    headerBackground: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 180,
        backgroundColor: colors.primary,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
    },
    safeArea: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 25,
        paddingTop: 10,
        marginBottom: 20,
    },
    greeting: {
        fontSize: 24,
        fontWeight: 'bold',
        color: colors.white,
    },
    date: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.8)',
        marginTop: 5,
    },
    profileIcon: {
        width: 45,
        height: 45,
        backgroundColor: 'rgba(255,255,255,0.2)',
        borderRadius: 22.5,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.3)',
    },
    profileInitials: {
        color: colors.white,
        fontWeight: 'bold',
        fontSize: 18,
    },
    scrollContainer: {
        paddingHorizontal: 25,
        paddingBottom: 30,
    },
    statsCard: {
        backgroundColor: colors.white,
        borderRadius: 20,
        padding: 20,
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        marginBottom: 30,
        shadowColor: colors.shadow,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.08,
        shadowRadius: 20,
        elevation: 5,
    },
    statItem: {
        alignItems: 'center',
        flex: 1,
    },
    statNumber: {
        fontSize: 28,
        fontWeight: 'bold',
        color: colors.primary,
    },
    statLabel: {
        fontSize: 14,
        color: colors.textSecondary,
        marginTop: 5,
        fontWeight: '500',
    },
    divider: {
        width: 1,
        height: 40,
        backgroundColor: colors.border,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: colors.text,
        marginBottom: 15,
    },
    grid: {
        gap: 15,
    },
    card: {
        padding: 20,
        borderRadius: 20,
        marginBottom: 5, // space for shadow
        shadowColor: colors.shadow,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 4,
        flexDirection: 'row',
        alignItems: 'center',
    },
    cardPrimary: {
        backgroundColor: colors.primary,
    },
    cardSecondary: {
        backgroundColor: colors.white,
    },
    cardAccent: {
        backgroundColor: colors.white,
    },

    // Dynamic styles handling
    iconCircle: {
        width: 50,
        height: 50,
        borderRadius: 15,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
    },
    iconText: {
        fontSize: 24,
    },
    cardTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.white,
        marginBottom: 2,
    },
    cardSubtitle: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.8)',
    },
});

// Override styles for non-primary cards to handle text colors
const cardBase = styles.card;
styles.cardSecondary = {
    ...cardBase,
    backgroundColor: colors.secondary,
};
styles.cardAccent = {
    ...cardBase,
    backgroundColor: colors.accent,
};

export default DashboardScreen;
