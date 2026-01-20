import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Alert, Modal, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import colors from '../constants/colors';

const StudentListScreen = () => {
    const [students, setStudents] = useState([]);

    // Edit Modal State
    const [editModalVisible, setEditModalVisible] = useState(false);
    const [classModalVisible, setClassModalVisible] = useState(false);
    const [editingStudent, setEditingStudent] = useState(null);
    const [editName, setEditName] = useState('');
    const [editRollNo, setEditRollNo] = useState('');
    const [editClass, setEditClass] = useState(null);

    const [availableClasses, setAvailableClasses] = useState([]);

    const fetchData = async () => {
        try {
            const [storedStudents, storedClasses] = await Promise.all([
                AsyncStorage.getItem('students'),
                AsyncStorage.getItem('classes')
            ]);

            if (storedStudents) setStudents(JSON.parse(storedStudents));
            if (storedClasses) setAvailableClasses(JSON.parse(storedClasses));
        } catch (error) {
            console.error('Failed to fetch data', error);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchData();
        }, [])
    );

    const confirmDelete = (id) => {
        Alert.alert(
            'Delete Student',
            'Are you sure you want to delete this student?',
            [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Delete', style: 'destructive', onPress: () => deleteStudent(id) },
            ]
        );
    };

    const deleteStudent = async (id) => {
        const updatedStudents = students.filter(student => student.id !== id);
        setStudents(updatedStudents);
        try {
            await AsyncStorage.setItem('students', JSON.stringify(updatedStudents));
        } catch (error) {
            console.error('Failed to delete student', error);
            Alert.alert('Error', 'Could not save changes');
        }
    };

    // --- Edit Student Logic ---
    const openEditModal = (student) => {
        setEditingStudent(student);
        setEditName(student.name);
        setEditRollNo(student.rollNo);
        // Find full class object for initial state if possible
        const cls = availableClasses.find(c => c.id === student.classId);
        setEditClass(cls || { id: student.classId, name: student.className });
        setEditModalVisible(true);
    };

    const saveEdit = async () => {
        if (!editName.trim() || !editRollNo.trim() || !editClass) {
            Alert.alert('Error', 'All fields are required');
            return;
        }

        const updatedStudents = students.map(s =>
            s.id === editingStudent.id
                ? { ...s, name: editName.trim(), rollNo: editRollNo.trim(), classId: editClass.id, className: editClass.name }
                : s
        );

        setStudents(updatedStudents);
        await AsyncStorage.setItem('students', JSON.stringify(updatedStudents));
        setEditModalVisible(false);
        setEditingStudent(null);
    };

    const renderItem = ({ item }) => (
        <View style={styles.studentCard}>
            <View style={styles.studentInfo}>
                <Text style={styles.studentName}>{item.name}</Text>
                <Text style={styles.studentRoll}>{item.className} | Roll No: {item.rollNo}</Text>
            </View>
            <View style={styles.actions}>
                <TouchableOpacity
                    style={styles.editButton}
                    onPress={() => openEditModal(item)}
                >
                    <Text style={styles.editText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => confirmDelete(item.id)}
                >
                    <Text style={styles.deleteText}>Delete</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    const renderClassItem = ({ item }) => (
        <TouchableOpacity
            style={styles.classItem}
            onPress={() => {
                setEditClass(item);
                setClassModalVisible(false);
            }}
        >
            <Text style={styles.classItemText}>{item.name}</Text>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container}>
            {students.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyText}>No students added yet.</Text>
                </View>
            ) : (
                <FlatList
                    data={students}
                    keyExtractor={(item) => item.id}
                    renderItem={renderItem}
                    contentContainerStyle={styles.listContainer}
                />
            )}

            {/* Edit Student Modal */}
            <Modal
                visible={editModalVisible}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setEditModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Edit Student</Text>

                        <Text style={styles.label}>Name</Text>
                        <TextInput
                            style={styles.input}
                            value={editName}
                            onChangeText={setEditName}
                        />

                        <Text style={styles.label}>Roll No</Text>
                        <TextInput
                            style={styles.input}
                            value={editRollNo}
                            onChangeText={setEditRollNo}
                        />

                        <Text style={styles.label}>Class</Text>
                        <TouchableOpacity
                            style={styles.dropdown}
                            onPress={() => setClassModalVisible(true)}
                        >
                            <Text style={styles.dropdownText}>{editClass ? editClass.name : 'Select Class'}</Text>
                        </TouchableOpacity>

                        <View style={styles.modalActions}>
                            <TouchableOpacity onPress={() => setEditModalVisible(false)} style={styles.cancelBtn}>
                                <Text style={styles.btnText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={saveEdit} style={styles.saveBtn}>
                                <Text style={[styles.btnText, { color: colors.white }]}>Save</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Class Selection Modal for Edit */}
            <Modal
                visible={classModalVisible}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setClassModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={[styles.modalContent, { maxHeight: '60%' }]}>
                        <Text style={styles.modalTitle}>Select Class</Text>
                        <FlatList
                            data={availableClasses}
                            keyExtractor={item => item.id}
                            renderItem={renderClassItem}
                        />
                        <TouchableOpacity onPress={() => setClassModalVisible(false)} style={styles.closeClassBtn}>
                            <Text style={styles.closeClassText}>Cancel</Text>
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
    listContainer: {
        padding: 20,
    },
    studentCard: {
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
        fontWeight: 'bold',
        color: colors.text,
    },
    studentRoll: {
        fontSize: 14,
        color: colors.textSecondary,
        marginTop: 2,
    },
    actions: {
        flexDirection: 'row',
        gap: 10,
    },
    editButton: {
        backgroundColor: colors.secondary,
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 6,
    },
    editText: {
        color: colors.white,
        fontSize: 12,
        fontWeight: 'bold',
    },
    deleteButton: {
        backgroundColor: colors.error,
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 6,
    },
    deleteText: {
        color: colors.white,
        fontSize: 12,
        fontWeight: 'bold',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyText: {
        fontSize: 16,
        color: colors.textSecondary,
    },

    // Modal
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        padding: 20,
    },
    modalContent: {
        backgroundColor: colors.white,
        borderRadius: 15,
        padding: 20,
        elevation: 5,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 15,
        textAlign: 'center',
    },
    label: {
        fontSize: 14,
        color: colors.textSecondary,
        marginBottom: 5,
        marginLeft: 2,
    },
    input: {
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 8,
        padding: 10,
        marginBottom: 15,
        fontSize: 16,
    },
    dropdown: {
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 8,
        padding: 12,
        marginBottom: 20,
    },
    dropdownText: {
        fontSize: 16,
        color: colors.text,
    },
    modalActions: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        gap: 15,
    },
    cancelBtn: {
        padding: 10,
    },
    saveBtn: {
        backgroundColor: colors.primary,
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 8,
    },
    btnText: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    classItem: {
        padding: 15,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    classItemText: {
        fontSize: 16,
    },
    closeClassBtn: {
        marginTop: 15,
        alignSelf: 'center',
        padding: 10,
    },
    closeClassText: {
        color: colors.error,
        fontWeight: 'bold',
    }
});

export default StudentListScreen;
