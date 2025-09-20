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

  // Handle Why BAGR button click
  const handleWhyBagrClick = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    if (gotoSectionRef.current && !animatingRef.current) {
      const whyBagrIndex = sections.findIndex(section => section.id === 'future')
      if (whyBagrIndex !== -1) {
        const direction = currentIndexRef.current < whyBagrIndex ? 1 : -1
        gotoSectionRef.current(whyBagrIndex, direction)
      }
    }
  }, [sections])

  // Handle Features button click (Why Now)
  const handleFeaturesClick = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    if (gotoSectionRef.current && !animatingRef.current) {
      const whyNowIndex = sections.findIndex(section => section.id === 'whynow')
      if (whyNowIndex !== -1) {
        const direction = currentIndexRef.current < whyNowIndex ? 1 : -1
        gotoSectionRef.current(whyNowIndex, direction)
      }
    }
  }, [sections])

  // Handle Why Us button click
  const handlePricingClick = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    if (gotoSectionRef.current && !animatingRef.current) {
      const whyUsIndex = sections.findIndex(section => section.id === 'whyus')
      if (whyUsIndex !== -1) {
        const direction = currentIndexRef.current < whyUsIndex ? 1 : -1
        gotoSectionRef.current(whyUsIndex, direction)
      }
    }
  }, [sections])

  // Handle What's In It For You button click
  const handleAboutClick = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    if (gotoSectionRef.current && !animatingRef.current) {
      const whatsInItIndex = sections.findIndex(section => section.id === 'whatsinit')
      if (whatsInItIndex !== -1) {
        const direction = currentIndexRef.current < whatsInItIndex ? 1 : -1
        gotoSectionRef.current(whatsInItIndex, direction)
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
      {/* Header - Hidden on pricing page */}
      {currentSectionId !== 'pricing' && (
        <header className="fixed top-0 left-0 right-0 z-30 flex items-center justify-center px-8 h-28 text-white uppercase tracking-widest text-sm md:text-base">
          <nav className="flex items-center space-x-8">
            <button 
              onClick={handleHomeClick}
              className="text-white hover:text-gray-300 transition-colors duration-300 hover:scale-105 transform cursor-pointer"
            >
              Home
            </button>
            <button 
              onClick={handleWhyBagrClick}
              className="text-white hover:text-gray-300 transition-colors duration-300 hover:scale-105 transform cursor-pointer"
            >
              Why BAGR
            </button>
            <button 
              onClick={handleFeaturesClick}
              className="text-white hover:text-gray-300 transition-colors duration-300 hover:scale-105 transform cursor-pointer"
            >
              Why Now
            </button>
            <button 
              onClick={handlePricingClick}
              className="text-white hover:text-gray-300 transition-colors duration-300 hover:scale-105 transform cursor-pointer"
            >
              Why Us
            </button>
            <button 
              onClick={handleAboutClick}
              className="text-white hover:text-gray-300 transition-colors duration-300 hover:scale-105 transform cursor-pointer"
            >
              What&apos;s In It For You
            </button>
          </nav>
        </header>
      )}

      {/* Static iPhone Mockup - Right Side with Transparent Screen - Hidden on Future, Pricing, About and WhyNow pages, and on mobile */}
      <div className={`fixed right-1/4 top-1/2 transform translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none transition-opacity duration-500 hidden lg:block ${
        currentSectionId === 'future' || currentSectionId === 'pricing' || currentSectionId === 'about' || currentSectionId === 'whynow' || currentSectionId === 'whyus' || currentSectionId === 'whatsinit' ? 'opacity-0' : 'opacity-100'
      }`}>
        <div className="relative">
          {/* iPhone Frame - Just the border, no background */}
          <div className="w-64 h-[520px] border-8 border-gray-900 rounded-[3rem] shadow-xl bg-transparent">
            {/* Inner screen bezel */}
            <div className="w-full h-full border-2 border-gray-800 rounded-[2rem] bg-transparent relative overflow-hidden">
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
          <div className="absolute -left-2 top-20 w-1 h-8 bg-gray-900 rounded-l-sm"></div>
          <div className="absolute -left-2 top-32 w-1 h-12 bg-gray-900 rounded-l-sm"></div>
          <div className="absolute -left-2 top-48 w-1 h-12 bg-gray-900 rounded-l-sm"></div>
          <div className="absolute -right-2 top-28 w-1 h-16 bg-gray-900 rounded-r-sm"></div>
        </div>
      </div>

      {/* Sticky Footer - Always visible at bottom except on pricing page */}
      {currentSectionId !== 'pricing' && (
        <div className="fixed bottom-0 left-0 right-0 z-20 pointer-events-none">
          <div className="text-center pb-6">
            <div className="space-y-3 pointer-events-auto">
              <p className="text-sm text-white/70">
                Going Live Soon ! Drop your email for secrets + Founder Access + 33% discount
              </p>
              
              {/* Email input form - compact */}
              <div className="flex justify-center">
                <div className="flex gap-2 max-w-xs">
                  <input
                    type="email"
                    placeholder="Enter email"
                    className="flex-1 px-3 py-2 text-sm rounded-lg bg-white/10 backdrop-blur-lg border border-white/20 text-white placeholder-white/50 focus:outline-none focus:ring-1 focus:ring-purple-400 focus:border-transparent"
                  />
                  <button className="px-4 py-2 text-sm bg-gradient-to-r from-purple-500 to-pink-600 text-white font-medium rounded-lg hover:scale-105 transform transition-all duration-300">
                    Join
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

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
                  backgroundImage: `linear-gradient(180deg, rgba(0, 0, 0, 0.8) 0%, rgba(0, 0, 0, 0.6) 100%), url(${section.backgroundImage})`,
                  backgroundColor: section.backgroundColor || '#000'
                }}
              >
                <div className={`z-50 ${
                  section.id === 'welcome' || section.id === 'features' || section.id === 'innovation' || section.id === 'experience' || section.id === 'future' || section.id === 'whynow' || section.id === 'whyus' || section.id === 'whatsinit' ? 'text-left pl-8 md:pl-16 lg:pl-24' : 'text-center px-4'
                }`} style={{ width: '90vw', maxWidth: '1200px' }}>
                  <h2
                    ref={(el) => {
                      if (el) headingsRef.current[index] = el
                    }}
                    className="section-heading text-white font-semibold"
        style={{
          fontSize: section.id === 'pricing' ? 'clamp(1.5rem, 4.5vw, 4.5rem)' : section.id === 'whatsinit' ? 'clamp(2rem, 6vw, 6rem)' : 'clamp(2rem, 8vw, 10rem)',
          marginRight: '-0.5em',
          marginTop: section.id === 'pricing' || section.id === 'whatsinit' ? '2rem' : '0',
          letterSpacing: section.id === 'whatsinit' ? '-0.02em' : 'normal',
          fontWeight: section.id === 'whatsinit' ? '600' : section.heading === 'BAGR' ? 'bold' : 'normal'
        }}
                  >
                    {section.heading === 'BAGR' ? (
                      <>
                        BAG
                        <span 
                          className="inline-block animate-flip-r"
                          style={{
                            animation: 'flipR 1s ease-in-out 1s 1',
                            animationFillMode: 'both',
                            transformOrigin: 'center'
                          }}
                        >
                          R
                        </span>
                      </>
                    ) : (
                      section.heading
                    )}
                  </h2>
                  
                  {section.id === 'welcome' && (
                    <div className="mt-0 space-y-0">
                      {/* First group - BAGR title and subtitle close together with extreme white */}
                      <div className="space-y-1">
                        <p className="text-xl md:text-2xl lg:text-3xl font-medium text-white leading-relaxed">
                          The Beat Drop Just Got a Buy Now Button
                        </p>
                      </div>
                      
                      {/* Second group - pushed down with more spacing */}
                      <div className="mt-12 space-y-4">
                        <p className="text-lg md:text-xl lg:text-2xl text-white leading-relaxed max-w-2xl">
                          Real Time Auctons | Live Storefronts | Instant Cash
                        </p>
                        <p className="text-lg md:text-xl lg:text-2xl text-white leading-relaxed max-w-2xl">
                          For Producers, By Producers, No Cap!
                        </p>
                      </div>
                      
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
                  
                  {section.id === 'future' && (
                    <div className="mt-8 space-y-8 max-w-4xl">
                      {/* Main heading with arrow */}
                      <div className="space-y-4">
                        <h3 className="text-xl md:text-2xl lg:text-3xl font-bold leading-tight">
                          
                          <span className="text-white">
                            The Future Beatconomy
                          </span>
                        </h3>
                      </div>
                      
                      {/* Old vs New comparison */}
                      <div className="space-y-6">
                        <div className="text-left">
                          <p className="text-lg md:text-xl text-white/70 mb-4 font-medium">
                            <span className="text-gray-400">Old Beat Marketplaces?</span>
                          </p>
                          <div className="flex flex-wrap gap-3 mb-6">
                            <div className="group">
                              <span className="px-4 py-2 bg-red-500/20 text-red-300 rounded-xl text-sm font-medium border border-red-500/40 hover:border-red-400/60 hover:bg-red-500/30 hover:shadow-[0_0_10px_rgba(239,68,68,0.3)] transition-all duration-300 cursor-default">
                                static.
                              </span>
                            </div>
                            <div className="group">
                              <span className="px-4 py-2 bg-red-500/20 text-red-300 rounded-xl text-sm font-medium border border-red-500/40 hover:border-red-400/60 hover:bg-red-500/30 hover:shadow-[0_0_10px_rgba(239,68,68,0.3)] transition-all duration-300 cursor-default">
                                saturated.
                              </span>
                            </div>
                            <div className="group">
                              <span className="px-4 py-2 bg-red-500/20 text-red-300 rounded-xl text-sm font-medium border border-red-500/40 hover:border-red-400/60 hover:bg-red-500/30 hover:shadow-[0_0_10px_rgba(239,68,68,0.3)] transition-all duration-300 cursor-default">
                                napster-core.
                              </span>
                            </div>
                          </div>
                        </div>
                        
                        {/* BAGR = different */}
                        <div className="text-left">
                          <p className="text-xl md:text-2xl font-bold text-white mb-6">
                            <span className="drop-shadow-[0_0_8px_rgba(255,255,255,0.4)]">BAGR =</span> 
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 drop-shadow-[0_0_15px_rgba(168,85,247,0.7)] animate-pulse"> Bid Auction Grab Repeat</span>
                          </p>
                          
                          {/* Feature list */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="flex items-center space-x-4 p-6 bg-white/5 backdrop-blur-sm rounded-xl border border-purple-500/30 hover:border-purple-400/50 hover:bg-white/10 hover:shadow-[0_0_20px_rgba(168,85,247,0.3)] transition-all duration-300 group">
                              <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center group-hover:scale-110 group-hover:shadow-[0_0_15px_rgba(168,85,247,0.6)] shadow-[0_0_8px_rgba(168,85,247,0.3)] transition-all duration-300">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                                </svg>
                              </div>
                              <div>
                                <span className="text-white font-semibold text-lg">Mobile-Native</span>
                                <p className="text-white/60 text-sm">Built for mobile-first experience</p>
                              </div>
                            </div>
                            
                            <div className="flex items-center space-x-4 p-6 bg-white/5 backdrop-blur-sm rounded-xl border border-purple-500/30 hover:border-purple-400/50 hover:bg-white/10 hover:shadow-[0_0_20px_rgba(168,85,247,0.3)] transition-all duration-300 group">
                              <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center group-hover:scale-110 group-hover:shadow-[0_0_15px_rgba(168,85,247,0.6)] shadow-[0_0_8px_rgba(168,85,247,0.3)] transition-all duration-300">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                </svg>
                              </div>
                              <div>
                                <span className="text-white font-semibold text-lg">Live Bidding Wars</span>
                                <p className="text-white/60 text-sm">Real-time competitive bidding</p>
                              </div>
                            </div>
                            
                            <div className="flex items-center space-x-4 p-6 bg-white/5 backdrop-blur-sm rounded-xl border border-purple-500/30 hover:border-purple-400/50 hover:bg-white/10 hover:shadow-[0_0_20px_rgba(168,85,247,0.3)] transition-all duration-300 group">
                              <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center group-hover:scale-110 group-hover:shadow-[0_0_15px_rgba(168,85,247,0.6)] shadow-[0_0_8px_rgba(168,85,247,0.3)] transition-all duration-300">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                                </svg>
                              </div>
                              <div>
                                <span className="text-white font-semibold text-lg">Live Shopping</span>
                                <p className="text-white/60 text-sm">Instant purchase during streams</p>
                              </div>
                            </div>
                            
                            <div className="flex items-center space-x-4 p-6 bg-white/5 backdrop-blur-sm rounded-xl border border-purple-500/30 hover:border-purple-400/50 hover:bg-white/10 hover:shadow-[0_0_20px_rgba(168,85,247,0.3)] transition-all duration-300 group">
                              <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center group-hover:scale-110 group-hover:shadow-[0_0_15px_rgba(168,85,247,0.6)] shadow-[0_0_8px_rgba(168,85,247,0.3)] transition-all duration-300">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                                </svg>
                              </div>
                              <div>
                                <span className="text-white font-semibold text-lg">Fans React, Tip, Share</span>
                                <p className="text-white/60 text-sm">Interactive fan engagement</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {section.id === 'whynow' && (
                    <div className="mt-8 space-y-8 max-w-6xl">
                       {/* Main heading */}
                       <div className="space-y-4 text-left">
                         <h3 className="text-xl md:text-2xl lg:text-3xl font-bold leading-tight text-white font-['Poppins']">
                           Producers Doing Sh** A** Backwards
                         </h3>
                         <p className="text-lg md:text-xl text-gray-400 font-medium font-['Poppins']">
                           Free Beats? Chasing AdSense? <span className="text-red-400 drop-shadow-[0_0_8px_rgba(239,68,68,0.4)]">Nonsense.</span>
                         </p>
                       </div>
                      
                      {/* Four Column Layout */}
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {/* Card 1 */}
                        <div className="p-6 bg-purple-500/10 backdrop-blur-sm rounded-xl border border-purple-500/30 hover:border-purple-400/50 hover:bg-purple-500/15 hover:shadow-[0_0_20px_rgba(168,85,247,0.2)] transition-all duration-300">
                          <div className="text-center mb-4">
                            <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center mx-auto mb-3">
                              <svg className="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                              </svg>
                            </div>
                          </div>
                          <div className="text-center">
                            <p className="text-white font-semibold text-base mb-2 font-['Poppins']">&quot;Free&quot; Kills Premium Psychology</p>
                            <p className="text-white/60 text-sm font-['Poppins']">Devalues your work and music to expect nothing</p>
                          </div>
                        </div>

                        {/* Card 2 */}
                        <div className="p-6 bg-purple-500/10 backdrop-blur-sm rounded-xl border border-purple-500/30 hover:border-purple-400/50 hover:bg-purple-500/15 hover:shadow-[0_0_20px_rgba(168,85,247,0.2)] transition-all duration-300">
                          <div className="text-center mb-4">
                            <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center mx-auto mb-3">
                              <svg className="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                              </svg>
                            </div>
                          </div>
                          <div className="text-center">
                            <p className="text-white font-semibold text-base mb-2 font-['Poppins']">Ad Revenue is Pennies, Unpredictable, Dying</p>
                            <p className="text-white/60 text-sm font-['Poppins']">Platforms with shrinking payouts and ad music</p>
                          </div>
                        </div>

                        {/* Card 3 */}
                        <div className="p-6 bg-blue-500/10 backdrop-blur-sm rounded-xl border border-blue-500/30 hover:border-blue-400/50 hover:bg-blue-500/15 hover:shadow-[0_0_20px_rgba(59,130,246,0.2)] transition-all duration-300">
                          <div className="text-center mb-4">
                            <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center mx-auto mb-3">
                              <svg className="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                              </svg>
                            </div>
                          </div>
                          <div className="text-center">
                            <p className="text-white font-semibold text-base mb-2 font-['Poppins']">Creators Print Millions Selling Live on BAGR</p>
                            <p className="text-white/60 text-sm font-['Poppins']">Live commerce is exploding real-time sales, real money</p>
                          </div>
                        </div>

                        {/* Card 4 */}
                        <div className="p-6 bg-blue-500/10 backdrop-blur-sm rounded-xl border border-blue-500/30 hover:border-blue-400/50 hover:bg-blue-500/15 hover:shadow-[0_0_20px_rgba(59,130,246,0.2)] transition-all duration-300">
                          <div className="text-center mb-4">
                            <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center mx-auto mb-3">
                              <svg className="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                              </svg>
                            </div>
                          </div>
                          <div className="text-center">
                            <p className="text-white font-semibold text-base mb-2 font-['Poppins']">Direct-to-Fan is Music&apos;s Default in 2025</p>
                            <p className="text-white/60 text-sm font-['Poppins']">Cut out middlemen, own your audience, maximize revenue</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {section.id === 'whyus' && (
                    <div className="mt-8 space-y-8 max-w-6xl">
                      {/* Main heading */}
                      <div className="space-y-4 text-left">
                        <h3 className="text-xl md:text-2xl lg:text-3xl font-bold leading-tight text-white font-['Poppins']">
                          No One Closer to the Culture
                        </h3>
                        <p className="text-lg md:text-xl text-gray-400 font-medium font-['Poppins']">
                          Producers Turned Founders. <br />
                          Lived the Pain, Fixing it Firsthand.
                        </p>
                      </div>
                      
                      {/* Benefits List */}
                      <div className="space-y-8">
                        {/* Benefit 1 */}
                        <div className="flex items-start space-x-4">
                          <div className="flex-shrink-0 mt-1">
                            <svg className="w-6 h-6 text-transparent bg-clip-text" fill="url(#gradient)" viewBox="0 0 24 24">
                              <defs>
                                <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                  <stop offset="0%" stopColor="#a855f7" />
                                  <stop offset="100%" stopColor="#ec4899" />
                                </linearGradient>
                              </defs>
                              <path fill="url(#gradient)" d="M13.025 1l-2.847 2.828 6.176 6.176h-16.354v3.992h16.354l-6.176 6.176 2.847 2.828 11.495-11.5z"/>
                            </svg>
                          </div>
                          <p className="text-white font-bold text-xl md:text-2xl font-['Poppins']">no more chasing placements; they chase you</p>
                        </div>

                        {/* Benefit 2 */}
                        <div className="flex items-start space-x-4">
                          <div className="flex-shrink-0 mt-1">
                            <svg className="w-6 h-6 text-transparent bg-clip-text" fill="url(#gradient)" viewBox="0 0 24 24">
                              <defs>
                                <linearGradient id="gradient2" x1="0%" y1="0%" x2="100%" y2="0%">
                                  <stop offset="0%" stopColor="#a855f7" />
                                  <stop offset="100%" stopColor="#ec4899" />
                                </linearGradient>
                              </defs>
                              <path fill="url(#gradient2)" d="M13.025 1l-2.847 2.828 6.176 6.176h-16.354v3.992h16.354l-6.176 6.176 2.847 2.828 11.495-11.5z"/>
                            </svg>
                          </div>
                          <p className="text-white font-bold text-xl md:text-2xl font-['Poppins']">no more juggling 333 YouTube channels; 1 hub, infinite upside</p>
                        </div>

                        {/* Benefit 3 */}
                        <div className="flex items-start space-x-4">
                          <div className="flex-shrink-0 mt-1">
                            <svg className="w-6 h-6 text-transparent bg-clip-text" fill="url(#gradient)" viewBox="0 0 24 24">
                              <defs>
                                <linearGradient id="gradient3" x1="0%" y1="0%" x2="100%" y2="0%">
                                  <stop offset="0%" stopColor="#a855f7" />
                                  <stop offset="100%" stopColor="#ec4899" />
                                </linearGradient>
                              </defs>
                              <path fill="url(#gradient3)" d="M13.025 1l-2.847 2.828 6.176 6.176h-16.354v3.992h16.354l-6.176 6.176 2.847 2.828 11.495-11.5z"/>
                            </svg>
                          </div>
                          <p className="text-white font-bold text-xl md:text-2xl font-['Poppins']">no more vanity followers; real artists co-sign, real fans favorite</p>
                        </div>

                        {/* Benefit 4 */}
                        <div className="flex items-start space-x-4">
                          <div className="flex-shrink-0 mt-1">
                            <svg className="w-6 h-6 text-transparent bg-clip-text" fill="url(#gradient)" viewBox="0 0 24 24">
                              <defs>
                                <linearGradient id="gradient4" x1="0%" y1="0%" x2="100%" y2="0%">
                                  <stop offset="0%" stopColor="#a855f7" />
                                  <stop offset="100%" stopColor="#ec4899" />
                                </linearGradient>
                              </defs>
                              <path fill="url(#gradient4)" d="M13.025 1l-2.847 2.828 6.176 6.176h-16.354v3.992h16.354l-6.176 6.176 2.847 2.828 11.495-11.5z"/>
                            </svg>
                          </div>
                          <p className="text-white font-bold text-xl md:text-2xl font-['Poppins']">transparent terms + undeniable ownership</p>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {section.id === 'whatsinit' && (
                    <div className="mt-8 space-y-6 max-w-4xl">
                      {/* Main heading */}
                      <div className="space-y-4 text-left">
                        <h3 className="text-xl md:text-2xl lg:text-3xl font-bold leading-tight text-white font-['Poppins']">
                          The Beatconomy Is Bankable
                        </h3>
                        <p className="text-lg md:text-xl text-gray-400 font-medium font-['Poppins']">
                          beats, sound packs, & loops = multi-$B TAM <br />
                          retail is shifting to live + entertaining + community-driven.
                        </p>
                      </div>
                      
                      {/* Benefits Grid - 2x2 Layout */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Benefit 1 */}
                        <div className="flex items-start space-x-4">
                          <div className="flex-shrink-0 mt-1">
                            <svg className="w-6 h-6 text-transparent bg-clip-text" fill="url(#gradient)" viewBox="0 0 24 24">
                              <defs>
                                <linearGradient id="gradient5" x1="0%" y1="0%" x2="100%" y2="0%">
                                  <stop offset="0%" stopColor="#a855f7" />
                                  <stop offset="100%" stopColor="#ec4899" />
                                </linearGradient>
                              </defs>
                              <path fill="url(#gradient5)" d="M13.025 1l-2.847 2.828 6.176 6.176h-16.354v3.992h16.354l-6.176 6.176 2.847 2.828 11.495-11.5z"/>
                            </svg>
                          </div>
                          <div>
                            <p className="text-white font-bold text-xl md:text-2xl font-['Poppins'] mb-2">viral adoption</p>
                            <p className="text-white/70 text-lg font-['Poppins']">mobile-native, live, social; sticky</p>
                          </div>
                        </div>

                        {/* Benefit 2 */}
                        <div className="flex items-start space-x-4">
                          <div className="flex-shrink-0 mt-1">
                            <svg className="w-6 h-6 text-transparent bg-clip-text" fill="url(#gradient)" viewBox="0 0 24 24">
                              <defs>
                                <linearGradient id="gradient6" x1="0%" y1="0%" x2="100%" y2="0%">
                                  <stop offset="0%" stopColor="#a855f7" />
                                  <stop offset="100%" stopColor="#ec4899" />
                                </linearGradient>
                              </defs>
                              <path fill="url(#gradient6)" d="M13.025 1l-2.847 2.828 6.176 6.176h-16.354v3.992h16.354l-6.176 6.176 2.847 2.828 11.495-11.5z"/>
                            </svg>
                          </div>
                          <div>
                            <p className="text-white font-bold text-xl md:text-2xl font-['Poppins'] mb-2">recurring revenue</p>
                            <p className="text-white/70 text-lg font-['Poppins']">live auctions, storefronts, tips</p>
                          </div>
                        </div>

                        {/* Benefit 3 */}
                        <div className="flex items-start space-x-4">
                          <div className="flex-shrink-0 mt-1">
                            <svg className="w-6 h-6 text-transparent bg-clip-text" fill="url(#gradient)" viewBox="0 0 24 24">
                              <defs>
                                <linearGradient id="gradient7" x1="0%" y1="0%" x2="100%" y2="0%">
                                  <stop offset="0%" stopColor="#a855f7" />
                                  <stop offset="100%" stopColor="#ec4899" />
                                </linearGradient>
                              </defs>
                              <path fill="url(#gradient7)" d="M13.025 1l-2.847 2.828 6.176 6.176h-16.354v3.992h16.354l-6.176 6.176 2.847 2.828 11.495-11.5z"/>
                            </svg>
                          </div>
                          <div>
                            <p className="text-white font-bold text-xl md:text-2xl font-['Poppins'] mb-2">limitless upside</p>
                            <p className="text-white/70 text-lg font-['Poppins']">producers hustle hard as they want</p>
                          </div>
                        </div>

                        {/* Benefit 4 */}
                        <div className="flex items-start space-x-4">
                          <div className="flex-shrink-0 mt-1">
                            <svg className="w-6 h-6 text-transparent bg-clip-text" fill="url(#gradient)" viewBox="0 0 24 24">
                              <defs>
                                <linearGradient id="gradient8" x1="0%" y1="0%" x2="100%" y2="0%">
                                  <stop offset="0%" stopColor="#a855f7" />
                                  <stop offset="100%" stopColor="#ec4899" />
                                </linearGradient>
                              </defs>
                              <path fill="url(#gradient8)" d="M13.025 1l-2.847 2.828 6.176 6.176h-16.354v3.992h16.354l-6.176 6.176 2.847 2.828 11.495-11.5z"/>
                            </svg>
                          </div>
                          <div>
                            <p className="text-white font-bold text-xl md:text-2xl font-['Poppins'] mb-2">f*** the status quo</p>
                            <p className="text-white/70 text-lg font-['Poppins']">ownership in hip-hop&apos;s mobile revolution</p>
                          </div>
                        </div>
                      </div>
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
                    <div className="mt-0 space-y-1 max-w-5xl mx-auto text-center">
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
