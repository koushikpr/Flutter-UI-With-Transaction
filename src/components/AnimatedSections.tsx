'use client'

import { useEffect, useRef, useCallback, useState } from 'react'
import { gsap } from 'gsap'
import { Observer } from 'gsap/Observer'
import { SplitText } from 'gsap/SplitText'

if (typeof window !== 'undefined') {
  gsap.registerPlugin(Observer, SplitText)
}

interface Section {
  id: string
  heading: string
  backgroundImage: string
  backgroundColor?: string
  phoneImage: string
}

interface AnimatedSectionsProps {
  sections: Section[]
}

export default function AnimatedSections({ sections }: AnimatedSectionsProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const sectionsRef = useRef<HTMLElement[]>([])
  const imagesRef = useRef<HTMLDivElement[]>([])
  const headingsRef = useRef<HTMLHeadingElement[]>([])
  const outerWrappersRef = useRef<HTMLDivElement[]>([])
  const innerWrappersRef = useRef<HTMLDivElement[]>([])
  const phoneImagesRef = useRef<HTMLDivElement[]>([])
  
  const currentIndexRef = useRef(-1)
  const animatingRef = useRef(false)
  const gotoSectionRef = useRef<((index: number, direction: number) => void) | null>(null)
  const [currentSectionId, setCurrentSectionId] = useState<string>('')
  const [selectedUserType, setSelectedUserType] = useState<'producers' | 'buyers' | 'artists'>('producers')
  const pricingCardsRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!containerRef.current || sections.length === 0) return

    const sectionsElements = sectionsRef.current
    const images = imagesRef.current
    const headings = headingsRef.current
    const outerWrappers = outerWrappersRef.current
    const innerWrappers = innerWrappersRef.current
    const phoneImages = phoneImagesRef.current

    // Utility function to wrap index
    const wrap = gsap.utils.wrap(0, sections.length)

    // Initial setup
    gsap.set(outerWrappers, { yPercent: 100 })
    gsap.set(innerWrappers, { yPercent: -100 })
    gsap.set(phoneImages, { yPercent: 100, opacity: 0 })

    function gotoSection(index: number, direction: number) {
      index = wrap(index)
      animatingRef.current = true
      
      const fromTop = direction === -1
      const dFactor = fromTop ? -1 : 1
      
      const tl = gsap.timeline({
        defaults: { duration: 1.25, ease: "power1.inOut" },
        onComplete: () => {
          animatingRef.current = false
        }
      })

      if (currentIndexRef.current >= 0) {
        // Hide current section and phone image
        gsap.set(sectionsElements[currentIndexRef.current], { zIndex: 0 })
        tl.to(images[currentIndexRef.current], { yPercent: -15 * dFactor })
          .to(phoneImages[currentIndexRef.current], { 
            yPercent: fromTop ? -100 : 100, 
            opacity: 0, 
            duration: 0.5,
            ease: "power2.in"
          }, 0)
          .set(sectionsElements[currentIndexRef.current], { autoAlpha: 0 })
      }

      // Show new section
      gsap.set(sectionsElements[index], { autoAlpha: 1, zIndex: 1 })
      
      tl.fromTo([outerWrappers[index], innerWrappers[index]], {
          yPercent: (i: number) => i ? -100 * dFactor : 100 * dFactor
        }, {
          yPercent: 0
        }, 0)
        .fromTo(images[index], { yPercent: 15 * dFactor }, { yPercent: 0 }, 0)
        .fromTo(phoneImages[index], { 
          yPercent: fromTop ? 100 : -100,
          opacity: 0
        }, { 
          yPercent: 0,
          opacity: 1,
          duration: 0.7,
          ease: "power2.out"
        }, 0.3)
        .fromTo(headings[index], {
          autoAlpha: 0,
          yPercent: 150 * dFactor
        }, {
          autoAlpha: 1,
          yPercent: 0,
          duration: 1,
          ease: "power2.out"
        }, 0.2)

      currentIndexRef.current = index
      setCurrentSectionId(sections[index]?.id || '')
    }

    // Store gotoSection reference for external access
    gotoSectionRef.current = gotoSection

    // Create scroll observer
    const observer = Observer.create({
      type: "wheel,touch,pointer",
      wheelSpeed: -1,
      onDown: () => !animatingRef.current && gotoSection(currentIndexRef.current - 1, -1),
      onUp: () => !animatingRef.current && gotoSection(currentIndexRef.current + 1, 1),
      tolerance: 10,
      preventDefault: true
    })

    // Start with first section
    gotoSection(0, 1)
    setCurrentSectionId(sections[0]?.id || '')

    return () => {
      observer.kill()
    }
  }, [sections])

  // Handle Home button click
  const handleHomeClick = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    if (gotoSectionRef.current && !animatingRef.current) {
      const direction = currentIndexRef.current > 0 ? -1 : 1
      gotoSectionRef.current(0, direction)
    }
  }, [])

  // Handle Features button click
  const handleFeaturesClick = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    if (gotoSectionRef.current && !animatingRef.current) {
      const featuresIndex = sections.findIndex(section => section.id === 'future')
      if (featuresIndex !== -1) {
        const direction = currentIndexRef.current < featuresIndex ? 1 : -1
        gotoSectionRef.current(featuresIndex, direction)
      }
    }
  }, [sections])

  // Handle Pricing button click
  const handlePricingClick = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    if (gotoSectionRef.current && !animatingRef.current) {
      const pricingIndex = sections.findIndex(section => section.id === 'pricing')
      if (pricingIndex !== -1) {
        const direction = currentIndexRef.current < pricingIndex ? 1 : -1
        gotoSectionRef.current(pricingIndex, direction)
      }
    }
  }, [sections])

  // Handle About Us button click
  const handleAboutClick = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    if (gotoSectionRef.current && !animatingRef.current) {
      const aboutIndex = sections.findIndex(section => section.id === 'about')
      if (aboutIndex !== -1) {
        const direction = currentIndexRef.current < aboutIndex ? 1 : -1
        gotoSectionRef.current(aboutIndex, direction)
      }
    }
  }, [sections])

  // Handle user type change with text-only animation
  const handleUserTypeChange = useCallback((newUserType: 'producers' | 'buyers' | 'artists') => {
    if (newUserType === selectedUserType || !pricingCardsRef.current) return

    // Get current text elements to animate out
    const currentSubheading = document.querySelector('.pricing-subheading')
    const currentCardTitles = Array.from(pricingCardsRef.current.querySelectorAll('.card-title'))
    const currentCardDescriptions = Array.from(pricingCardsRef.current.querySelectorAll('.card-description'))
    const currentCardFeatures = Array.from(pricingCardsRef.current.querySelectorAll('.card-features'))
    const currentCardButtons = Array.from(pricingCardsRef.current.querySelectorAll('.card-button'))
    
    // Filter out null elements and combine arrays
    const currentElements = [
      currentSubheading,
      ...(currentCardTitles || []),
      ...(currentCardDescriptions || []),
      ...(currentCardFeatures || []),
      ...(currentCardButtons || [])
    ].filter(el => el !== null)
    
    if (currentElements.length === 0) return
    
    // Update the user type immediately
    setSelectedUserType(newUserType)
    
    // Wait for React to re-render, then apply SplitText animation
    requestAnimationFrame(() => {
      if (!pricingCardsRef.current) return
      
      // Apply SplitText lines animation to subheading
      const subheading = document.querySelector('.pricing-subheading')
      if (subheading) {
        const subheadingSplit = new SplitText(subheading, { type: "lines" })
        gsap.from(subheadingSplit.lines, {
          rotationX: -100,
          transformOrigin: "50% 50% -160px",
          opacity: 0,
          duration: 0.8,
          ease: "power3",
          stagger: 0.25
        })
      }
      
      // Apply SplitText lines animation to all pricing cards
      const pricingCards = pricingCardsRef.current.querySelectorAll('.pricing-card')
      
      pricingCards.forEach(card => {
        // Get only text elements that don't need flex layout (exclude li)
        const textElements = card.querySelectorAll('h3, p, button')
        
        textElements.forEach(el => {
          const split = new SplitText(el, { type: "lines" })
          
          // Lines animation from your example
          gsap.from(split.lines, {
            rotationX: -100,
            transformOrigin: "50% 50% -160px",
            opacity: 0,
            duration: 0.8,
            ease: "power3",
            stagger: 0.25
          })
        })
        
        // Animate list items differently to preserve flex layout
        const listItems = card.querySelectorAll('li')
        gsap.from(listItems, {
          opacity: 0,
          y: 20,
          duration: 0.6,
          stagger: 0.1,
          ease: "power2.out"
        })
      })
    })
  }, [selectedUserType])

  return (
    <div ref={containerRef} className="relative h-screen w-full overflow-hidden">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-30 flex items-center justify-center px-8 h-28 text-white uppercase tracking-widest text-sm md:text-base">
        <nav className="flex items-center space-x-8">
          <button 
            onClick={handleHomeClick}
            className="text-white hover:text-gray-300 transition-colors duration-300 hover:scale-105 transform cursor-pointer"
          >
            Home
          </button>
          <button 
            onClick={handleFeaturesClick}
            className="text-white hover:text-gray-300 transition-colors duration-300 hover:scale-105 transform cursor-pointer"
          >
            Features
          </button>
          <button 
            onClick={handlePricingClick}
            className="text-white hover:text-gray-300 transition-colors duration-300 hover:scale-105 transform cursor-pointer"
          >
            Pricing
          </button>
          <button 
            onClick={handleAboutClick}
            className="text-white hover:text-gray-300 transition-colors duration-300 hover:scale-105 transform cursor-pointer"
          >
            About Us
          </button>
        </nav>
      </header>

      {/* Static iPhone Mockup - Right Side with Transparent Screen - Hidden on Future, Pricing and About pages, and on mobile */}
      <div className={`fixed right-1/4 top-1/2 transform translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none transition-opacity duration-500 hidden lg:block ${
        currentSectionId === 'future' || currentSectionId === 'pricing' || currentSectionId === 'about' ? 'opacity-0' : 'opacity-100'
      }`}>
        <div className="relative">
          {/* iPhone Frame - Just the border, no background */}
          <div className="w-64 h-[520px] border-8 border-black rounded-[3rem] shadow-2xl bg-transparent">
            {/* Inner screen bezel */}
            <div className="w-full h-full border-2 border-gray-700 rounded-[2rem] bg-transparent relative overflow-hidden">
              {/* Phone Images - One for each section */}
              {sections.map((section, index) => (
                <div
                  key={`phone-${section.id}`}
                  ref={(el) => {
                    if (el) phoneImagesRef.current[index] = el
                  }}
                  className="absolute inset-0 rounded-[2rem] overflow-hidden opacity-0"
                  style={{ zIndex: index === 0 ? 1 : 0 }}
                >
                  <img
                    src={section.phoneImage}
                    alt={`${section.heading} - Phone View`}
                    className="w-full h-full object-cover"
                  />
                  {/* Subtle overlay for better text readability */}
                  <div className="absolute inset-0 bg-black/20"></div>
                </div>
              ))}
              
              {/* Notch */}
              <div className="absolute top-2 left-1/2 transform -translate-x-1/2 w-28 h-5 bg-black rounded-full z-10"></div>
              
              {/* Home indicator */}
              <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 w-28 h-1 bg-white/50 rounded-full z-10"></div>
            </div>
          </div>
          
          {/* Side Buttons */}
          <div className="absolute -left-2 top-20 w-1 h-8 bg-gray-800 rounded-l-sm"></div>
          <div className="absolute -left-2 top-32 w-1 h-12 bg-gray-800 rounded-l-sm"></div>
          <div className="absolute -left-2 top-48 w-1 h-12 bg-gray-800 rounded-l-sm"></div>
          <div className="absolute -right-2 top-28 w-1 h-16 bg-gray-800 rounded-r-sm"></div>
        </div>
      </div>

      {/* Sections */}
      {sections.map((section, index) => (
        <section
          key={section.id}
          ref={(el) => {
            if (el) sectionsRef.current[index] = el
          }}
          className="fixed top-0 left-0 w-full h-full invisible"
          style={{ zIndex: 0 }}
        >
          <div
            ref={(el) => {
              if (el) outerWrappersRef.current[index] = el
            }}
            className="outer w-full h-full overflow-hidden"
          >
            <div
              ref={(el) => {
                if (el) innerWrappersRef.current[index] = el
              }}
              className="inner w-full h-full overflow-hidden"
            >
              <div
                ref={(el) => {
                  if (el) imagesRef.current[index] = el
                }}
                className="bg absolute top-0 left-0 w-full h-full flex items-center justify-center bg-cover bg-center"
                style={{
                  backgroundImage: `linear-gradient(180deg, rgba(0, 0, 0, 0.6) 0%, rgba(0, 0, 0, 0.1) 100%), url(${section.backgroundImage})`,
                  backgroundColor: section.backgroundColor || '#000'
                }}
              >
                <div className={`z-50 ${
                  section.id === 'welcome' || section.id === 'features' || section.id === 'innovation' || section.id === 'experience' || section.id === 'future' ? 'text-left pl-8 md:pl-16 lg:pl-24' : 'text-center px-4'
                }`} style={{ width: '90vw', maxWidth: '1200px' }}>
                  <h2
                    ref={(el) => {
                      if (el) headingsRef.current[index] = el
                    }}
                    className="section-heading text-white font-semibold"
        style={{
          fontSize: section.id === 'pricing' ? 'clamp(1.5rem, 6vw, 6rem)' : 'clamp(2rem, 8vw, 10rem)',
          marginRight: '-0.5em'
        }}
                  >
                    {section.heading}
                  </h2>
                  
                  {section.id === 'welcome' && (
                    <div className="mt-8 space-y-6">
                      
                      <p className="text-xl md:text-2xl lg:text-3xl font-medium text-white/80 leading-relaxed">
                            Bid. Bag. Bar.
                      </p>
                      <p className="text-lg md:text-xl lg:text-2xl text-white/70 leading-relaxed max-w-2xl">
                        The only platform where producers turn beats into real-time income by going live.
                      </p>
                    </div>
                  )}
                  
                  {section.id === 'features' && (
                    <div className="mt-8 space-y-6">
                      <p className="text-xl md:text-2xl lg:text-3xl font-medium text-white/80 leading-relaxed">
                        Go Live. Drop a Beat. Get Paid.
                      </p>
                      <p className="text-lg md:text-xl lg:text-2xl text-white/70 leading-relaxed max-w-2xl">
                        The only platform where Artists turn beats into real-time income by going live.
                      </p>
                    </div>
                  )}
                  
                  {section.id === 'innovation' && (
                    <div className="mt-8 space-y-6">
                      <p className="text-xl md:text-2xl lg:text-3xl font-medium text-white/80 leading-relaxed">
                        Discover. Support. Own.
                      </p>
                      <p className="text-lg md:text-xl lg:text-2xl text-white/70 leading-relaxed max-w-2xl">
                        Get exclusive access to live performances and beats. Support creators and secure the tracks you love.
                      </p>
                    </div>
                  )}
                  
                  {section.id === 'experience' && (
                    <div className="mt-8 space-y-6">
                      <p className="text-xl md:text-2xl lg:text-3xl font-medium text-white/80 leading-relaxed">
                        Create. Produce. Earn.
                      </p>
                      <p className="text-lg md:text-xl lg:text-2xl text-white/70 leading-relaxed max-w-2xl">
                        Turn your beats into income. Upload your tracks, connect with artists, and monetize your creativity.
                      </p>
                    </div>
                  )}
                  
                  {section.id === 'pricing' && (
                    <div className="mt-1 space-y-2 max-w-5xl mx-auto text-center">
                      {selectedUserType === 'producers' && (
                        <p className="pricing-subheading text-lg md:text-xl text-white/70 leading-relaxed mb-4 max-w-3xl mx-auto">
                          Turn your beats into income. From bedroom producers to professional studios, 
                          choose the plan that fits your creative journey.
                        </p>
                      )}
                      {selectedUserType === 'buyers' && (
                        <p className="pricing-subheading text-lg md:text-xl text-white/70 leading-relaxed mb-4 max-w-3xl mx-auto">
                          Discover and own the beats that inspire you. From casual listeners to record labels,
                          find the perfect plan for your music needs.
                        </p>
                      )}
                      {selectedUserType === 'artists' && (
                        <p className="pricing-subheading text-lg md:text-xl text-white/70 leading-relaxed mb-4 max-w-3xl mx-auto">
                          Perform live and build your fanbase. From emerging artists to superstars,
                          monetize your talent with the right plan.
                        </p>
                      )}
                      
                      {/* User Type Toggle */}
                      <div className="flex justify-center mb-12">
                        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-2 border border-white/20">
                          <div className="flex space-x-2">
                            {(['producers', 'buyers', 'artists'] as const).map((userType) => (
                              <button
                                key={userType}
                                onClick={() => handleUserTypeChange(userType)}
                                className={`px-6 py-3 rounded-xl font-semibold text-sm transition-all duration-300 capitalize ${
                                  selectedUserType === userType
                                    ? 'bg-gradient-to-r from-purple-500 to-pink-600 text-white shadow-lg'
                                    : 'text-white/70 hover:text-white hover:bg-white/10'
                                }`}
                              >
                                {userType}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                      
                      {/* Dynamic Pricing Cards */}
                      <div ref={pricingCardsRef} className="grid md:grid-cols-3 gap-6">
                      {selectedUserType === 'producers' && (
                        <>
                          {/* Producer Starter */}
                          <div className="pricing-card bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 hover:bg-white/15 transition-all duration-300 h-[520px] flex flex-col">
                            <div className="text-center mb-6">
                              <h3 className="card-title text-xl font-bold text-white mb-2">Beat Starter</h3>
                              <div className="flex items-baseline justify-center mb-3">
                                <span className="text-3xl font-bold text-white">$9</span>
                                <span className="text-white/60 ml-1">/month</span>
                              </div>
                              <p className="card-description text-white/70 text-sm">Perfect for new producers</p>
                            </div>
                            
                            <ul className="card-features space-y-3 mb-4 text-sm flex-grow">
                            <li className="flex items-center text-white/80">
                              <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                              Upload up to 10 beats/month
                            </li>
                            <li className="flex items-center text-white/80">
                              <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                              Basic beat marketplace access
                            </li>
                            <li className="flex items-center text-white/80">
                              <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                              85% revenue share
                            </li>
                            <li className="flex items-center text-white/80">
                              <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                              Community support
                            </li>
                            <li className="flex items-center text-white/80">
                              <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                              Basic analytics
                            </li>
                          </ul>
                          
                            <button className="card-button w-full py-4 px-4 rounded-xl font-semibold text-white bg-white/20 hover:bg-white/30 border border-white/30 transition-all duration-300 text-sm mt-auto">
                              Start Creating
                            </button>
                        </div>
                        
                        {/* Pro Plan */}
                        <div className="pricing-card bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 hover:bg-white/15 transition-all duration-300 relative md:scale-105 h-[520px] flex flex-col">
                          <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                            <div className="bg-gradient-to-r from-purple-500 to-pink-600 text-white px-4 py-1 rounded-full text-xs font-semibold">
                              Most Popular
                            </div>
                          </div>
                          
                          <div className="text-center mb-6">
                            <h3 className="text-xl font-bold text-white mb-2">Beat Pro</h3>
                            <div className="flex items-baseline justify-center mb-3">
                              <span className="text-3xl font-bold text-white">$29</span>
                              <span className="text-white/60 ml-1">/month</span>
                            </div>
                            <p className="text-white/70 text-sm">For serious producers</p>
                          </div>
                          
                          <ul className="space-y-3 mb-4 text-sm flex-grow">
                            <li className="flex items-center text-white/80">
                              <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                              Unlimited beat uploads
                            </li>
                            <li className="flex items-center text-white/80">
                              <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                              Premium marketplace placement
                            </li>
                            <li className="flex items-center text-white/80">
                              <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                              90% revenue share
                            </li>
                            <li className="flex items-center text-white/80">
                              <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                              Advanced analytics &amp; insights
                            </li>
                            <li className="flex items-center text-white/80">
                              <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                              Direct artist collaboration
                            </li>
                             <li className="flex items-center text-white/80">
                               <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                 <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                               </svg>
                               Priority support
                             </li>
                          </ul>
                          
                          <button className="w-full py-4 px-4 rounded-xl font-semibold text-white bg-gradient-to-r from-purple-500 to-pink-600 hover:shadow-lg transition-all duration-300 text-sm mt-auto">
                            Go Pro
                          </button>
                        </div>
                        
                        {/* Enterprise Plan */}
                        <div className="pricing-card bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 hover:bg-white/15 transition-all duration-300 h-[520px] flex flex-col">
                          <div className="text-center mb-6">
                            <h3 className="text-xl font-bold text-white mb-2">Beat Studio</h3>
                            <div className="flex items-baseline justify-center mb-3">
                              <span className="text-3xl font-bold text-white">$99</span>
                              <span className="text-white/60 ml-1">/month</span>
                            </div>
                            <p className="text-white/70 text-sm">For professional studios</p>
                          </div>
                          
                          <ul className="space-y-3 mb-4 text-sm flex-grow">
                            <li className="flex items-center text-white/80">
                              <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                              Everything in Pro
                            </li>
                            <li className="flex items-center text-white/80">
                              <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                              Multi-artist management
                            </li>
                            <li className="flex items-center text-white/80">
                              <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                              White-label solution
                            </li>
                            <li className="flex items-center text-white/80">
                              <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                              API access
                            </li>
                            <li className="flex items-center text-white/80">
                              <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                              Dedicated account manager
                            </li>
                            <li className="flex items-center text-white/80">
                              <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                              Custom integrations
                            </li>
                            <li className="flex items-center text-white/80">
                              <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                              Advanced reporting
                            </li>
                          </ul>
                          
                          <button className="w-full py-4 px-4 rounded-xl font-semibold text-white bg-white/20 hover:bg-white/30 border border-white/30 transition-all duration-300 text-sm mt-auto">
                            Contact Sales
                          </button>
                        </div>
                        </>
                      )}
                      
                      {selectedUserType === 'buyers' && (
                        <>
                          {/* Buyer Basic */}
                          <div className="pricing-card bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 hover:bg-white/15 transition-all duration-300 h-[520px] flex flex-col">
                            <div className="text-center mb-6">
                              <h3 className="card-title text-xl font-bold text-white mb-2">Beat Explorer</h3>
                              <div className="flex items-baseline justify-center mb-3">
                                <span className="text-3xl font-bold text-white">$5</span>
                                <span className="text-white/60 ml-1">/month</span>
                              </div>
                              <p className="card-description text-white/70 text-sm">For casual beat buyers</p>
                            </div>
                            
                            <ul className="card-features space-y-3 mb-4 text-sm flex-grow">
                              <li className="flex items-center text-white/80">
                                <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                                5 beat downloads/month
                              </li>
                              <li className="flex items-center text-white/80">
                                <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                                Basic licensing rights
                              </li>
                              <li className="flex items-center text-white/80">
                                <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                                Access to beat marketplace
                              </li>
                              <li className="flex items-center text-white/80">
                                <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                                Standard audio quality
                              </li>
                              <li className="flex items-center text-white/80">
                                <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                                Email support
                              </li>
                            </ul>
                            
                            <button className="card-button w-full py-4 px-4 rounded-xl font-semibold text-white bg-white/20 hover:bg-white/30 border border-white/30 transition-all duration-300 text-sm mt-auto">
                              Start Exploring
                            </button>
                          </div>
                          
                          {/* Buyer Pro */}
                          <div className="pricing-card bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 hover:bg-white/15 transition-all duration-300 relative md:scale-105 h-[520px] flex flex-col">
                            <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                              <div className="bg-gradient-to-r from-purple-500 to-pink-600 text-white px-4 py-1 rounded-full text-xs font-semibold">
                                Most Popular
                              </div>
                            </div>
                            
                            <div className="text-center mb-6">
                              <h3 className="card-title text-xl font-bold text-white mb-2">Beat Collector</h3>
                              <div className="flex items-baseline justify-center mb-3">
                                <span className="text-3xl font-bold text-white">$19</span>
                                <span className="text-white/60 ml-1">/month</span>
                              </div>
                              <p className="card-description text-white/70 text-sm">For active creators</p>
                            </div>
                            
                            <ul className="card-features space-y-3 mb-4 text-sm flex-grow">
                              <li className="flex items-center text-white/80">
                                <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                                25 beat downloads/month
                              </li>
                              <li className="flex items-center text-white/80">
                                <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                                Commercial licensing rights
                              </li>
                              <li className="flex items-center text-white/80">
                                <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                                Premium beat library access
                              </li>
                              <li className="flex items-center text-white/80">
                                <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                                HD audio quality
                              </li>
                              <li className="flex items-center text-white/80">
                                <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                                Direct producer messaging
                              </li>
                              <li className="flex items-center text-white/80">
                                <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                                Priority support
                              </li>
                            </ul>
                            
                            <button className="card-button w-full py-4 px-4 rounded-xl font-semibold text-white bg-gradient-to-r from-purple-500 to-pink-600 hover:shadow-lg transition-all duration-300 text-sm mt-auto">
                              Upgrade Now
                            </button>
                          </div>
                          
                          {/* Buyer Enterprise */}
                          <div className="pricing-card bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 hover:bg-white/15 transition-all duration-300 h-[520px] flex flex-col">
                            <div className="text-center mb-6">
                              <h3 className="card-title text-xl font-bold text-white mb-2">Beat Unlimited</h3>
                              <div className="flex items-baseline justify-center mb-3">
                                <span className="text-3xl font-bold text-white">$49</span>
                                <span className="text-white/60 ml-1">/month</span>
                              </div>
                              <p className="card-description text-white/70 text-sm">For labels &amp; agencies</p>
                            </div>
                            
                            <ul className="card-features space-y-3 mb-4 text-sm flex-grow">
                              <li className="flex items-center text-white/80">
                                <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                                Unlimited beat downloads
                              </li>
                              <li className="flex items-center text-white/80">
                                <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                                Exclusive licensing rights
                              </li>
                              <li className="flex items-center text-white/80">
                                <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                                Early access to new beats
                              </li>
                              <li className="flex items-center text-white/80">
                                <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                                Custom beat requests
                              </li>
                              <li className="flex items-center text-white/80">
                                <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                                Dedicated account manager
                              </li>
                              <li className="flex items-center text-white/80">
                                <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                                Team collaboration tools
                              </li>
                            </ul>
                            
                            <button className="card-button w-full py-4 px-4 rounded-xl font-semibold text-white bg-white/20 hover:bg-white/30 border border-white/30 transition-all duration-300 text-sm mt-auto">
                              Contact Sales
                            </button>
                          </div>
                        </>
                      )}
                      
                      {selectedUserType === 'artists' && (
                        <>
                          {/* Artist Basic */}
                          <div className="pricing-card bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 hover:bg-white/15 transition-all duration-300 h-[520px] flex flex-col">
                            <div className="text-center mb-6">
                              <h3 className="card-title text-xl font-bold text-white mb-2">Rising Star</h3>
                              <div className="flex items-baseline justify-center mb-3">
                                <span className="text-3xl font-bold text-white">$15</span>
                                <span className="text-white/60 ml-1">/month</span>
                              </div>
                              <p className="card-description text-white/70 text-sm">For emerging artists</p>
                            </div>
                            
                            <ul className="card-features space-y-3 mb-4 text-sm flex-grow">
                              <li className="flex items-center text-white/80">
                                <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                                5 live sessions/month
                              </li>
                              <li className="flex items-center text-white/80">
                                <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                                Access to beat marketplace
                              </li>
                              <li className="flex items-center text-white/80">
                                <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                                80% live session revenue
                              </li>
                              <li className="flex items-center text-white/80">
                                <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                                Basic fan engagement tools
                              </li>
                              <li className="flex items-center text-white/80">
                                <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                                Community support
                              </li>
                            </ul>
                            
                            <button className="card-button w-full py-4 px-4 rounded-xl font-semibold text-white bg-white/20 hover:bg-white/30 border border-white/30 transition-all duration-300 text-sm mt-auto">
                              Start Performing
                            </button>
                          </div>
                          
                          {/* Artist Pro */}
                          <div className="pricing-card bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 hover:bg-white/15 transition-all duration-300 relative md:scale-105 h-[520px] flex flex-col">
                            <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                              <div className="bg-gradient-to-r from-purple-500 to-pink-600 text-white px-4 py-1 rounded-full text-xs font-semibold">
                                Most Popular
                              </div>
                            </div>
                            
                            <div className="text-center mb-6">
                              <h3 className="card-title text-xl font-bold text-white mb-2">Headliner</h3>
                              <div className="flex items-baseline justify-center mb-3">
                                <span className="text-3xl font-bold text-white">$35</span>
                                <span className="text-white/60 ml-1">/month</span>
                              </div>
                              <p className="card-description text-white/70 text-sm">For professional artists</p>
                            </div>
                            
                            <ul className="card-features space-y-3 mb-4 text-sm flex-grow">
                              <li className="flex items-center text-white/80">
                                <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                                Unlimited live sessions
                              </li>
                              <li className="flex items-center text-white/80">
                                <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                                Premium beat library access
                              </li>
                              <li className="flex items-center text-white/80">
                                <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                                90% live session revenue
                              </li>
                              <li className="flex items-center text-white/80">
                                <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                                Advanced fan analytics
                              </li>
                              <li className="flex items-center text-white/80">
                                <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                                Custom branding &amp; profile
                              </li>
                              <li className="flex items-center text-white/80">
                                <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                                Priority support
                              </li>
                            </ul>
                            
                            <button className="card-button w-full py-4 px-4 rounded-xl font-semibold text-white bg-gradient-to-r from-purple-500 to-pink-600 hover:shadow-lg transition-all duration-300 text-sm mt-auto">
                              Go Pro
                            </button>
                          </div>
                          
                          {/* Artist Enterprise */}
                          <div className="pricing-card bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 hover:bg-white/15 transition-all duration-300 h-[520px] flex flex-col">
                            <div className="text-center mb-6">
                              <h3 className="card-title text-xl font-bold text-white mb-2">Superstar</h3>
                              <div className="flex items-baseline justify-center mb-3">
                                <span className="text-3xl font-bold text-white">$79</span>
                                <span className="text-white/60 ml-1">/month</span>
                              </div>
                              <p className="card-description text-white/70 text-sm">For major artists</p>
                            </div>
                            
                            <ul className="card-features space-y-3 mb-4 text-sm flex-grow">
                              <li className="flex items-center text-white/80">
                                <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                                Everything in Headliner
                              </li>
                              <li className="flex items-center text-white/80">
                                <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                                95% live session revenue
                              </li>
                              <li className="flex items-center text-white/80">
                                <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                                Exclusive venue partnerships
                              </li>
                              <li className="flex items-center text-white/80">
                                <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                                VIP fan experiences
                              </li>
                              <li className="flex items-center text-white/80">
                                <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                                Dedicated account manager
                              </li>
                              <li className="flex items-center text-white/80">
                                <svg className="w-4 h-4 text-green-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                                Marketing &amp; promotion support
                              </li>
                            </ul>
                            
                            <button className="card-button w-full py-4 px-4 rounded-xl font-semibold text-white bg-white/20 hover:bg-white/30 border border-white/30 transition-all duration-300 text-sm mt-auto">
                              Contact Sales
                            </button>
                          </div>
                        </>
                      )}
                      </div>
                    </div>
                  )}
                  
                  {section.id === 'about' && (
                    <div className="mt-8 space-y-8 max-w-4xl mx-auto">
                      {/* Coming Soon Badge */}
                      <div className="inline-block mb-4">
                        <div className="bg-gradient-to-r from-purple-500 to-pink-600 text-white px-8 py-3 rounded-full text-lg md:text-xl font-semibold uppercase tracking-wider">
                          Coming Soon
                        </div>
                      </div>
                      
                      {/* Description */}
                      <p className="text-xl md:text-2xl text-white/70 leading-relaxed mb-12 max-w-3xl mx-auto">
                        We&apos;re crafting something special. Our story, our mission, and the passionate team behind BAGR 
                        will be revealed soon. Get ready to discover how we&apos;re revolutionizing the music creation experience.
                      </p>
                      
                      {/* CTA Section */}
                      <div className="space-y-6">
                        <p className="text-white/60 text-lg">
                          Want to be the first to know when we launch?
                        </p>
                        
                        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                          <button className="bg-gradient-to-r from-purple-500 to-pink-600 text-white px-8 py-4 rounded-xl font-semibold hover:scale-105 transform transition-all duration-300 shadow-lg hover:shadow-purple-500/25">
                            Notify Me
                          </button>
                          
                          <button 
                            onClick={() => {
                              if (gotoSectionRef.current && !animatingRef.current) {
                                gotoSectionRef.current(0, -1)
                              }
                            }}
                            className="text-white/80 hover:text-white transition-colors duration-300 underline underline-offset-4 cursor-pointer"
                          >
                            Back to Home
                          </button>
                        </div>
                      </div>
                      
                      {/* Decorative Elements */}
                      <div className="relative">
                        <div className="absolute -top-20 left-10 w-2 h-2 bg-purple-400 rounded-full opacity-60 animate-pulse"></div>
                        <div className="absolute -top-10 right-16 w-3 h-3 bg-pink-400 rounded-full opacity-40 animate-pulse" style={{ animationDelay: '1s' }}></div>
                        <div className="absolute top-10 left-20 w-1 h-1 bg-blue-400 rounded-full opacity-80 animate-pulse" style={{ animationDelay: '2s' }}></div>
                        <div className="absolute top-20 right-10 w-2 h-2 bg-purple-300 rounded-full opacity-50 animate-pulse" style={{ animationDelay: '0.5s' }}></div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      ))}
    </div>
  )
}
