'use client'

import AnimatedSections from "@/components/AnimatedSections"

export default function Home() {
  const sections = [
    {
      id: 'welcome',
      heading: 'BAGR',
      backgroundImage: '/home.jpg',
      phoneImage: '/homephone.png',
      backgroundColor: '#1a1a1a'
    },
    {
      id: 'features',
      heading: 'Artists',
      backgroundImage: '/artist.jpg',
      phoneImage: '/artistphone.png',
      backgroundColor: '#2a2a2a'
    },
    {
      id: 'innovation',
      heading: 'Buyers',
      backgroundImage: '/buyers.jpg',
      phoneImage: '/buyerphone.png',
      backgroundColor: '#3a3a3a'
    },
    {
      id: 'experience',
      heading: 'Producers',
      backgroundImage: '/producers.jpg',
      phoneImage: '/producerphone.png',
      backgroundColor: '#4a4a4a'
    },
    {
      id: 'future',
      heading: 'Why BAGR',
      backgroundImage: '/whybagr.jpg',
      phoneImage: 'https://images.unsplash.com/photo-1518709268805-4e9042af2176?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2025&q=80',
      backgroundColor: '#5a5a5a'
    },
    {
      id: 'whynow',
      heading: 'Why Now',
      backgroundImage: '/whynow.jpg',
      phoneImage: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80',
      backgroundColor: '#5f5f5f'
    },
    {
      id: 'whyus',
      heading: 'Why Us',
      backgroundImage: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80',
      phoneImage: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80',
      backgroundColor: '#6f6f6f'
    },
    {
      id: 'whatsinit',
      heading: "What's In It For You",
      backgroundImage: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80',
      phoneImage: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80',
      backgroundColor: '#7f7f7f'
    },
    {
      id: 'pricing',
      heading: 'Choose Your Plan',
      backgroundImage: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80',
      phoneImage: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80',
      backgroundColor: '#6a6a6a'
    },
    {
      id: 'about',
      heading: 'About BAGR',
      backgroundImage: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80',
      phoneImage: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80',
      backgroundColor: '#7a7a7a'
    }
  ]

  return <AnimatedSections sections={sections} />
}