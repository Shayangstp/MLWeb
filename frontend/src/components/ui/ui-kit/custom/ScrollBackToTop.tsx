import React, { RefObject, useEffect, useState } from "react"
import IconArrowUp from "@/assets/svg/IconArrowUp"
import { P } from "@/components/ui/typography"
import { cn } from "@/lib/utils"

type ScrollBackToTopProps = {
  scrollRef: RefObject<HTMLElement | null>
}

type ScrollButtonProps = {
  showBackToTop: boolean
  onClick: () => void
}

export const ScrollButton: React.FC<ScrollButtonProps> = ({ showBackToTop, onClick }) => {
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-[110px] bottom-4 left-1/2 -translate-x-1/2 z-[40] bg-additional-100 dark:bg-additional-300 p-1 flex items-center justify-center gap-2 rounded hover:bg-additional-200 transition-colors",
        showBackToTop ? "absolute animate-slideIn" : "hidden",
      )}
    >
      <P className="text-additional-500 font-light">Back to top</P>
      <IconArrowUp className="w-3 h-3 stroke-additional-500" />
    </button>
  )
}

export const ScrollBackToTop: React.FC<ScrollBackToTopProps> = ({ scrollRef }) => {
  const [isScrolled, setIsScrolled] = useState(false)

  const handleScrollToTop = () => {
    if (scrollRef?.current) {
      scrollRef.current.scrollTo({
        top: 0,
        behavior: "smooth",
      })
    }
  }

  useEffect(() => {
    const handleScroll = () => {
      if (scrollRef.current) {
        setIsScrolled(scrollRef.current.scrollTop > 0)
      }
    }

    const container = scrollRef.current
    if (container) {
      container.addEventListener("scroll", handleScroll)
    }

    return () => {
      if (container) {
        container.removeEventListener("scroll", handleScroll)
      }
    }
  }, [])

  return (
    <ScrollButton
      showBackToTop={isScrolled}
      onClick={handleScrollToTop}
    />
  )
}

type ScrollToTopListProps = {
  showBackToTop: boolean
  onClick: () => void
}

export const ScrollToTopList: React.FC<ScrollToTopListProps> = ({ showBackToTop, onClick }) => {
  return (
    <ScrollButton
      showBackToTop={showBackToTop}
      onClick={onClick}
    />
  )
}
