import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, Alert, Modal, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import colors from '../constants/colors';

const ManageClassesScreen = ({ navigation }) => {
    const [className, setClassName] = useState('');
    const [classes, setClasses] = useState([]);

    // Modals state
    const [editModalVisible, setEditModalVisible] = useState(false);
    const [subjectsModalVisible, setSubjectsModalVisible] = useState(false);
    const [selectedClass, setSelectedClass] = useState(null);

    // Edit Class State
    const [editClassName, setEditClassName] = useState('');

    // Subjects State
    const [subjectName, setSubjectName] = useState('');

    const fetchClasses = async () => {
        try {
            const storedClasses = await AsyncStorage.getItem('classes');
            if (storedClasses) {
                setClasses(JSON.parse(storedClasses));
            }
        } catch (error) {
            console.error('Failed to fetch classes', error);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchClasses();
        }, [])
    );

    const saveClassesToStorage = async (updatedClasses) => {
        try {
            await AsyncStorage.setItem('classes', JSON.stringify(updatedClasses));
            setClasses(updatedClasses);
        } catch (error) {
            Alert.alert('Error', 'Failed to save changes');
            console.error(error);
        }
    };

    const handleAddClass = async () => {
        if (!className.trim()) {
            Alert.alert('Error', 'Please enter a class name');
            return;
        }

        if (classes.some(c => c.name.toLowerCase() === className.trim().toLowerCase())) {
            Alert.alert('Error', 'Class already exists');
            return;
        }

        const newClass = {
            id: Date.now().toString(),
            name: className.trim(),
            subjects: [] // Initialize with empty subjects
        };

        const updatedClasses = [...classes, newClass];
        await saveClassesToStorage(updatedClasses);
        setClassName('');
    };

    const confirmDelete = (id) => {
        Alert.alert(
            'Delete Class',
            'Are you sure? This will delete the class structure. Student data might become orphaned.',
            [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Delete', style: 'destructive', onPress: () => deleteClass(id) },
            ]
        );
    };

    const deleteClass = async (id) => {
        const updatedClasses = classes.filter(c => c.id !== id);
        await saveClassesToStorage(updatedClasses);
    };

    // --- Edit Class Logic ---
    const openEditModal = (cls) => {
        setSelectedClass(cls);
        setEditClassName(cls.name);
        setEditModalVisible(true);
    };

    const handleUpdateClass = async () => {
        if (!editClassName.trim()) {
            Alert.alert('Error', 'Class name cannot be empty');
            return;
        }

        const updatedClasses = classes.map(c =>
            c.id === selectedClass.id ? { ...c, name: editClassName.trim() } : c
        );

        await saveClassesToStorage(updatedClasses);
        setEditModalVisible(false);
        setSelectedClass(null);
    };

    // --- Subject Logic ---
    const openSubjectsModal = (cls) => {
        setSelectedClass(cls);
        setSubjectsModalVisible(true);
        setSubjectName('');
    };

    const handleAddSubject = async () => {
        if (!subjectName.trim()) {
            Alert.alert('Error', 'Please enter a subject name');
            return;
        }

        const currentSubjects = selectedClass.subjects || [];
        if (currentSubjects.includes(subjectName.trim())) {
            Alert.alert('Error', 'Subject already exists in this class');
            return;
        }

        const updatedSubjects = [...currentSubjects, subjectName.trim()];
        const updatedClasses = classes.map(c =>
            c.id === selectedClass.id ? { ...c, subjects: updatedSubjects } : c
        );

        // Update local state immediately for the modal to reflect changes
        setSelectedClass({ ...selectedClass, subjects: updatedSubjects });
        await saveClassesToStorage(updatedClasses);
        setSubjectName('');
    };

    const handleDeleteSubject = async (sub) => {
        const updatedSubjects = selectedClass.subjects.filter(s => s !== sub);
        const updatedClasses = classes.map(c =>
            c.id === selectedClass.id ? { ...c, subjects: updatedSubjects } : c
        );

        setSelectedClass({ ...selectedClass, subjects: updatedSubjects });
        await saveClassesToStorage(updatedClasses);
    };

    const renderSubjectItem = ({ item }) => (
        <View style={styles.subjectItem}>
            <Text style={styles.subjectName}>{item}</Text>
            <TouchableOpacity onPress={() => handleDeleteSubject(item)}>
                <Text style={styles.deleteText}>Remove</Text>
            </TouchableOpacity>
        </View>
    );

    const renderItem = ({ item }) => (
        <View style={styles.classItem}>
            <View style={styles.classInfo}>
                <Text style={styles.className}>{item.name}</Text>
                <Text style={styles.classSubtext}>
                    {item.subjects && item.subjects.length > 0
                        ? `${item.subjects.length} Subjects`
                        : 'No Subjects'}
                </Text>
            </View>

            <View style={styles.actions}>
                <TouchableOpacity style={styles.actionButton} onPress={() => openSubjectsModal(item)}>
                    <Text style={styles.actionText}>Subjects</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionButton} onPress={() => openEditModal(item)}>
                    <Text style={styles.actionText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => confirmDelete(item.id)}>
                    <Text style={[styles.actionText, styles.deleteAction]}>Delete</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.inputContainer}>
                <TextInput
                    style={styles.input}
                    placeholder="New Class Name (e.g. Grade 10-A)"
                    value={className}
                    onChangeText={setClassName}
                    placeholderTextColor={colors.textSecondary}
                />
                <TouchableOpacity style={styles.addButton} onPress={handleAddClass}>
                    <Text style={styles.addButtonText}>Add Class</Text>
                </TouchableOpacity>
            </View>

            <Text style={styles.sectionTitle}>Existing Classes</Text>

            <FlatList
                data={classes}
                keyExtractor={(item) => item.id}
                renderItem={renderItem}
                contentContainerStyle={styles.listContainer}
                ListEmptyComponent={
                    <Text style={styles.emptyText}>No classes added yet.</Text>
                }
            />

            {/* Edit Class Modal */}
            <Modal
                visible={editModalVisible}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setEditModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Edit Class Name</Text>
                        <TextInput
                            style={styles.modalInput}
                            value={editClassName}
                            onChangeText={setEditClassName}
                        />
                        <View style={styles.modalActions}>
                            <TouchableOpacity onPress={() => setEditModalVisible(false)} style={styles.modalCancel}>
                                <Text style={styles.modalBtnText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={handleUpdateClass} style={styles.modalSave}>
                                <Text style={[styles.modalBtnText, { color: colors.white }]}>Update</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Manage Subjects Modal */}
            <Modal
                visible={subjectsModalVisible}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setSubjectsModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={[styles.modalContent, { maxHeight: '80%' }]}>
                        <Text style={styles.modalTitle}>Manage Subjects</Text>
                        <Text style={styles.modalSubtitle}>for {selectedClass?.name}</Text>

                        <View style={styles.subjectInputContainer}>
                            <TextInput
                                style={styles.subjectInput}
                                placeholder="Subject (e.g. Physics)"
                                value={subjectName}
                                onChangeText={setSubjectName}
                            />
                            <TouchableOpacity style={styles.addSubjectBtn} onPress={handleAddSubject}>
                                <Text style={styles.addSubjectText}>Add</Text>
                            </TouchableOpacity>
                        </View>

                        <FlatList
                            data={selectedClass?.subjects || []}
                            keyExtractor={(item) => item}
                            renderItem={renderSubjectItem}
                            style={{ marginTop: 10, marginBottom: 20 }}
                            ListEmptyComponent={<Text style={styles.emptyText}>No subjects yet.</Text>}
                        />

                        <TouchableOpacity onPress={() => setSubjectsModalVisible(false)} style={styles.closeBtn}>
                            <Text style={styles.closeBtnText}>Done</Text>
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
        padding: 20,
    },
    inputContainer: {
        backgroundColor: colors.white,
        padding: 15,
        borderRadius: 15,
        marginBottom: 20,
        elevation: 2,
    },
    input: {
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
        paddingVertical: 10,
        fontSize: 16,
        marginBottom: 15,
    },
    addButton: {
        backgroundColor: colors.primary,
        padding: 12,
        borderRadius: 10,
        alignItems: 'center',
    },
    addButtonText: {
        color: colors.white,
        fontWeight: 'bold',
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 10,
        marginLeft: 5,
    },
    listContainer: {
        paddingBottom: 20,
    },
    classItem: {
        backgroundColor: colors.white,
        padding: 15,
        borderRadius: 12,
        marginBottom: 10,
        elevation: 1,
    },
    classInfo: {
        marginBottom: 10,
    },
    className: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.text,
    },
    classSubtext: {
        fontSize: 14,
        color: colors.textSecondary,
    },
    actions: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        borderTopWidth: 1,
        borderTopColor: colors.border,
        paddingTop: 10,
        gap: 15,
    },
    actionText: {
        color: colors.primary,
        fontWeight: '600',
    },
    deleteAction: {
        color: colors.error,
    },
    emptyText: {
        textAlign: 'center',
        color: colors.textSecondary,
        fontStyle: 'italic',
    },

    // Modal Styles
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
    modalSubtitle: {
        fontSize: 14,
        color: colors.textSecondary,
        textAlign: 'center',
        marginBottom: 15,
    },
    modalInput: {
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 8,
        padding: 10,
        fontSize: 16,
        marginBottom: 20,
    },
    modalActions: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        gap: 15,
    },
    modalCancel: {
        padding: 10,
    },
    modalSave: {
        backgroundColor: colors.primary,
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 8,
    },
    modalBtnText: {
        fontSize: 16,
        fontWeight: 'bold',
    },

    // Subject Styles
    subjectInputContainer: {
        flexDirection: 'row',
        gap: 10,
        marginBottom: 10,
    },
    subjectInput: {
        flex: 1,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 8,
        padding: 10,
    },
    addSubjectBtn: {
        backgroundColor: colors.primary,
        justifyContent: 'center',
        paddingHorizontal: 15,
        borderRadius: 8,
    },
    addSubjectText: {
        color: colors.white,
        fontWeight: 'bold',
    },
    subjectItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    subjectName: {
        fontSize: 16,
        color: colors.text,
    },
    deleteText: {
        color: colors.error,
        fontWeight: 'bold',
    },
    closeBtn: {
        alignSelf: 'center',
        padding: 10,
    },
    closeBtnText: {
        color: colors.primary,
        fontSize: 16,
        fontWeight: 'bold',
    },
});

export default ManageClassesScreen;
