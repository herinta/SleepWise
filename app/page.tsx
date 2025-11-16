"use client";
import React, { useState } from 'react';
import { Bed, LogIn, HeartPulse, Shield, LineChart, Users } from 'lucide-react';
import Link from 'next/link';

// Main component, menggunakan nama 'Home' sesuai konvensi Next.js
export default function Home() {
  const [message, setMessage] = useState('');
  
  // Placeholder function for handling the login click
  const handleLoginClick = () => {
    setMessage("Fungsi Login sedang diinisialisasi... (Anda akan diarahkan ke halaman otentikasi aman.)");

    setTimeout(() => setMessage(''), 3000);
  };

  return (
    // Container utama yang lebih luas
    <div className="flex min-h-screen items-start justify-center bg-gray-50 dark:bg-gray-900 p-4 sm:p-12 font-inter">
      <main className="w-full max-w-6xl transition-all duration-300">
        
        {/* Navigation Bar (Sederhana) */}
        <nav className="flex items-center justify-between py-4 mb-16">
          <div className="flex items-center">
            <Bed className="w-8 h-8 text-indigo-600 dark:text-indigo-400 mr-2" />
            <span className="text-xl font-bold text-gray-800 dark:text-gray-50">DocuSleep</span>
          </div>
          <Link href="/login">
            <button
            onClick={handleLoginClick}
            className="flex items-center px-4 py-2 text-sm font-semibold text-indigo-600 border border-indigo-600 rounded-full hover:bg-indigo-50 transition duration-300 dark:text-indigo-400 dark:border-indigo-400 dark:hover:bg-gray-800"
          >
            <LogIn className="w-4 h-4 mr-2" />
            Akses Portal
          </button>
          </Link>
        </nav>

        {/* Hero Section - Dua Kolom */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-20">
          
          {/* Kolom Kiri: Value Proposition & CTA */}
          <section className="text-center lg:text-left">
            <h1 className="text-5xl md:text-6xl font-extrabold leading-tight text-gray-900 dark:text-gray-50 mb-6">
              Data Tidur Akurat, <br className="hidden md:inline"/> Diagnosis Lebih Cepat
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-300 mb-8 max-w-lg mx-auto lg:mx-0">
              Platform terdepan untuk profesional kesehatan memantau secara real-time dan menganalisis metrik tidur kritis pasien, dari siklus hingga variabilitas detak jantung.
            </p>
            
            {/* Main CTA Button */}
            <button
              onClick={handleLoginClick}
              className="inline-flex items-center justify-center px-10 py-4 bg-indigo-600 text-white font-bold text-lg rounded-full shadow-2xl shadow-indigo-500/50 hover:bg-indigo-700 transition-all duration-300 transform hover:scale-105 active:scale-95 focus:outline-none focus:ring-4 focus:ring-indigo-300 dark:focus:ring-indigo-700"
            >
              Mulai Analisis Sekarang
            </button>
            
            {/* Message Display */}
            {message && (
              <p className="mt-4 text-sm font-medium text-indigo-600 dark:text-indigo-400 animate-fadeIn">
                {message}
              </p>
            )}
            <p className="mt-4 text-xs text-gray-400 dark:text-gray-500">
              Untuk pengguna baru, akun disediakan oleh administrator.
            </p>
          </section>

          {/* Kolom Kanan: Visualisasi Data */}
          <div className="relative flex items-center justify-center p-8 bg-white dark:bg-gray-800 rounded-3xl shadow-2xl border-2 border-indigo-100 dark:border-indigo-700/50">
            <div className="w-full h-80 flex flex-col items-center justify-center space-y-4">
              <div className="flex items-center space-x-4">
                <IconDisplay Icon={HeartPulse} color="text-red-500" label="HRV" />
                <IconDisplay Icon={Bed} color="text-yellow-500" label="REM/Deep" />
              </div>
              <div className="w-full max-w-sm h-40 bg-indigo-50 dark:bg-indigo-900/40 rounded-xl p-4 shadow-inner">
                <LineChart className="w-full h-full text-indigo-500 dark:text-indigo-400" />
                <p className="text-xs text-center text-gray-500 dark:text-gray-400 mt-1">Laporan Real-Time</p>
              </div>
            </div>
          </div>
        </div>

        {/* Features/Trust Section */}
        <section className="text-center py-12">
          <h2 className="text-3xl font-bold text-gray-800 dark:text-gray-100 mb-10">Mengapa Memilih DocuSleep?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard 
              Icon={Shield} 
              title="Keamanan Data Klinis" 
              description="Sistem terenkripsi sesuai standar keamanan data kesehatan tertinggi."
            />
            <FeatureCard 
              Icon={Users} 
              title="Akses Multi-Role" 
              description="Dirancang untuk Dokter, Perawat, dan Staf Klinik lainnya."
            />
            <FeatureCard 
              Icon={LineChart} 
              title="Metrik Mendalam" 
              description="Analisis mendalam termasuk RHR, SpO2, dan gerakan mikro."
            />
          </div>
        </section>
        
        {/* Footer Sederhana */}
        <footer className="text-center py-8 mt-10 border-t border-gray-100 dark:border-gray-800">
          <p className="text-sm text-gray-400 dark:text-gray-600">
            &copy; 2025 DocuSleep. Solusi Monitoring Pasien.
          </p>
        </footer>

      </main>
    </div>
  );
}

// Helper component for features (Updated styling for the new layout)
const FeatureCard = ({ Icon, title, description }) => (
  <div className="flex flex-col items-center p-6 text-center transition-shadow duration-300 hover:shadow-lg rounded-xl">
    <Icon className="w-10 h-10 text-indigo-600 dark:text-indigo-400 mb-3" />
    <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-2">{title}</h3>
    <p className="text-sm text-gray-500 dark:text-gray-400">{description}</p>
  </div>
);

// Helper component for the visual mockup in the Hero section
const IconDisplay = ({ Icon, color, label }) => (
  <div className={`p-3 rounded-full ${color} bg-white dark:bg-gray-700 shadow-md`}>
    <Icon className="w-6 h-6" />
    <span className="sr-only">{label}</span>
  </div>
);