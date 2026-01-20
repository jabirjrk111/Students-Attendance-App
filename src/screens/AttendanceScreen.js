import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Alert, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import colors from '../constants/colors';

const AttendanceScreen = ({ navigation }) => {
    const [students, setStudents] = useState([]);
    const [filteredStudents, setFilteredStudents] = useState([]);
    const [attendance, setAttendance] = useState({});
    const [currentDate, setCurrentDate] = useState(new Date().toISOString().split('T')[0]);

    const [classes, setClasses] = useState([]);
    const [selectedClass, setSelectedClass] = useState(null);

    // Subject State
    const [subjects, setSubjects] = useState([]);
    const [selectedSubject, setSelectedSubject] = useState(null);

    const [modalVisible, setModalVisible] = useState(true);

    const fetchData = async () => {
        try {
            const [storedStudents, storedClasses] = await Promise.all([
                AsyncStorage.getItem('students'),
                AsyncStorage.getItem('classes')
            ]);

            if (storedStudents) setStudents(JSON.parse(storedStudents));
            if (storedClasses) setClasses(JSON.parse(storedClasses));

        } catch (error) {
            console.error('Failed to fetch data', error);
        }
    };

    const loadAttendance = async () => {
        // Requires Class, Date, and Subject (if class has subjects)
        if (!selectedClass) return;

        // Determine storage key
        // If subject is selected: attendance_YYYY-MM-DD_CLASSID_SUBJECT
        // If no subject (generic): attendance_YYYY-MM-DD_CLASSID

        let key = `attendance_${currentDate}_${selectedClass.id}`;
        if (selectedSubject) {
            key += `_${selectedSubject}`;
        }

        try {
            const storedAttendance = await AsyncStorage.getItem(key);
            if (storedAttendance) {
                setAttendance(JSON.parse(storedAttendance));
            } else {
                setAttendance({});
            }
        } catch (error) {
            console.error('Failed to load attendance', error);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchData();
            selectedClass ? setModalVisible(false) : setModalVisible(true);
        }, [])
    );

    // Logic to handle selection changes and reloading attendance
    useEffect(() => {
        if (selectedClass) {
            // Filter students
            const filtered = students.filter(s => s.classId === selectedClass.id);
            setFilteredStudents(filtered);

            // Update available subjects
            setSubjects(selectedClass.subjects || []);

            // Reset subject if switching classes, unless it matches (unlikely needed, just reset)
            // We can default to first subject if available, or force user to select:
            if (selectedClass.subjects && selectedClass.subjects.length > 0) {
                setSelectedSubject(null); // User must pick subject
            } else {
                setSelectedSubject('General'); // Default for classes with no subjects
            }
        } else {
            setFilteredStudents([]);
            setSubjects([]);
        }
    }, [selectedClass, students]);

    useEffect(() => {
        if (selectedClass) {
            loadAttendance();
        }
    }, [selectedClass, selectedSubject, currentDate]);

    const markAttendance = (studentId, status) => {
        setAttendance(prev => ({
            ...prev,
            [studentId]: status
        }));
    };

    const saveAttendance = async () => {
        if (subjects.length > 0 && !selectedSubject) {
            Alert.alert('Error', 'Please select a subject first');
            return;
        }

        try {
            let key = `attendance_${currentDate}_${selectedClass.id}`;
            if (selectedSubject) {
                key += `_${selectedSubject}`;
            }

            await AsyncStorage.setItem(key, JSON.stringify(attendance));
            Alert.alert('Success', 'Attendance saved successfully', [
                { text: 'OK', onPress: () => navigation.goBack() }
            ]);
        } catch (error) {
            Alert.alert('Error', 'Failed to save attendance');
            console.error(error);
        }
    };

    const renderItem = ({ item }) => {
        const status = attendance[item.id];

        return (
            <View style={styles.studentRow}>
                <View style={styles.studentInfo}>
                    <Text style={styles.studentName}>{item.name}</Text>
                    <Text style={styles.studentRoll}>{item.rollNo}</Text>
                </View>
                <View style={styles.statusContainer}>
                    <TouchableOpacity
                        style={[styles.statusBtn, status === 'Present' && styles.statusBtnPresent]}
                        onPress={() => markAttendance(item.id, 'Present')}
                    >
                        <Text style={[styles.statusText, status === 'Present' && styles.statusTextSelected]}>P</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.statusBtn, status === 'Absent' && styles.statusBtnAbsent]}
                        onPress={() => markAttendance(item.id, 'Absent')}
                    >
                        <Text style={[styles.statusText, status === 'Absent' && styles.statusTextSelected]}>A</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.statusBtn, status === 'Late' && styles.statusBtnLate]}
                        onPress={() => markAttendance(item.id, 'Late')}
                    >
                        <Text style={[styles.statusText, status === 'Late' && styles.statusTextSelected]}>L</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    };

    const renderClassItem = ({ item }) => (
        <TouchableOpacity
            style={styles.modalItem}
            onPress={() => {
                setSelectedClass(item);
                setModalVisible(false);
            }}
        >
            <Text style={styles.modalItemText}>{item.name}</Text>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <View>
                    <Text style={styles.dateText}>Date: {currentDate}</Text>
                    {selectedClass && <Text style={styles.classText}>Class: {selectedClass.name}</Text>}
                </View>
                <TouchableOpacity onPress={() => setModalVisible(true)} style={styles.changeClassBtn}>
                    <Text style={styles.changeClassText}>Change Class</Text>
                </TouchableOpacity>
            </View>

            {/* Subject Selector (Horizontal Scroll) */}
            {selectedClass && subjects.length > 0 && (
                <View style={styles.subjectContainer}>
                    <Text style={styles.subjectLabel}>Subject:</Text>
                    <FlatList
                        data={subjects}
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        keyExtractor={item => item}
                        renderItem={({ item }) => (
                            <TouchableOpacity
                                style={[styles.subjectChip, selectedSubject === item && styles.subjectChipSelected]}
                                onPress={() => setSelectedSubject(item)}
                            >
                                <Text style={[styles.subjectChipText, selectedSubject === item && styles.subjectChipTextSelected]}>
                                    {item}
                                </Text>
                            </TouchableOpacity>
                        )}
                    />
                </View>
            )}

            {!selectedClass ? (
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyText}>Please select a class to mark attendance.</Text>
                    <TouchableOpacity style={styles.selectClassBtn} onPress={() => setModalVisible(true)}>
                        <Text style={styles.selectClassBtnText}>Select Class</Text>
                    </TouchableOpacity>
                </View>
            ) : filteredStudents.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyText}>No students found in {selectedClass.name}.</Text>
                </View>
            ) : (subjects.length > 0 && !selectedSubject) ? (
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyText}>Please select a subject above to load attendance.</Text>
                </View>
            ) : (
                <FlatList
                    data={filteredStudents}
                    keyExtractor={(item) => item.id}
                    renderItem={renderItem}
                    contentContainerStyle={styles.listContainer}
                />
            )}

            {selectedClass && filteredStudents.length > 0 && (
                (!subjects.length || selectedSubject) && (
                    <View style={styles.footer}>
                        <TouchableOpacity style={styles.saveButton} onPress={saveAttendance}>
                            <Text style={styles.saveButtonText}>Save Attendance</Text>
                        </TouchableOpacity>
                    </View>
                )
            )}

            {/* Class Selector Modal */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => {
                    if (!selectedClass) navigation.goBack();
                    else setModalVisible(false);
                }}
            >
                <View style={styles.modalContainer}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Select Class</Text>
                        {classes.length === 0 ? (
                            <Text style={styles.emptyModalText}>No classes available.</Text>
                        ) : (
                            <FlatList
                                data={classes}
                                keyExtractor={item => item.id}
                                renderItem={renderClassItem}
                            />
                        )}
                        <TouchableOpacity style={styles.closeButton} onPress={() => {
                            if (!selectedClass) navigation.goBack();
                            else setModalVisible(false);
                        }}>
                            <Text style={styles.closeButtonText}>{selectedClass ? 'Close' : 'Cancel'}</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    header: {
        padding: 15,
        backgroundColor: colors.white,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    dateText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.primary,
    },
    classText: {
        fontSize: 14,
        color: colors.textSecondary,
    },
    changeClassBtn: {
        padding: 8,
        backgroundColor: '#EEF2FF',
        borderRadius: 8,
    },
    changeClassText: {
        color: colors.primary,
        fontWeight: 'bold',
        fontSize: 12,
    },
    subjectContainer: {
        backgroundColor: colors.white,
        paddingVertical: 10,
        paddingHorizontal: 15,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
        flexDirection: 'row',
        alignItems: 'center',
    },
    subjectLabel: {
        fontWeight: 'bold',
        marginRight: 10,
        color: colors.text,
    },
    subjectChip: {
        backgroundColor: '#F3F4F6',
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 20,
        marginRight: 8,
        borderWidth: 1,
        borderColor: 'transparent',
    },
    subjectChipSelected: {
        backgroundColor: '#EEF2FF',
        borderColor: colors.primary,
    },
    subjectChipText: {
        color: colors.text,
        fontSize: 14,
    },
    subjectChipTextSelected: {
        color: colors.primary,
        fontWeight: 'bold',
    },
    listContainer: {
        padding: 20,
        paddingBottom: 100,
    },
    studentRow: {
        backgroundColor: colors.white,
        padding: 15,
        borderRadius: 10,
        marginBottom: 10,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        shadowColor: colors.shadow,
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    studentInfo: {
        flex: 1,
    },
    studentName: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.text,
    },
    studentRoll: {
        fontSize: 14,
        color: colors.textSecondary,
    },
    statusContainer: {
        flexDirection: 'row',
        gap: 10,
    },
    statusBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: colors.border,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F9FAFB',
    },
    statusBtnPresent: {
        backgroundColor: colors.success,
        borderColor: colors.success,
    },
    statusBtnAbsent: {
        backgroundColor: colors.error,
        borderColor: colors.error,
    },
    statusBtnLate: {
        backgroundColor: '#FBBF24',
        borderColor: '#FBBF24',
    },
    statusText: {
        fontSize: 14,
        fontWeight: 'bold',
        color: colors.textSecondary,
    },
    statusTextSelected: {
        color: colors.white,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    emptyText: {
        fontSize: 16,
        color: colors.textSecondary,
        textAlign: 'center',
        marginBottom: 20,
    },
    selectClassBtn: {
        backgroundColor: colors.primary,
        padding: 15,
        borderRadius: 12,
    },
    selectClassBtnText: {
        color: colors.white,
        fontWeight: 'bold',
    },
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: 20,
        backgroundColor: colors.white,
        borderTopWidth: 1,
        borderTopColor: colors.border,
    },
    saveButton: {
        backgroundColor: colors.primary,
        padding: 15,
        borderRadius: 12,
        alignItems: 'center',
    },
    saveButtonText: {
        color: colors.white,
        fontSize: 18,
        fontWeight: 'bold',
    },
    modalContainer: {
        flex: 1,
        justifyContent: 'flex-end',
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    modalContent: {
        backgroundColor: colors.white,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 20,
        maxHeight: '70%',
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 15,
        textAlign: 'center',
    },
    modalItem: {
        padding: 15,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    modalItemText: {
        fontSize: 16,
        color: colors.text,
    },
    closeButton: {
        marginTop: 20,
        padding: 15,
        backgroundColor: colors.border,
        borderRadius: 10,
        alignItems: 'center',
    },
    closeButtonText: {
        fontWeight: 'bold',
        color: colors.text,
    },
    emptyModalText: {
        textAlign: 'center',
        color: colors.textSecondary,
        marginVertical: 20,
    }
});

export default AttendanceScreen;
