/**
 * PharmaShop - Prescription Upload Screen
 */

import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Image,
    Alert,
    ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { router } from 'expo-router';

import { lightTheme } from '@/constants/Colors';
import { spacing, borderRadius, typography, shadows } from '@/constants/Theme';
import { Button } from '@/components/ui/Button';

interface UploadedFile {
    uri: string;
    name: string;
    type: 'image' | 'pdf';
}

export default function PrescriptionUploadScreen() {
    const [uploadedFile, setUploadedFile] = useState<UploadedFile | null>(null);
    const [isUploading, setIsUploading] = useState(false);

    const pickImage = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (status !== 'granted') {
            Alert.alert(
                'Permission Required',
                'Please grant access to your photo library to upload prescriptions.'
            );
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            quality: 0.8,
        });

        if (!result.canceled && result.assets[0]) {
            setUploadedFile({
                uri: result.assets[0].uri,
                name: 'Prescription Image',
                type: 'image',
            });
        }
    };

    const takePhoto = async () => {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();

        if (status !== 'granted') {
            Alert.alert(
                'Permission Required',
                'Please grant camera access to take a photo of your prescription.'
            );
            return;
        }

        const result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            quality: 0.8,
        });

        if (!result.canceled && result.assets[0]) {
            setUploadedFile({
                uri: result.assets[0].uri,
                name: 'Prescription Photo',
                type: 'image',
            });
        }
    };

    const pickDocument = async () => {
        try {
            const result = await DocumentPicker.getDocumentAsync({
                type: 'application/pdf',
                copyToCacheDirectory: true,
            });

            if (!result.canceled && result.assets[0]) {
                setUploadedFile({
                    uri: result.assets[0].uri,
                    name: result.assets[0].name || 'Prescription PDF',
                    type: 'pdf',
                });
            }
        } catch (error) {
            console.error('Document picker error:', error);
        }
    };

    const handleUpload = async () => {
        if (!uploadedFile) {
            Alert.alert('No File Selected', 'Please select a prescription file to upload.');
            return;
        }

        setIsUploading(true);

        // Simulate upload
        await new Promise(resolve => setTimeout(resolve, 2000));

        setIsUploading(false);

        Alert.alert(
            'Upload Successful',
            'Your prescription has been submitted for verification. You will be notified once it is approved.',
            [
                {
                    text: 'OK',
                    onPress: () => router.back(),
                },
            ]
        );
    };

    const removeFile = () => {
        setUploadedFile(null);
    };

    return (
        <SafeAreaView style={styles.container} edges={['bottom']}>
            <ScrollView
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >
                {/* Info Card */}
                <View style={styles.infoCard}>
                    <MaterialCommunityIcons name="information" size={24} color={lightTheme.info} />
                    <View style={styles.infoContent}>
                        <Text style={styles.infoTitle}>Prescription Guidelines</Text>
                        <Text style={styles.infoText}>
                            • Upload a clear, readable image or PDF{'\n'}
                            • Ensure all details are visible{'\n'}
                            • Prescriptions must be dated within 6 months{'\n'}
                            • Doctor's name and signature must be visible
                        </Text>
                    </View>
                </View>

                {/* Upload Area */}
                {!uploadedFile ? (
                    <View style={styles.uploadSection}>
                        <Text style={styles.sectionTitle}>Upload Prescription</Text>

                        <TouchableOpacity style={styles.uploadOption} onPress={takePhoto}>
                            <View style={[styles.uploadIcon, { backgroundColor: '#DCFCE7' }]}>
                                <MaterialCommunityIcons name="camera" size={28} color="#059669" />
                            </View>
                            <View style={styles.uploadOptionContent}>
                                <Text style={styles.uploadOptionTitle}>Take Photo</Text>
                                <Text style={styles.uploadOptionSubtitle}>
                                    Capture your prescription with camera
                                </Text>
                            </View>
                            <MaterialCommunityIcons name="chevron-right" size={24} color={lightTheme.textMuted} />
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.uploadOption} onPress={pickImage}>
                            <View style={[styles.uploadIcon, { backgroundColor: '#DBEAFE' }]}>
                                <MaterialCommunityIcons name="image" size={28} color="#2563EB" />
                            </View>
                            <View style={styles.uploadOptionContent}>
                                <Text style={styles.uploadOptionTitle}>Choose from Gallery</Text>
                                <Text style={styles.uploadOptionSubtitle}>
                                    Select an existing photo
                                </Text>
                            </View>
                            <MaterialCommunityIcons name="chevron-right" size={24} color={lightTheme.textMuted} />
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.uploadOption} onPress={pickDocument}>
                            <View style={[styles.uploadIcon, { backgroundColor: '#FEE2E2' }]}>
                                <MaterialCommunityIcons name="file-pdf-box" size={28} color="#DC2626" />
                            </View>
                            <View style={styles.uploadOptionContent}>
                                <Text style={styles.uploadOptionTitle}>Upload PDF</Text>
                                <Text style={styles.uploadOptionSubtitle}>
                                    Select a PDF document
                                </Text>
                            </View>
                            <MaterialCommunityIcons name="chevron-right" size={24} color={lightTheme.textMuted} />
                        </TouchableOpacity>
                    </View>
                ) : (
                    <View style={styles.previewSection}>
                        <Text style={styles.sectionTitle}>Preview</Text>

                        <View style={styles.previewCard}>
                            {uploadedFile.type === 'image' ? (
                                <Image source={{ uri: uploadedFile.uri }} style={styles.previewImage} />
                            ) : (
                                <View style={styles.pdfPreview}>
                                    <MaterialCommunityIcons name="file-pdf-box" size={64} color="#DC2626" />
                                    <Text style={styles.pdfName}>{uploadedFile.name}</Text>
                                </View>
                            )}

                            <TouchableOpacity style={styles.removeButton} onPress={removeFile}>
                                <MaterialCommunityIcons name="close" size={20} color="#FFFFFF" />
                            </TouchableOpacity>
                        </View>

                        <TouchableOpacity style={styles.changeFileButton} onPress={removeFile}>
                            <MaterialCommunityIcons name="refresh" size={18} color={lightTheme.primary} />
                            <Text style={styles.changeFileText}>Choose a different file</Text>
                        </TouchableOpacity>
                    </View>
                )}
            </ScrollView>

            {/* Submit Button */}
            <View style={styles.bottomBar}>
                <Button
                    title={isUploading ? 'Uploading...' : 'Submit Prescription'}
                    onPress={handleUpload}
                    disabled={!uploadedFile || isUploading}
                    loading={isUploading}
                    fullWidth
                    icon={
                        !isUploading && (
                            <MaterialCommunityIcons name="cloud-upload" size={20} color="#FFFFFF" />
                        )
                    }
                />
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: lightTheme.background,
    },
    content: {
        padding: spacing.lg,
        paddingBottom: spacing['3xl'],
    },
    infoCard: {
        flexDirection: 'row',
        backgroundColor: '#E0F2FE',
        borderRadius: borderRadius.lg,
        padding: spacing.md,
        marginBottom: spacing.xl,
    },
    infoContent: {
        flex: 1,
        marginLeft: spacing.md,
    },
    infoTitle: {
        fontSize: typography.fontSize.sm,
        fontWeight: typography.fontWeight.bold,
        color: '#0369A1',
        marginBottom: spacing.xs,
    },
    infoText: {
        fontSize: typography.fontSize.xs,
        color: '#0369A1',
        lineHeight: 18,
    },
    uploadSection: {},
    sectionTitle: {
        fontSize: typography.fontSize.lg,
        fontWeight: typography.fontWeight.bold,
        color: lightTheme.text,
        marginBottom: spacing.md,
    },
    uploadOption: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: lightTheme.surface,
        borderRadius: borderRadius.lg,
        padding: spacing.md,
        marginBottom: spacing.md,
        ...shadows.sm,
    },
    uploadIcon: {
        width: 56,
        height: 56,
        borderRadius: borderRadius.lg,
        justifyContent: 'center',
        alignItems: 'center',
    },
    uploadOptionContent: {
        flex: 1,
        marginLeft: spacing.md,
    },
    uploadOptionTitle: {
        fontSize: typography.fontSize.base,
        fontWeight: typography.fontWeight.semibold,
        color: lightTheme.text,
    },
    uploadOptionSubtitle: {
        fontSize: typography.fontSize.sm,
        color: lightTheme.textSecondary,
        marginTop: 2,
    },
    previewSection: {},
    previewCard: {
        backgroundColor: lightTheme.surface,
        borderRadius: borderRadius.lg,
        overflow: 'hidden',
        position: 'relative',
        ...shadows.md,
    },
    previewImage: {
        width: '100%',
        height: 300,
        resizeMode: 'contain',
        backgroundColor: '#F3F4F6',
    },
    pdfPreview: {
        height: 200,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F3F4F6',
    },
    pdfName: {
        fontSize: typography.fontSize.sm,
        color: lightTheme.text,
        marginTop: spacing.sm,
    },
    removeButton: {
        position: 'absolute',
        top: spacing.md,
        right: spacing.md,
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    changeFileButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: spacing.md,
        padding: spacing.md,
    },
    changeFileText: {
        fontSize: typography.fontSize.sm,
        color: lightTheme.primary,
        fontWeight: typography.fontWeight.medium,
        marginLeft: spacing.xs,
    },
    bottomBar: {
        padding: spacing.base,
        backgroundColor: lightTheme.surface,
        borderTopWidth: 1,
        borderTopColor: lightTheme.border,
    },
});
