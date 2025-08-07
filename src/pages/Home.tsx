import React from 'react'
import { HeroSection } from '../components/home/HeroSection'
import { FeaturedBooks } from '../components/home/FeaturedBooks'
import { Categories } from '../components/home/Categories'

export const Home: React.FC = () => {
  return (
    <div>
      <HeroSection />
      <FeaturedBooks />
      <Categories />
    </div>
  )
}