"use client"

import React from 'react'
import AboutUsPage from "@/components/aboutus/AboutUs"
import NavigationBar from '@/components/header/Header'
import Footer from '@/components/footer/Footer'


export default function AboutUs() {
  return (
    <>
      <NavigationBar />
      <AboutUsPage />
      <Footer />
    </>
  )
}
