/**
 * Koperasi and Yayasan Data Seeder
 * 
 * File ini berisi data dummy/sampel untuk Koperasi dan Yayasan
 * yang dapat digunakan sebagai seeder sementara sebelum
 * data aktual tersedia dari backend.
 */

export interface KoperasiSeed {
  id: string;
  name: string;
  location: string;
  totalSales: number;
  totalPurchases: number;
  activeSince: string;
  status: 'active' | 'inactive';
  inventory: number;
}

export interface YayasanSeed {
  id: string;
  name: string;
  totalBudget: number;
  usedBudget: number;
  remainingBudget: number;
  status: 'active' | 'inactive';
  location: string;
}

export interface KoperasiSalesDistribution {
  koperasiId: string;
  koperasiName: string;
  salesAmount: number;
  percentage: number;
}

export interface YayasanBudgetDistribution {
  yayasanId: string;
  yayasanName: string;
  budget: number;
  used: number;
  remaining: number;
}

const koperasiNames = [
  'Koperasi Sejahtera Bersama',
  'Koperasi Makmur Jaya',
  'Koperasi Berkah Mulia',
  'Koperasi Bina Usaha',
  'Koperasi Mandiri Sentosa',
  'Koperasi Mitra Utama',
  'Koperasi Nusantara Jaya',
  'Koperasi Sukses Prima',
  'Koperasi Karya Abadi',
  'Koperasi Barokah'
];

const yayasanNames = [
  'Yayasan Pendidikan Nusantara',
  'Yayasan Al-Hikmah',
  'Yayasan Budi Mulia',
  'Yayasan Cendekia Indonesia',
  'Yayasan Darul Ilmu',
  'Yayasan Harapan Bangsa',
  'Yayasan Insan Mandiri',
  'Yayasan Karya Anak Bangsa',
  'Yayasan Masa Depan Cerah',
  'Yayasan Pelita Kasih'
];

const locations = [
  'Jakarta Selatan',
  'Jakarta Utara',
  'Jakarta Timur',
  'Jakarta Barat',
  'Jakarta Pusat',
  'Bogor',
  'Depok',
  'Tangerang',
  'Bekasi',
  'Bandung'
];

export const generateKoperasiData = (count = 10): KoperasiSeed[] => {
  const koperasiList: KoperasiSeed[] = [];
  
  for (let i = 0; i < count; i++) {
    const totalSales = Math.floor(Math.random() * 200000000) + 50000000; // 50M-250M
    const totalPurchases = Math.floor(totalSales * (0.5 + Math.random() * 0.3)); // 50%-80% of sales
    
    koperasiList.push({
      id: `KP${(i + 1).toString().padStart(3, '0')}`,
      name: koperasiNames[i % koperasiNames.length],
      location: locations[Math.floor(Math.random() * locations.length)],
      totalSales,
      totalPurchases,
      activeSince: `${2010 + Math.floor(Math.random() * 13)}-${(Math.floor(Math.random() * 12) + 1).toString().padStart(2, '0')}-01`,
      status: Math.random() > 0.1 ? 'active' : 'inactive', // 90% active
      inventory: Math.floor(Math.random() * 100000000) + 20000000 // 20M-120M
    });
  }
  
  return koperasiList;
};

export const generateYayasanData = (count = 10): YayasanSeed[] => {
  const yayasanList: YayasanSeed[] = [];
  
  for (let i = 0; i < count; i++) {
    const totalBudget = Math.floor(Math.random() * 500000000) + 200000000; // 200M-700M
    const usedBudget = Math.floor(totalBudget * (Math.random() * 0.8)); // 0-80% used
    const remainingBudget = totalBudget - usedBudget;
    
    yayasanList.push({
      id: `YY${(i + 1).toString().padStart(3, '0')}`,
      name: yayasanNames[i % yayasanNames.length],
      totalBudget,
      usedBudget,
      remainingBudget,
      status: Math.random() > 0.1 ? 'active' : 'inactive', // 90% active
      location: locations[Math.floor(Math.random() * locations.length)]
    });
  }
  
  return yayasanList;
};

export const generateKoperasiSalesDistribution = (koperasiList: KoperasiSeed[]): KoperasiSalesDistribution[] => {
  const result: KoperasiSalesDistribution[] = [];
  
  // Calculate total sales across all koperasi
  const totalSales = koperasiList.reduce((sum, koperasi) => sum + koperasi.totalSales, 0);
  
  for (const koperasi of koperasiList) {
    result.push({
      koperasiId: koperasi.id,
      koperasiName: koperasi.name,
      salesAmount: koperasi.totalSales,
      percentage: (koperasi.totalSales / totalSales) * 100
    });
  }
  
  return result;
};

export const generateYayasanBudgetDistribution = (yayasanList: YayasanSeed[]): YayasanBudgetDistribution[] => {
  const result: YayasanBudgetDistribution[] = [];
  
  for (const yayasan of yayasanList) {
    result.push({
      yayasanId: yayasan.id,
      yayasanName: yayasan.name,
      budget: yayasan.totalBudget,
      used: yayasan.usedBudget,
      remaining: yayasan.remainingBudget
    });
  }
  
  return result;
};
