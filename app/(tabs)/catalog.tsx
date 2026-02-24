/**
 * PharmaShop - Product Catalog Screen
 */

import React, { useState, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    TextInput,
    Modal,
    ScrollView,
    Dimensions,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';

import { lightTheme, categoryColors } from '@/constants/Colors';
import { spacing, borderRadius, typography, shadows } from '@/constants/Theme';
import { products, categories, searchProducts, getProductsByCategory } from '@/data/mockData';
import { ProductCard } from '@/components/product/ProductCard';
import { Product, ProductCategory } from '@/types';

const { width: screenWidth } = Dimensions.get('window');

type SortOption = 'default' | 'price-low' | 'price-high' | 'name' | 'rating';

export default function CatalogScreen() {
    const params = useLocalSearchParams<{ category?: string; search?: string }>();

    const [searchQuery, setSearchQuery] = useState(params.search || '');
    const [selectedCategory, setSelectedCategory] = useState<string | null>(params.category || null);
    const [sortBy, setSortBy] = useState<SortOption>('default');
    const [showFilters, setShowFilters] = useState(false);
    const [prescriptionOnly, setPrescriptionOnly] = useState(false);
    const [inStockOnly, setInStockOnly] = useState(false);

    const filteredProducts = useMemo(() => {
        let result = [...products];

        // Search filter
        if (searchQuery.trim()) {
            result = searchProducts(searchQuery);
        }

        // Category filter
        if (selectedCategory) {
            result = result.filter(p => p.category === selectedCategory);
        }

        // Prescription filter
        if (prescriptionOnly) {
            result = result.filter(p => p.requiresPrescription);
        }

        // In stock filter
        if (inStockOnly) {
            result = result.filter(p => p.inStock);
        }

        // Sorting
        switch (sortBy) {
            case 'price-low':
                result.sort((a, b) => (a.discountPrice || a.price) - (b.discountPrice || b.price));
                break;
            case 'price-high':
                result.sort((a, b) => (b.discountPrice || b.price) - (a.discountPrice || a.price));
                break;
            case 'name':
                result.sort((a, b) => a.name.localeCompare(b.name));
                break;
            case 'rating':
                result.sort((a, b) => (b.rating || 0) - (a.rating || 0));
                break;
        }

        return result;
    }, [searchQuery, selectedCategory, sortBy, prescriptionOnly, inStockOnly]);

    const renderHeader = () => (
        <View style={styles.headerContent}>
            {/* Search Bar */}
            <View style={styles.searchContainer}>
                <MaterialCommunityIcons name="magnify" size={22} color={lightTheme.textSecondary} />
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search products..."
                    placeholderTextColor={lightTheme.textMuted}
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                />
                {searchQuery.length > 0 && (
                    <TouchableOpacity onPress={() => setSearchQuery('')}>
                        <MaterialCommunityIcons name="close" size={20} color={lightTheme.textSecondary} />
                    </TouchableOpacity>
                )}
            </View>

            {/* Category Pills */}
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.categoryPills}
            >
                <TouchableOpacity
                    style={[
                        styles.categoryPill,
                        !selectedCategory && styles.categoryPillActive,
                    ]}
                    onPress={() => setSelectedCategory(null)}
                >
                    <Text
                        style={[
                            styles.categoryPillText,
                            !selectedCategory && styles.categoryPillTextActive,
                        ]}
                    >
                        All
                    </Text>
                </TouchableOpacity>
                {categories.map((cat) => (
                    <TouchableOpacity
                        key={cat.id}
                        style={[
                            styles.categoryPill,
                            selectedCategory === cat.slug && styles.categoryPillActive,
                            selectedCategory === cat.slug && { backgroundColor: cat.color },
                        ]}
                        onPress={() => setSelectedCategory(cat.slug)}
                    >
                        <Text
                            style={[
                                styles.categoryPillText,
                                selectedCategory === cat.slug && styles.categoryPillTextActive,
                            ]}
                        >
                            {cat.name}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>

            {/* Filter & Sort Bar */}
            <View style={styles.filterBar}>
                <Text style={styles.resultCount}>
                    {filteredProducts.length} products
                </Text>
                <View style={styles.filterButtons}>
                    <TouchableOpacity
                        style={styles.filterButton}
                        onPress={() => setShowFilters(true)}
                    >
                        <MaterialCommunityIcons name="filter-variant" size={18} color={lightTheme.text} />
                        <Text style={styles.filterButtonText}>Filter</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={styles.filterButton}
                        onPress={() => {
                            const options: SortOption[] = ['default', 'price-low', 'price-high', 'name', 'rating'];
                            const currentIndex = options.indexOf(sortBy);
                            setSortBy(options[(currentIndex + 1) % options.length]);
                        }}
                    >
                        <MaterialCommunityIcons name="sort" size={18} color={lightTheme.text} />
                        <Text style={styles.filterButtonText}>Sort</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );

    const renderProduct = ({ item, index }: { item: Product; index: number }) => (
        <View style={[styles.productWrapper, index % 2 === 1 && styles.productWrapperRight]}>
            <ProductCard product={item} />
        </View>
    );

    return (
        <View style={styles.container}>
            <FlatList
                data={filteredProducts}
                renderItem={renderProduct}
                keyExtractor={(item) => item.id}
                numColumns={2}
                ListHeaderComponent={renderHeader}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <MaterialCommunityIcons name="magnify-remove-outline" size={64} color={lightTheme.textMuted} />
                        <Text style={styles.emptyTitle}>No products found</Text>
                        <Text style={styles.emptySubtitle}>
                            Try adjusting your search or filters
                        </Text>
                    </View>
                }
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
            />

            {/* Filter Modal */}
            <Modal
                visible={showFilters}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setShowFilters(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Filters</Text>
                            <TouchableOpacity onPress={() => setShowFilters(false)}>
                                <MaterialCommunityIcons name="close" size={24} color={lightTheme.text} />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.filterSection}>
                            <Text style={styles.filterLabel}>Sort By</Text>
                            {[
                                { value: 'default', label: 'Default' },
                                { value: 'price-low', label: 'Price: Low to High' },
                                { value: 'price-high', label: 'Price: High to Low' },
                                { value: 'name', label: 'Name' },
                                { value: 'rating', label: 'Highest Rated' },
                            ].map((option) => (
                                <TouchableOpacity
                                    key={option.value}
                                    style={styles.filterOption}
                                    onPress={() => setSortBy(option.value as SortOption)}
                                >
                                    <MaterialCommunityIcons
                                        name={sortBy === option.value ? 'radiobox-marked' : 'radiobox-blank'}
                                        size={22}
                                        color={sortBy === option.value ? lightTheme.primary : lightTheme.textSecondary}
                                    />
                                    <Text style={styles.filterOptionText}>{option.label}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        <View style={styles.filterSection}>
                            <Text style={styles.filterLabel}>Other Filters</Text>
                            <TouchableOpacity
                                style={styles.filterOption}
                                onPress={() => setPrescriptionOnly(!prescriptionOnly)}
                            >
                                <MaterialCommunityIcons
                                    name={prescriptionOnly ? 'checkbox-marked' : 'checkbox-blank-outline'}
                                    size={22}
                                    color={prescriptionOnly ? lightTheme.primary : lightTheme.textSecondary}
                                />
                                <Text style={styles.filterOptionText}>Prescription Only</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.filterOption}
                                onPress={() => setInStockOnly(!inStockOnly)}
                            >
                                <MaterialCommunityIcons
                                    name={inStockOnly ? 'checkbox-marked' : 'checkbox-blank-outline'}
                                    size={22}
                                    color={inStockOnly ? lightTheme.primary : lightTheme.textSecondary}
                                />
                                <Text style={styles.filterOptionText}>In Stock Only</Text>
                            </TouchableOpacity>
                        </View>

                        <TouchableOpacity
                            style={styles.applyButton}
                            onPress={() => setShowFilters(false)}
                        >
                            <Text style={styles.applyButtonText}>Apply Filters</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: lightTheme.background,
    },
    headerContent: {
        paddingBottom: spacing.md,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: lightTheme.surface,
        marginHorizontal: spacing.base,
        paddingHorizontal: spacing.base,
        height: 48,
        borderRadius: borderRadius.lg,
        ...shadows.sm,
    },
    searchInput: {
        flex: 1,
        fontSize: typography.fontSize.base,
        color: lightTheme.text,
        marginHorizontal: spacing.sm,
    },
    categoryPills: {
        paddingHorizontal: spacing.base,
        paddingTop: spacing.md,
        paddingBottom: spacing.sm,
    },
    categoryPill: {
        paddingHorizontal: spacing.base,
        paddingVertical: spacing.sm,
        borderRadius: borderRadius.full,
        backgroundColor: lightTheme.surface,
        marginRight: spacing.sm,
        borderWidth: 1,
        borderColor: lightTheme.border,
    },
    categoryPillActive: {
        backgroundColor: lightTheme.primary,
        borderColor: lightTheme.primary,
    },
    categoryPillText: {
        fontSize: typography.fontSize.sm,
        color: lightTheme.text,
        fontWeight: typography.fontWeight.medium,
    },
    categoryPillTextActive: {
        color: '#FFFFFF',
    },
    filterBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: spacing.base,
        marginTop: spacing.sm,
    },
    resultCount: {
        fontSize: typography.fontSize.sm,
        color: lightTheme.textSecondary,
    },
    filterButtons: {
        flexDirection: 'row',
    },
    filterButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        backgroundColor: lightTheme.surface,
        borderRadius: borderRadius.md,
        marginLeft: spacing.sm,
        ...shadows.sm,
    },
    filterButtonText: {
        fontSize: typography.fontSize.sm,
        color: lightTheme.text,
        marginLeft: spacing.xs,
    },
    listContent: {
        paddingHorizontal: spacing.base,
        paddingBottom: spacing.xl,
    },
    productWrapper: {
        width: (screenWidth - spacing.base * 3) / 2,
        marginRight: spacing.base,
    },
    productWrapperRight: {
        marginRight: 0,
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: spacing['4xl'],
    },
    emptyTitle: {
        fontSize: typography.fontSize.lg,
        fontWeight: typography.fontWeight.semibold,
        color: lightTheme.text,
        marginTop: spacing.md,
    },
    emptySubtitle: {
        fontSize: typography.fontSize.sm,
        color: lightTheme.textSecondary,
        marginTop: spacing.xs,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: lightTheme.surface,
        borderTopLeftRadius: borderRadius.xl,
        borderTopRightRadius: borderRadius.xl,
        padding: spacing.lg,
        maxHeight: '80%',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.lg,
    },
    modalTitle: {
        fontSize: typography.fontSize.lg,
        fontWeight: typography.fontWeight.bold,
        color: lightTheme.text,
    },
    filterSection: {
        marginBottom: spacing.lg,
    },
    filterLabel: {
        fontSize: typography.fontSize.sm,
        fontWeight: typography.fontWeight.semibold,
        color: lightTheme.textSecondary,
        marginBottom: spacing.md,
    },
    filterOption: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: spacing.sm,
    },
    filterOptionText: {
        fontSize: typography.fontSize.base,
        color: lightTheme.text,
        marginLeft: spacing.sm,
    },
    applyButton: {
        backgroundColor: lightTheme.primary,
        paddingVertical: spacing.base,
        borderRadius: borderRadius.lg,
        alignItems: 'center',
        marginTop: spacing.md,
    },
    applyButtonText: {
        color: '#FFFFFF',
        fontSize: typography.fontSize.md,
        fontWeight: typography.fontWeight.semibold,
    },
});
