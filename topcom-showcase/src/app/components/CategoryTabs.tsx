"use client";

import { motion } from "framer-motion";
import styles from "./CategoryTabs.module.css";
import { CATEGORIES } from "../data";

interface CategoryTabsProps {
    categories: { id: string; label: string }[];
    activeCategory: string;
    onSelect: (categoryId: string) => void;
}

export default function CategoryTabs({ categories, activeCategory, onSelect }: CategoryTabsProps) {
    return (
        <div className={styles.tabsContainer}>
            {categories.map((cat) => (
                <button
                    key={cat.id}
                    className={`${styles.tab} ${activeCategory === cat.id ? styles.activeTab : ""}`}
                    onClick={() => onSelect(cat.id)}
                >
                    {cat.label}
                    {activeCategory === cat.id ? (
                        <motion.div
                            className={styles.underline}
                            layoutId="underline"
                        />
                    ) : null}
                </button>
            ))}
        </div>
    );
}
