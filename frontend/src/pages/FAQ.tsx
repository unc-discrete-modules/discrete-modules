import { ChevronRight } from 'lucide-react'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'

export default function FAQ() {
  return (
    <div className="mx-10">
      <div className="flex items-start justify-between py-5">
        <h1 className="text-3xl font-bold text-muted-navy">
          Frequently Asked Questions
        </h1>
      </div>
      <h4 className="pb-5 text-gray-500">
        For additional support, contact Alyssa Lytle at abyrnes1@cs.unc.edu.
      </h4>
      <div>
        <Collapsible className="group/collapsible border-y border-slate-200">
          <CollapsibleTrigger className="flex w-full items-center gap-2 py-3 text-left text-lg font-medium text-slate-700">
            <ChevronRight
              aria-hidden
              className="size-5 shrink-0 transition-transform duration-150 group-data-open/collapsible:rotate-90"
            />
            As a student, I don't see any progress even though I read through
            the whole lesson.
          </CollapsibleTrigger>
          <CollapsibleContent className="pb-4 pl-7 text-base text-slate-700">
            Make sure that you click the "Mark complete" button at the end of
            each lesson to see your progress show up on the module card.
          </CollapsibleContent>
        </Collapsible>
        <Collapsible className="group/collapsible border-y border-slate-200">
          <CollapsibleTrigger className="flex w-full items-center gap-2 py-3 text-left text-lg font-medium text-slate-700">
            <ChevronRight
              aria-hidden
              className="size-5 shrink-0 transition-transform duration-150 group-data-open/collapsible:rotate-90"
            />
            As a course admin, where do I create a lesson or quiz?
          </CollapsibleTrigger>
          <CollapsibleContent className="pb-4 pl-7 text-base text-slate-700">
            After creating a module or clicking "Edit" on a module card from the
            dashboard, you will enter the module editor. To create a new lesson
            or quiz, click the "+" button. From there, you will be taken to the
            lesson or quiz creator.
          </CollapsibleContent>
        </Collapsible>
        <Collapsible className="group/collapsible border-y border-slate-200">
          <CollapsibleTrigger className="flex w-full items-center gap-2 py-3 text-left text-lg font-medium text-slate-700">
            <ChevronRight
              aria-hidden
              className="size-5 shrink-0 transition-transform duration-150 group-data-open/collapsible:rotate-90"
            />
            As a course admin, I don't want to retype my lesson content. How do
            I create a lesson from a file?
          </CollapsibleTrigger>
          <CollapsibleContent className="pb-4 pl-7 text-base text-slate-700">
            No worries! From the lesson creation page, you can also upload a
            Markdown file, then preview the lesson content to ensure that it was
            processed properly before making it available to your students.
          </CollapsibleContent>
        </Collapsible>
        <Collapsible className="group/collapsible border-y border-slate-200">
          <CollapsibleTrigger className="flex w-full items-center gap-2 py-3 text-left text-lg font-medium text-slate-700">
            <ChevronRight
              aria-hidden
              className="size-5 shrink-0 transition-transform duration-150 group-data-open/collapsible:rotate-90"
            />
            Why was this website created?
          </CollapsibleTrigger>
          <CollapsibleContent className="pb-4 pl-7 text-base text-slate-700">
            This website was created as a semester-long project in COMP 523 by
            Team C in Fall 2026. It is designed to help students who are
            entering later parts of their computer science curriculum review and
            reinforce discrete math concepts.
          </CollapsibleContent>
        </Collapsible>
      </div>
    </div>
  )
}
