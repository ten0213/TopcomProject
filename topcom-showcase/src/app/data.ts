export interface Product {
  id: string;
  name: string;
  price: string;
  description: string;
  category: string;
  imageColor: string;
  image?: string; // Optional: path to product image in /public/products/
  features: string[];
  specs: Record<string, string>;
}

export const CATEGORIES = [
  "베스트",
  "ipTIME",
  "NAS",
  "모니터",
  "게이밍 모니터",
  "브라켓",
  "HDD",
  "SSD",
  "외장하드",
  "프린터",
  "전체상품"
];

export const PRODUCTS: Product[] = [
  {
    id: "1",
    name: "ipTIME AX3000Q",
    price: "44,900원",
    description: "Wi-Fi 6 Support, AX3000 Speed, 4-Port Gigabit Router. The standard for home networking.",
    category: "ipTIME",
    imageColor: "#e0e0e0",
    image: "/products/ax3000q.jpg",
    features: [
      "Next-Gen Gigabit Wi-Fi 6 Speed",
      "High-Performance Quad-Core CPU",
      "AX3000 (2402+574Mbps) Speed",
      "Easy Mesh Support"
    ],
    specs: {
      "Wireless Standard": "IEEE 802.11ax (Wi-Fi 6)",
      "CPU": "Dual Core ARM",
      "Ports": "4 x Gigabit LAN, 1 x Gigabit WAN",
      "Memory": "DDR3 256MB"
    }
  },
  {
    id: "2",
    name: "MSI MP273W",
    price: "149,000원",
    description: "27-inch FHD IPS, 75Hz, Built-in Speakers. Perfect for office and light entertainment.",
    category: "모니터",
    imageColor: "#f5f5f5",
    image: "/products/mp273.jpg",
    features: [
      "27-inch Full HD IPS Panel",
      "75Hz High Refresh Rate",
      "Anti-Flicker & Less Blue Light Technology",
      "Built-in Dual Speakers"
    ],
    specs: {
      "Resolution": "1920 x 1080 (FHD)",
      "Panel Type": "IPS",
      "Refresh Rate": "75Hz",
      "Response Time": "5ms (GTG)"
    }
  },
  {
    id: "3",
    name: "SK Hynix P41 2TB",
    price: "370,000원",
    description: "PCIe 4.0 NVMe SSD. Top-tier performance for gaming and professional workflows.",
    category: "SSD",
    imageColor: "#333333",
    image: "/products/p41.jpg",
    features: [
      "PCIe Gen4 NVMe Interface",
      "Up to 7,000MB/s Read Speed",
      "Industry-Leading Power Efficiency",
      "5-Year Limited Warranty"
    ],
    specs: {
      "Capacity": "2TB",
      "Sequential Read": "Up to 7,000MB/s",
      "Sequential Write": "Up to 6,500MB/s",
      "Form Factor": "M.2 2280"
    }
  },
  {
    id: "4",
    name: "Synology DS220+",
    price: "450,000원",
    description: "Compact high-performance NAS solution for streamlining data and multimedia management.",
    category: "NAS",
    imageColor: "#222222",
    features: [
      "2-Bay DiskStation",
      "Intel Celeron Dual-Core Processor",
      "4K Media Streaming",
      "Btrfs File System Support"
    ],
    specs: {
      "CPU": "Intel Celeron J4025",
      "Memory": "2GB DDR4 (Expandable up to 6GB)",
      "Drive Bays": "2",
      "LAN Ports": "2 x 1GbE RJ-45"
    }
  },
  {
    id: "5",
    name: "ipTIME A8004T",
    price: "89,000원",
    description: "AC2600 Wireless Tower Design. Enhanced coverage and vertical standing efficiency.",
    category: "ipTIME",
    imageColor: "#ffffff",
    features: [
      "AC2600 Dual Band Wi-Fi",
      "MU-MIMO Technology",
      "High-Power Amplifier",
      "USB 3.0 Network Server"
    ],
    specs: {
      "Wireless Standard": "IEEE 802.11ac",
      "Antennas": "4 x 5dBi",
      "Ports": "4 x Gigabit LAN",
      "Memory": "DDR3 256MB"
    }
  },
  {
    id: "6",
    name: "LG UltraGear 27GN650",
    price: "399,000원",
    description: "144Hz IPS Gaming Monitor, 1ms Response Time. G-Sync Compatible.",
    category: "게이밍 모니터",
    imageColor: "#111111",
    image: "/products/ultragear.jpg",
    features: [
      "27-inch FHD IPS Display",
      "144Hz Refresh Rate & 1ms (GtG)",
      "NVIDIA G-SYNC Compatible",
      "HDR10 Support"
    ],
    specs: {
      "Resolution": "1920 x 1080",
      "Panel Type": "IPS",
      "Refresh Rate": "144Hz",
      "Color Games": "sRGB 99%"
    }
  }
];
