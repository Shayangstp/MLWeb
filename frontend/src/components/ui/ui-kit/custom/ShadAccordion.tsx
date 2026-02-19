import React from "react";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui";
// import { Table, TableCell, TableHeader, TableRow } from "@/components/ui/table";
import { P } from "@/components/ui/typography";

interface ShadAccordionProps {
  items: { title: string; content: string | JSX.Element }[];
}

const ShadAccordion: React.FC<ShadAccordionProps> = ({ items }) => {
  return (
    <Accordion type="single" collapsible className="flex w-full flex-col gap-2">
      {items.map((item, index) => (
        <AccordionItem
          key={index}
          value={`item-${index}`}
          className="rounded-2xl.5 bg-additional-50 px-4 py-2.5"
        >
          <AccordionTrigger className="p-0 text-additional-4">
            <P>{item.title}</P>
          </AccordionTrigger>
          <AccordionContent asChild className="pb-0 pt-4 max-h-56 overflow-y-scroll">
            {typeof item.content === "string" ? <p>{item.content}</p> : item.content}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
};

export default ShadAccordion;
