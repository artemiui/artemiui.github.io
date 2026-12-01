"use client";

import { motion } from "framer-motion";

export type Category = "All" | "Papers" | "Research" | "Knowledge Sharing" | "Culture" | "Commentary";

type FeedFilterProps = {
  activeCategory: Category;
  onCategoryChange: (category: Category) => void;
  // Topic tags for Papers, shown nested under "Papers" in the side list.
  topics?: string[];
  selectedTopic?: string | null;
  onTopicChange?: (topic: string | null) => void;
};

const categories: Category[] = ["All", "Papers", "Knowledge Sharing", "Culture", "Commentary"];

const sideItemClass = (active: boolean) =>
  `text-right transition-colors focus:outline-none focus-visible:underline underline-offset-4 ${
    active
      ? "text-foreground font-semibold"
      : "text-zinc-500 hover:text-foreground"
  }`;

export default function FeedFilter({
  activeCategory,
  onCategoryChange,
  topics = [],
  selectedTopic = null,
  onTopicChange,
}: FeedFilterProps) {
  return (
    <>
      {/* Below xl: the horizontal tab row above the posts */}
      <div className="xl:hidden flex overflow-x-auto sm:overflow-x-visible scrollbar-hide gap-4 sm:gap-6 mb-8 pb-4 border-b border-zinc-200 dark:border-zinc-800 flex-nowrap sm:flex-wrap">
        {categories.map((category) => {
          return (
            <button
              key={category}
              onClick={() => onCategoryChange(category)}
              className="flex items-center gap-2 text-sm relative pb-1 whitespace-nowrap flex-shrink-0"
            >
              <span
                className={
                  activeCategory === category
                    ? "text-foreground font-medium"
                    : "text-zinc-500 dark:text-zinc-500 hover:text-foreground transition-colors"
                }
              >
                {category}
              </span>
              {activeCategory === category && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-foreground"
                  initial={false}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* xl and up: a list in the left margin beside the posts */}
      <nav
        aria-label="Post categories"
        className="hidden xl:block absolute top-0 right-full mr-14 w-[180px]"
      >
        <ul className="pt-1 flex flex-col items-end gap-2.5 font-mono text-[13px] leading-snug">
          {categories.map((category) => {
            const active = activeCategory === category;
            const showTopics =
              category === "Papers" && active && topics.length > 0 && onTopicChange;
            return (
              <li key={category} className="flex flex-col items-end">
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => onCategoryChange(category)}
                  className={sideItemClass(active)}
                >
                  {category}
                </button>
                {showTopics && (
                  <ul
                    aria-label="Paper topics"
                    className="mt-2 mb-1 pr-2.5 flex flex-col items-end gap-1.5 text-xs border-r border-zinc-200 dark:border-zinc-800"
                  >
                    {[null, ...topics].map((topic) => (
                      <li key={topic ?? "__all"}>
                        <button
                          type="button"
                          aria-pressed={selectedTopic === topic}
                          onClick={() => onTopicChange(topic === selectedTopic ? null : topic)}
                          className={sideItemClass(selectedTopic === topic)}
                        >
                          {topic ?? "All Topics"}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
