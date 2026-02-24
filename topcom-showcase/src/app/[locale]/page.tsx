import styles from "../page.module.css";
import HeroSlider from "../components/HeroSlider";
import ProductSection from "../components/ProductSection";
export default function Home() {
  return (
    <main className={styles.main}>
      <HeroSlider />
      <ProductSection />
    </main>
  );
}
