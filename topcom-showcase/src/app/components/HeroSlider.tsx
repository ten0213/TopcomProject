"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useTranslations, useLocale } from "next-intl";
import styles from "./HeroSlider.module.css";

// We remove hardcoded titles/subtitles from SLIDES
// and fetch them via t() using the ID or key convention
const SLIDES = [
  {
    id: 1,
    keyPrefix: "slide1",
    bg: "#1a1a1a",
    link: "/products/category/ipTIME"
  },
  {
    id: 2,
    keyPrefix: "slide2",
    bg: "#112244",
    link: "/products/category/게이밍%20모니터"
  },
  {
    id: 3,
    keyPrefix: "slide3",
    bg: "#223322",
    link: "/products/category/SSD"
  }
];

export default function HeroSlider() {
  const t = useTranslations('Hero');
  const locale = useLocale(); // Add hook
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const variants = {
    initial: { opacity: 0, scale: 1.05 },
    animate: { opacity: 1, scale: 1, transition: { duration: 0.8 } },
    exit: { opacity: 0, transition: { duration: 0.8 } }
  };

  const textVariants = {
    initial: { opacity: 0, y: 30 },
    animate: { opacity: 1, y: 0, transition: { delay: 0.3, duration: 0.6 } } // Staggered text
  };

  const currentSlide = SLIDES[current];

  return (
    <div className={styles.sliderContainer}>
      <AnimatePresence mode="popLayout">
        <motion.div
          key={current}
          className={styles.slide}
          style={{ backgroundColor: currentSlide.bg }}
          variants={variants}
          initial="initial"
          animate="animate"
          exit="exit"
        >
          <div className={styles.overlay} />
          <div className={styles.content}>
            <motion.h1 className={styles.heading} variants={textVariants}>
              {t(`${currentSlide.keyPrefix}_title`)}
            </motion.h1>
            <motion.p className={styles.subheading} variants={textVariants}>
              {t(`${currentSlide.keyPrefix}_subtitle`)}
            </motion.p>
            <motion.div variants={textVariants}>
              <Link href={`/${locale}${currentSlide.link}`} className={styles.ctaButton}>
                {t(`${currentSlide.keyPrefix}_cta`)}
              </Link>
            </motion.div>
          </div>
        </motion.div>
      </AnimatePresence>

      <div className={styles.controls}>
        {SLIDES.map((_, index) => (
          <div
            key={index}
            className={`${styles.dot} ${index === current ? styles.activeDot : ""}`}
            onClick={() => setCurrent(index)}
          />
        ))}
      </div>
    </div>
  );
}
