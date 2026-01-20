import React, { useState, useCallback } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, Modal, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import colors from '../constants/colors';

const AddStudentScreen = ({ navigation }) => {
    const [name, setName] = useState('');
    const [rollNo, setRollNo] = useState('');
    const [selectedClass, setSelectedClass] = useState(null);
    const [classes, setClasses] = useState([]);
    const [modalVisible, setModalVisible] = useState(false);

    const fetchClasses = async () => {
        try {
            const storedClasses = await AsyncStorage.getItem('classes');
            if (storedClasses) {
                setClasses(JSON.parse(storedClasses));
            }
        } catch (e) {
            console.error(e);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchClasses();
        }, [])
    );

    const handleAddStudent = async () => {
        if (!name.trim() || !rollNo.trim() || !selectedClass) {
            Alert.alert('Error', 'Please enter Name, Roll Number, and select a Class');
            return;
        }

        const newStudent = {
            id: Date.now().toString(),
            name: name.trim(),
            rollNo: rollNo.trim(),
            classId: selectedClass.id,
            className: selectedClass.name,
        };

        try {
            const existingStudentsJson = await AsyncStorage.getItem('students');
            const existingStudents = existingStudentsJson ? JSON.parse(existingStudentsJson) : [];

            const isDuplicate = existingStudents.some(s => s.rollNo === newStudent.rollNo && s.classId === newStudent.classId);
            if (isDuplicate) {
                Alert.alert('Error', 'Student with this Roll Number already exists in this class');
                return;
            }

            const updatedStudents = [...existingStudents, newStudent];
            await AsyncStorage.setItem('students', JSON.stringify(updatedStudents));

            Alert.alert('Success', 'Student added successfully', [
                { text: 'OK', onPress: () => navigation.goBack() }
            ]);

            setName('');
            setRollNo('');
            setSelectedClass(null);
        } catch (error) {
            Alert.alert('Error', 'Failed to save student');
            console.error(error);
        }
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
            <View style={styles.formContainer}>

                <Text style={styles.label}>Select Class/Batch</Text>
                <TouchableOpacity style={styles.dropdown} onPress={() => setModalVisible(true)}>
                    <Text style={[styles.dropdownText, !selectedClass && { color: colors.textSecondary }]}>
                        {selectedClass ? selectedClass.name : 'Select a Class...'}
                    </Text>
                </TouchableOpacity>

                <Text style={styles.label}>Student Name</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Enter full name"
                    value={name}
                    onChangeText={setName}
                    placeholderTextColor={colors.textSecondary}
                />

                <Text style={styles.label}>Roll Number / ID</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Enter roll number"
                    value={rollNo}
                    onChangeText={setRollNo}
                    keyboardType="numeric"
                    placeholderTextColor={colors.textSecondary}
                />

                <TouchableOpacity
                    style={styles.submitButton}
                    onPress={handleAddStudent}
                >
                    <Text style={styles.submitButtonText}>Add Student</Text>
                </TouchableOpacity>
            </View>

            {/* Class Selector Modal */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalContainer}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Select Class</Text>
                        {classes.length === 0 ? (
                            <Text style={styles.emptyText}>No classes found. Please add a class from Dashboard first.</Text>
                        ) : (
                            <FlatList
                                data={classes}
                                keyExtractor={item => item.id}
                                renderItem={renderClassItem}
                            />
                        )}
                        <TouchableOpacity style={styles.closeButton} onPress={() => setModalVisible(false)}>
                            <Text style={styles.closeButtonText}>Close</Text>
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
    formContainer: {
        padding: 20,
        marginTop: 20,
    },
    label: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.text,
        marginBottom: 8,
        marginLeft: 4,
    },
    input: {
        backgroundColor: colors.white,
        padding: 15,
        borderRadius: 12,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: colors.border,
        fontSize: 16,
        color: colors.text,
    },
    dropdown: {
        backgroundColor: colors.white,
        padding: 15,
        borderRadius: 12,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: colors.border,
    },
    dropdownText: {
        fontSize: 16,
        color: colors.text,
    },
    submitButton: {
        backgroundColor: colors.primary,
        padding: 18,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 10,
        shadowColor: colors.shadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    submitButtonText: {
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
    emptyText: {
        textAlign: 'center',
        marginTop: 20,
        marginBottom: 20,
        color: colors.textSecondary,
    }
});

export default AddStudentScreen;
